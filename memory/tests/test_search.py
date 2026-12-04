import os
import time

from game_memory.search import search


def test_search_finds_memory_and_docs(paths):
    (paths.knowledge / "decisions").mkdir(parents=True, exist_ok=True)
    (paths.knowledge / "decisions" / "rooms.md").write_text(
        "---\ntitle: Room size\nstatus: active\n---\n# Room size\nRooms hold four to eight players.\n"
    )
    (paths.repo / "docs").mkdir(exist_ok=True)
    (paths.repo / "docs" / "spore.md").write_text("# Spore notes\nCreature editor and procedural animation.\n")

    hits = search(paths, "players rooms")
    assert hits[0]["path"] == "memory/knowledge/decisions/rooms.md" and hits[0]["title"] == "Room size"
    assert search(paths, "procedural", kind="docs")[0]["path"] == "docs/spore.md"
    assert search(paths, "procedural", kind="knowledge") == []
    # Кириллица тоже ищется
    (paths.pages / "ru.md").write_text("# Эпохи\nКислородная катастрофа закрывает первую эпоху.\n")
    later = time.time() + 5
    os.utime(paths.pages / "ru.md", (later, later))
    assert search(paths, "кислородная")[0]["path"] == "memory/pages/ru.md"


def test_search_sees_uncompiled_captures_on_inbox_branch(paths):
    from game_memory import publish
    from game_memory.capture import new_item

    new_item(paths, "gotcha", "FishySteamworks needs the Steam client running", by="cli")
    publish.sync(paths)
    hits = search(paths, "FishySteamworks")
    assert hits and hits[0]["path"].startswith("memory/inbox/")
