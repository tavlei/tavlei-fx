"""Every location the memory uses, derived from one repository root."""

from __future__ import annotations

import os
import subprocess
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path


@dataclass(frozen=True)
class Paths:
    repo: Path

    @property
    def memory(self) -> Path:
        return self.repo / "memory"

    @property
    def inbox(self) -> Path:
        return self.memory / "inbox"

    @property
    def daily(self) -> Path:
        return self.memory / "daily"

    @property
    def knowledge(self) -> Path:
        return self.memory / "knowledge"

    @property
    def pages(self) -> Path:
        return self.memory / "pages"

    @property
    def syncs(self) -> Path:
        return self.memory / "syncs"

    @property
    def research(self) -> Path:
        return self.memory / "research"

    @property
    def state(self) -> Path:
        """Per-checkout disposable state (search DB, log)."""
        return self.memory / ".state"

    @property
    def agents_md(self) -> Path:
        return self.repo / "AGENTS.md"

    @property
    def schema(self) -> Path:
        return self.memory / "SCHEMA.md"

    @property
    def index(self) -> Path:
        return self.knowledge / "index.md"

    @property
    def log(self) -> Path:
        return self.knowledge / "log.md"

    @cached_property
    def private(self) -> Path:
        """Per-clone state shared by all worktrees and surviving their deletion."""
        out = subprocess.run(
            ["git", "-C", str(self.repo), "rev-parse", "--git-common-dir"], capture_output=True, text=True
        )
        common = Path(out.stdout.strip()) if out.returncode == 0 and out.stdout.strip() else self.repo / ".git"
        if not common.is_absolute():
            common = (self.repo / common).resolve()
        return common / "game-memory"

    @property
    def outbox(self) -> Path:
        """Captured files waiting to be published; mirrors repo-relative paths."""
        return self.private / "outbox"

    @property
    def sessions(self) -> Path:
        return self.private / "sessions"

    @property
    def flush_dir(self) -> Path:
        return self.private / "flush"


def get_paths() -> Paths:
    override = os.environ.get("GAME_MEMORY_REPO")
    if override:
        return Paths(Path(override).resolve())
    return Paths(Path(__file__).resolve().parent.parent.parent)
