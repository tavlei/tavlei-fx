import pytest

from game_memory.capture import new_file, new_item
from game_memory.common import split_frontmatter


def test_new_item_goes_to_outbox_with_frontmatter(paths):
    path = new_item(paths, "fact", "Epoch 2 lasts 35 minutes", by="cli")
    assert path.parent == paths.outbox / "memory" / "inbox"
    assert "-fact-epoch-2-lasts-35-minutes-alice-smith-" in path.name
    meta, body = split_frontmatter(path.read_text())
    assert meta["kind"] == "fact" and meta["by"] == "cli" and meta["author"] == "alice-smith"
    assert body.strip() == "Epoch 2 lasts 35 minutes"
    assert not any(paths.inbox.glob("*.md")), "working tree must stay untouched"


def test_names_are_unique_within_a_second(paths):
    names = {new_item(paths, "note", "same text", by="cli").name for _ in range(5)}
    assert len(names) == 5


def test_unknown_kind_and_empty_body_rejected(paths):
    with pytest.raises(ValueError):
        new_item(paths, "gossip", "x", by="cli")
    with pytest.raises(ValueError):
        new_item(paths, "note", "   ", by="cli")


def test_new_file_refuses_existing_and_bad_names(paths):
    path = new_file(paths, "syncs", "2026-09-26-alice-bob-epochs.md", "# sync\n")
    assert path == paths.outbox / "memory" / "syncs" / "2026-09-26-alice-bob-epochs.md"
    with pytest.raises(FileExistsError):
        new_file(paths, "syncs", "2026-09-26-alice-bob-epochs.md", "# again\n")
    with pytest.raises(ValueError):
        new_file(paths, "knowledge", "x.md", "")
    with pytest.raises(ValueError):
        new_file(paths, "research", "../x.md", "")
