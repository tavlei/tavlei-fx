"""Publish outbox files to the `memory-inbox` branch, without touching the checkout.

Captures never commit to main: they go to a side branch that holds only captured
files, so main stays one squashed commit per PR plus one compile commit per day.
Builds a commit on top of the freshly fetched branch with git plumbing (temporary
index; a root commit when the branch does not exist yet), pushes it, and retries on
a non-fast-forward. Only adds files under ALLOWED_PREFIXES; a path that already
exists on the branch counts as published.

CI's compile pulls the branch into main (pull_inbox) and then empties it
(reset_inbox, with a lease so captures that raced in are never lost).
"""

from __future__ import annotations

import contextlib
import os
import subprocess
import tempfile
from pathlib import Path

from .common import author, git, log
from .paths import Paths

ALLOWED_PREFIXES = ("memory/inbox/", "memory/syncs/", "memory/research/")
INBOX_BRANCH = "memory-inbox"

try:
    import fcntl
except ImportError:  # Windows: no lock; publish is idempotent anyway
    fcntl = None


@contextlib.contextmanager
def _lock(paths: Paths):
    paths.private.mkdir(parents=True, exist_ok=True)
    with open(paths.private / "publish.lock", "w") as handle:
        if fcntl:
            fcntl.flock(handle, fcntl.LOCK_EX)
        try:
            yield
        finally:
            if fcntl:
                fcntl.flock(handle, fcntl.LOCK_UN)


def pending(paths: Paths) -> list[Path]:
    if not paths.outbox.exists():
        return []
    return sorted(p for p in paths.outbox.rglob("*") if p.is_file())


def _exists_in(repo: Path, rev: str, rel: str) -> bool:
    return bool(git(repo, "ls-tree", "--name-only", rev, "--", rel, check=False).strip())


def fetch_inbox(paths: Paths, *, remote: str = "origin", branch: str = INBOX_BRANCH) -> str | None:
    """Fetch the inbox branch into refs/remotes/<remote>/<branch>; None when it does not exist yet."""
    ref = f"refs/remotes/{remote}/{branch}"
    try:
        git(paths.repo, "fetch", "-q", remote, f"+refs/heads/{branch}:{ref}")
    except RuntimeError as exc:
        if "couldn't find remote ref" in str(exc).lower():
            git(paths.repo, "update-ref", "-d", ref, check=False)
            return None
        raise
    return git(paths.repo, "rev-parse", ref).strip()


def sync(paths: Paths, *, remote: str = "origin", branch: str = INBOX_BRANCH, retries: int = 5) -> dict:
    """Publish every pending outbox file. Returns {"published": [...], "error": str | None}."""
    published: list[str] = []
    error: str | None = None  # a refusal; push failures are reported only if every attempt fails
    with _lock(paths):
        files = pending(paths)
        rejected = [f for f in files if not f.relative_to(paths.outbox).as_posix().startswith(ALLOWED_PREFIXES)]
        for f in rejected:
            log(paths.state, f"publish: refusing {f.relative_to(paths.outbox)} (outside allowed prefixes)")
        files = [f for f in files if f not in rejected]
        if rejected:
            error = f"refused {len(rejected)} file(s) outside {ALLOWED_PREFIXES}"
        if not files:
            return {"published": published, "error": error}
        repo = paths.repo
        last_failure = None
        for attempt in range(1, retries + 1):
            try:
                base = fetch_inbox(paths, remote=remote, branch=branch)
                to_add, already = [], []
                for f in files:
                    rel = f.relative_to(paths.outbox).as_posix()
                    (already if base and _exists_in(repo, base, rel) else to_add).append((f, rel))
                for f, _rel in already:
                    f.unlink(missing_ok=True)
                if not to_add:
                    return {"published": published, "error": error}
                with tempfile.TemporaryDirectory() as tmp:
                    env = {"GIT_INDEX_FILE": os.path.join(tmp, "index")}
                    if base:
                        git(repo, "read-tree", base, env=env)
                    for f, rel in to_add:
                        sha = git(repo, "hash-object", "-w", str(f)).strip()
                        git(repo, "update-index", "--add", "--cacheinfo", f"100644,{sha},{rel}", env=env)
                    tree = git(repo, "write-tree", env=env).strip()
                message = f"memory: capture {len(to_add)} file(s) by {author(repo)}\n\n" + "\n".join(
                    f"- {rel}" for _, rel in to_add
                )
                parents = ["-p", base] if base else []
                commit = git(repo, "commit-tree", tree, *parents, "-m", message).strip()
                git(repo, "push", "-q", remote, f"{commit}:refs/heads/{branch}")
                for f, rel in to_add:
                    f.unlink(missing_ok=True)
                    published.append(rel)
                git(repo, "update-ref", f"refs/remotes/{remote}/{branch}", commit, check=False)
                log(paths.state, f"publish: {len(to_add)} file(s) -> {remote}/{branch} {commit[:8]}")
                _prune_empty_dirs(paths.outbox)
                return {"published": published, "error": error}
            except RuntimeError as exc:
                last_failure = str(exc)
                log(paths.state, f"publish attempt {attempt} failed: {last_failure[:300]}")
        return {"published": published, "error": last_failure}


