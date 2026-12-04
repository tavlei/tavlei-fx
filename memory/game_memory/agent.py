"""Run a model: Claude via the Agent SDK, or Codex via `codex exec`.

Provider is configuration only. With MEMORY_API_KEY set (CI), the SDK's bundled
Claude Code CLI talks to Anthropic or an Anthropic-compatible gateway such as
OpenRouter. Without it (a developer's machine), the installed, logged-in `claude`
is used, so local calls run on that person's subscription.
"""

from __future__ import annotations

import asyncio
import os
import shutil
import subprocess
import tempfile
from collections.abc import Mapping
from pathlib import Path

from .common import RECURSION_ENV

# Both aliases run on Haiku 5.5 ($0.10/$0.50 per M tokens on OpenRouter): Sonnet 5 ($2/$10) cost ~$8 for one
# 50-item compile (2026-10-12). A non-Anthropic model would go through OpenRouter's translation of Claude Code's
# tool calls; an Anthropic one does not. Override with the MEMORY_SONNET_MODEL / MEMORY_HAIKU_MODEL variables.
OPENROUTER_DEFAULTS = {"SONNET": "anthropic/claude-haiku-5.5", "HAIKU": "anthropic/claude-haiku-5.5"}
# Variables a hosting Claude Code session exports; a spawned CLI must not inherit them.
_HOST_ENV_PREFIXES = ("CLAUDE_CODE_", "CLAUDECODE", "CLAUDE_AGENT_SDK", "CLAUDE_PID", "CLAUDE_EFFORT", "AI_AGENT")


def provider_env(environ: Mapping[str, str] = os.environ) -> dict[str, str]:
    """ANTHROPIC_* variables for the configured provider; {} means "use the local login"."""
    key = environ.get("MEMORY_API_KEY", "").strip()
    if not key:
        return {}
    base = environ.get("MEMORY_API_BASE_URL", "").strip()
    if base:
        env = {"ANTHROPIC_BASE_URL": base, "ANTHROPIC_AUTH_TOKEN": key, "ANTHROPIC_API_KEY": ""}
        defaults = OPENROUTER_DEFAULTS if "openrouter.ai" in base else {}
    else:
        env, defaults = {"ANTHROPIC_API_KEY": key}, {}
    for alias in ("SONNET", "HAIKU"):
        model = environ.get(f"MEMORY_{alias}_MODEL", "").strip() or defaults.get(alias)
        if model:
            env[f"ANTHROPIC_DEFAULT_{alias}_MODEL"] = model
    return env


def installed_claude() -> str | None:
    for candidate in (
        os.environ.get("GAME_MEMORY_CLAUDE_CLI"),
        shutil.which("claude"),
        str(Path.home() / ".local/bin/claude"),
        "/opt/homebrew/bin/claude",
        "/usr/local/bin/claude",
    ):
        if candidate and Path(candidate).exists():
            return candidate
    return None


def claude_available() -> bool:
    return bool(provider_env()) or installed_claude() is not None


def _local_env() -> dict[str, str]:
    for key in list(os.environ):
        if key.startswith(_HOST_ENV_PREFIXES) and key != "CLAUDE_CODE_OAUTH_TOKEN":
            os.environ.pop(key, None)
    return {}


async def _run_claude(
    prompt: str, *, cwd: Path, model: str, tools: list[str], max_turns: int, system_prompt
) -> tuple[str, float, str | None]:
    from claude_agent_sdk import AssistantMessage, ClaudeAgentOptions, ResultMessage, TextBlock, query

    remote = provider_env()
    env = {**(remote or _local_env()), RECURSION_ENV: "1"}
    options = ClaudeAgentOptions(
        cli_path=None if remote else installed_claude(),
        cwd=str(cwd),
        model=model,
        allowed_tools=tools,
        tools=tools,
        permission_mode="acceptEdits" if tools else "default",
        max_turns=max_turns,
        setting_sources=[],  # no hooks, plugins or CLAUDE.md in the spawned CLI
        env=env,
        system_prompt=system_prompt,
    )
    text, cost, error = "", 0.0, None
    stderr_lines: list[str] = []
    options.stderr = stderr_lines.append
    try:
        async for message in query(prompt=prompt, options=options):
            if isinstance(message, AssistantMessage):
                for block in message.content:
                    if isinstance(block, TextBlock):
                        text += block.text
            elif isinstance(message, ResultMessage):
                cost = message.total_cost_usd or 0.0
                if message.is_error:
                    error = f"{message.subtype}: {message.result}"
    except Exception as exc:  # the SDK hides the CLI's stderr in the exception text
        error = f"{type(exc).__name__}: {exc} | stderr: {' '.join(stderr_lines)[-500:]}"
    return text, cost, error


def run_claude(
    prompt: str, *, cwd: Path, model: str, tools: list[str] | None = None, max_turns: int = 2, system_prompt=None
) -> tuple[str, float, str | None]:
    """Returns (final text, cost in USD, error or None)."""
    if not claude_available():
        return "", 0.0, "claude CLI not found and no MEMORY_API_KEY"
    return asyncio.run(
        _run_claude(
            prompt, cwd=cwd, model=model, tools=list(tools or []), max_turns=max_turns, system_prompt=system_prompt
        )
    )


def run_codex(prompt: str, *, model: str | None = None, timeout: int = 600) -> tuple[str, str | None]:
    """One non-interactive Codex turn in a scratch dir (no AGENTS.md, no project hooks)."""
    codex = shutil.which("codex")
    if not codex:
        return "", "codex CLI not found"
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "last.txt"
        cmd = [codex, "exec", "--ephemeral", "--skip-git-repo-check", "--sandbox", "read-only", "-o", str(out)]
        if model:
            cmd += ["-m", model]
        try:
            done = subprocess.run(
                [*cmd, "-"],
                input=prompt,
                capture_output=True,
                text=True,
                cwd=tmp,
                timeout=timeout,
                env={**os.environ, RECURSION_ENV: "1"},
            )
        except subprocess.TimeoutExpired:
            return "", f"codex exec timed out after {timeout}s"
        if done.returncode != 0:
            return "", f"codex exec exit {done.returncode}: {done.stderr.strip()[-300:]}"
        return (out.read_text(encoding="utf-8") if out.exists() else done.stdout), None
