from __future__ import annotations

import subprocess
from pathlib import Path

import pytest

from game_memory.paths import Paths


def run(cwd: Path, *args: str) -> str:
    return subprocess.run(args, cwd=cwd, check=True, capture_output=True, text=True).stdout


def make_clone(origin: Path, dest: Path, name: str) -> Path:
    run(dest.parent, "git", "clone", "-q", str(origin), dest.name)
    run(dest, "git", "config", "user.name", name)
    run(dest, "git", "config", "user.email", f"{name.split(maxsplit=1)[0].lower()}@example.com")
    return dest


@pytest.fixture
def origin(tmp_path: Path) -> Path:
    """A bare origin whose main has AGENTS.md and the memory skeleton."""
    bare = tmp_path / "origin.git"
    run(tmp_path, "git", "init", "-q", "--bare", "-b", "main", str(bare))
    seed = tmp_path / "seed"
    seed.mkdir()
    run(seed, "git", "init", "-q", "-b", "main")
    run(seed, "git", "config", "user.name", "Seed")
    run(seed, "git", "config", "user.email", "seed@example.com")
    (seed / ".gitignore").write_text("memory/.state/\nmemory/.venv/\n")
    (seed / "AGENTS.md").write_text("# rules\n\n<!-- memory:index:start -->\n<!-- memory:index:end -->\n")
    for sub in ("inbox", "knowledge", "pages", "syncs", "research", "daily"):
        (seed / "memory" / sub).mkdir(parents=True)
        (seed / "memory" / sub / ".gitkeep").write_text("")
    (seed / "memory" / "SCHEMA.md").write_text("# schema\n")
    run(seed, "git", "add", "-A")
    run(seed, "git", "commit", "-q", "-m", "seed")
    run(seed, "git", "remote", "add", "origin", str(bare))
    run(seed, "git", "push", "-q", "origin", "main")
    return bare


@pytest.fixture
def clone(origin: Path, tmp_path: Path) -> Path:
    return make_clone(origin, tmp_path / "alice", "Alice Smith")


@pytest.fixture
def paths(clone: Path) -> Paths:
    return Paths(clone)
