"""Small shared helpers: time, slugs, frontmatter, atomic file creation, git, log."""

from __future__ import annotations

import getpass
import os
import re
import subprocess
from datetime import datetime
from pathlib import Path

import yaml

RECURSION_ENV = "GAME_MEMORY_CHILD"


def now() -> datetime:
    return datetime.now().astimezone()


def slugify(text: str, max_words: int = 6) -> str:
    words = re.sub(r"[^a-z0-9\s-]", " ", text.lower()).split()
    return "-".join(words[:max_words]).strip("-") or "item"


def split_frontmatter(text: str) -> tuple[dict, str]:
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            try:
                meta = yaml.safe_load(text[4:end]) or {}
            except yaml.YAMLError:
                meta = {}
            return (meta if isinstance(meta, dict) else {}), text[end + 4 :].lstrip("\n")
    return {}, text


def render_frontmatter(meta: dict) -> str:
    return "---\n" + yaml.safe_dump(meta, sort_keys=False, allow_unicode=True, width=1000) + "---\n"


def write_new(path: Path, content: str) -> bool:
    """Create `path` atomically; return False (and write nothing) if it exists."""
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o644)
    except FileExistsError:
        return False
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(content)
    return True


def git(repo: Path, *args: str, check: bool = True, env: dict | None = None) -> str:
    done = subprocess.run(
        ["git", "-C", str(repo), *args], capture_output=True, text=True, env={**os.environ, **(env or {})}
    )
    if check and done.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {done.stderr.strip()}")
    return done.stdout


def author(repo: Path) -> str:
    name = git(repo, "config", "user.name", check=False).strip()
    return slugify(name or getpass.getuser(), max_words=2) or "someone"


def log(state_dir: Path, message: str) -> None:
    state_dir.mkdir(parents=True, exist_ok=True)
    with open(state_dir / "memory.log", "a", encoding="utf-8") as f:
        f.write(f"{now().isoformat(timespec='seconds')} {message}\n")
