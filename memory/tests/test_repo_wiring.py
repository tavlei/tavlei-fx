import json
from pathlib import Path

from game_memory.agents_md import END, START

REPO = Path(__file__).resolve().parents[2]


def test_skill_copies_identical():
    a = REPO / ".claude/skills/project-memory/SKILL.md"
    b = REPO / ".agents/skills/project-memory/SKILL.md"
    assert a.read_bytes() == b.read_bytes(), "edit .claude/skills/project-memory/SKILL.md, then copy it to .agents/"


def test_hooks_for_both_agents():
    for path, agent in ((".claude/settings.json", "claude"), (".codex/hooks.json", "codex")):
        hooks = json.loads((REPO / path).read_text())["hooks"]
        assert set(hooks) == {"SessionStart", "PreCompact", "SessionEnd"}
        for entries in hooks.values():
            command = entries[0]["hooks"][0]["command"]
            assert f'memory/bin/mem" hook {agent} ' in command


def test_agents_md_and_claude_md():
    text = (REPO / "AGENTS.md").read_text()
    assert START in text and END in text
    assert (REPO / "CLAUDE.md").read_text().strip() == "@AGENTS.md"


def test_pages_have_questions():
    from game_memory.common import split_frontmatter

    for page in (REPO / "memory/pages").glob("*.md"):
        assert split_frontmatter(page.read_text())[0].get("question"), page.name
