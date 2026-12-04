from conftest import make_clone, run

from game_memory import publish
from game_memory.capture import new_item
from game_memory.paths import Paths


def show(repo, rev_path):
    return run(repo, "git", "show", rev_path)


def test_publish_lands_on_inbox_branch_not_main(paths, origin):
    main_before = run(origin, "git", "rev-parse", "main")
    run(paths.repo, "git", "checkout", "-q", "-b", "feature")
    item = new_item(paths, "decision", "Rooms hold 4-8 players", by="cli")
    result = publish.sync(paths)
    rel = f"memory/inbox/{item.name}"
    assert result == {"published": [rel], "error": None}
    assert "Rooms hold 4-8 players" in run(origin, "git", "show", f"memory-inbox:{rel}")
    assert run(origin, "git", "rev-parse", "main") == main_before, "captures never commit to main"
    assert run(origin, "git", "ls-tree", "-r", "--name-only", "memory-inbox").split() == [rel]
    assert not item.exists() and publish.pending(paths) == []
    assert run(paths.repo, "git", "status", "--porcelain") == ""
    assert run(paths.repo, "git", "branch", "--show-current").strip() == "feature"


def test_retry_when_origin_moves(paths, origin, tmp_path, monkeypatch):
    bob = Paths(make_clone(origin, tmp_path / "bob", "Bob Jones"))
    new_item(paths, "note", "alice note", by="cli")
    real_git = publish.git
    state = {"raced": False}

    def racing_git(repo, *args, **kw):
        # Bob publishes right after Alice fetched: Alice's first push is non-fast-forward.
        if args[:1] == ("push",) and repo == paths.repo and not state["raced"]:
            state["raced"] = True
            new_item(bob, "note", "bob note", by="cli")
            assert publish.sync(bob)["error"] is None
        return real_git(repo, *args, **kw)

    monkeypatch.setattr(publish, "git", racing_git)
    result = publish.sync(paths)
    assert result["error"] is None and len(result["published"]) == 1
    tree = run(origin, "git", "ls-tree", "--name-only", "memory-inbox", "memory/inbox/")
    assert "alice-note" in tree and "bob-note" in tree


def test_already_published_is_skipped(paths, origin):
    item = new_item(paths, "note", "twice", by="cli")
    copy = item.read_text()
    assert publish.sync(paths)["published"]
    item.parent.mkdir(parents=True, exist_ok=True)
    item.write_text(copy)
    assert publish.sync(paths) == {"published": [], "error": None}
    assert not item.exists()


def test_disallowed_path_is_refused_and_kept(paths):
    bad = paths.outbox / "memory" / "knowledge" / "x.md"
    bad.parent.mkdir(parents=True)
    bad.write_text("nope")
    result = publish.sync(paths)
    assert result["published"] == [] and "refused" in result["error"]
    assert bad.exists()


def test_ci_pulls_inbox_then_resets_with_lease(paths, origin, tmp_path):
    a = new_item(paths, "fact", "first", by="cli")
    publish.sync(paths)
    ci = Paths(make_clone(origin, tmp_path / "ci", "CI Bot"))
    (ci.daily / "2026-09-01").mkdir(parents=True)
    pulled = publish.pull_inbox(ci)
    assert pulled["pulled"] == [f"memory/inbox/{a.name}"] and (ci.inbox / a.name).exists()
    # a capture races in after CI pulled: the reset must not drop it
    b = new_item(paths, "fact", "second", by="cli")
    publish.sync(paths)
    assert publish.reset_inbox(ci, pulled["sha"]) is False
    assert b.name in run(origin, "git", "ls-tree", "-r", "--name-only", "memory-inbox")
    # next run: `first` is compiled (in daily/), only `second` comes in, then the branch is emptied
    (ci.inbox / a.name).rename(ci.daily / "2026-09-01" / a.name)
    again = publish.pull_inbox(ci)
    assert again["pulled"] == [f"memory/inbox/{b.name}"]
    assert publish.reset_inbox(ci, again["sha"]) is True
    assert run(origin, "git", "ls-tree", "-r", "--name-only", "memory-inbox") == ""
    c = new_item(paths, "fact", "third", by="cli")
    assert publish.sync(paths)["published"] == [f"memory/inbox/{c.name}"]