def _prune_empty_dirs(root: Path) -> None:
    for d in sorted((p for p in root.rglob("*") if p.is_dir()), reverse=True):
        with contextlib.suppress(OSError):
            d.rmdir()


def pull_inbox(paths: Paths, *, remote: str = "origin", branch: str = INBOX_BRANCH) -> dict:
    """CI: copy captured files from the inbox branch into the checkout (skipping compiled ones).

    Returns {"sha": fetched tip or None, "pulled": [relpaths]}.
    """
    sha = fetch_inbox(paths, remote=remote, branch=branch)
    pulled: list[str] = []
    if not sha:
        return {"sha": None, "pulled": pulled}
    compiled = {p.name for p in paths.daily.rglob("*.md")}
    names = git(paths.repo, "ls-tree", "-r", "--name-only", sha, "--", "memory/").splitlines()
    for rel in names:
        if not rel.startswith(ALLOWED_PREFIXES) or rel.endswith(".gitkeep"):
            continue
        target = paths.repo / rel
        if target.exists() or (rel.startswith("memory/inbox/") and Path(rel).name in compiled):
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(_blob(paths.repo, f"{sha}:{rel}"))
        pulled.append(rel)
    paths.state.mkdir(parents=True, exist_ok=True)
    (paths.state / "inbox-pulled-sha").write_text(sha)
    return {"sha": sha, "pulled": pulled}


def reset_inbox(paths: Paths, lease_sha: str, *, remote: str = "origin", branch: str = INBOX_BRANCH) -> bool:
    """CI, after main is pushed: empty the inbox branch unless new captures arrived since `lease_sha`."""
    with tempfile.TemporaryDirectory() as tmp:
        empty_tree = git(paths.repo, "write-tree", env={"GIT_INDEX_FILE": os.path.join(tmp, "index")}).strip()
    commit = git(paths.repo, "commit-tree", empty_tree, "-m", "memory-inbox: emptied after compile").strip()
    try:
        git(
            paths.repo,
            "push",
            "-q",
            f"--force-with-lease=refs/heads/{branch}:{lease_sha}",
            remote,
            f"{commit}:refs/heads/{branch}",
        )
    except RuntimeError as exc:
        log(paths.state, f"reset inbox branch skipped (new captures arrived?): {str(exc)[:200]}")
        return False
    log(paths.state, f"reset inbox branch: emptied ({commit[:8]})")
    return True


def _blob(repo: Path, spec: str) -> bytes:
    return subprocess.run(["git", "-C", str(repo), "show", spec], check=True, capture_output=True).stdout
