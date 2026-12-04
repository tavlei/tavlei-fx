"""`mem doctor`: check one person's setup and say exactly what to fix."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

from . import publish
from .agent import installed_claude
from .agents_md import END, START
from .common import git
from .paths import Paths

SKILL = Path("skills") / "project-memory" / "SKILL.md"


def _check(ok: bool, label: str, fix: str = "") -> bool:
    print(f"{'✓' if ok else '✗'} {label}" + ("" if ok or not fix else f"\n    fix: {fix}"))
    return ok


def doctor(paths: Paths) -> int:
    repo = paths.repo
    results = [
        _check(
            shutil.which("uv") is not None, "uv installed", "https://docs.astral.sh/uv/getting-started/installation/"
        ),
        _check(
            bool(git(repo, "config", "user.name", check=False).strip()),
            "git user.name set",
            'git config --global user.name "Your Name"',
        ),
        _check(
            bool(git(repo, "ls-remote", "origin", "main", check=False).strip()),
            "origin/main reachable",
            "check network / GitHub access",
        ),
        _check(_can_push(repo), "push rights to origin", "you need write access to the repo"),
    ]
    has_claude, has_codex = installed_claude() is not None, shutil.which("codex") is not None
    results.append(
        _check(
            has_claude or has_codex,
            f"summary backend: claude={has_claude} codex={has_codex}",
            "install and log in to Claude Code or Codex",
        )
    )
    claude_hooks = repo / ".claude" / "settings.json"
    codex_hooks = repo / ".codex" / "hooks.json"
    results.append(
        _check(claude_hooks.exists() and "mem" in claude_hooks.read_text(), "Claude hooks in .claude/settings.json")
    )
    results.append(
        _check(codex_hooks.exists() and "mem" in codex_hooks.read_text(), "Codex hooks in .codex/hooks.json")
    )
    if has_codex:
        config = Path.home() / ".codex" / "config.toml"
        trusted = config.exists() and f'[projects."{repo}"]' in config.read_text()
        _check(
            trusted,
            "Codex trusts this project (needed for project hooks)",
            "open the repo in Codex, trust it, then approve its hooks once via /hooks",
        )
    a, b = repo / ".claude" / SKILL, repo / ".agents" / SKILL
    results.append(
        _check(
            a.exists() and b.exists() and a.read_bytes() == b.read_bytes(),
            "project-memory skill present for Claude and Codex (identical copies)",
        )
    )
    text = paths.agents_md.read_text() if paths.agents_md.exists() else ""
    results.append(_check(START in text and END in text, "AGENTS.md has the memory index block"))
    pending = len(publish.pending(paths))
    _check(pending == 0, f"outbox empty ({pending} pending)", "run `mem sync`")
    return 0 if all(results) else 1


def _can_push(repo: Path) -> bool:
    done = subprocess.run(
        ["git", "-C", str(repo), "push", "--dry-run", "-q", "origin", "HEAD:refs/heads/mem-doctor-probe"],
        capture_output=True,
        text=True,
    )
    return done.returncode == 0
