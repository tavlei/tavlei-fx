"""`mem` — the tavlei-fx shared-memory CLI (humans, agents, hooks, CI).

mem search "query" [--kind knowledge|pages|syncs|research|daily|inbox|docs] [-n 10] [--json]
mem capture note "text" [--kind fact|decision|design|playtest|tuning|gotcha|note|session] [--title] [--ref PATH]...
mem capture sync <draft.md> [--name YYYY-MM-DD-who-topic.md]
mem capture research <draft.md> [--name <slug>.md]
mem sync [--sweep]            publish queued captures to the memory-inbox branch (and sweep missed sessions)
mem hook <claude|codex> <event>   hook entry point, payload JSON on stdin, always exits 0
mem compile [--dry-run] [--commit] [--pull-inbox] [--local]   CI only unless --local
mem inbox-reset [--local]                         CI: empty memory-inbox after main was pushed
mem consolidate [--commit] [--local]              CI only unless --local
mem status | mem doctor
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from . import publish
from .paths import get_paths

NOTE_KINDS = ("note", "fact", "decision", "design", "playtest", "tuning", "gotcha", "session")


def _print(data) -> None:
    print(json.dumps(data, indent=2, ensure_ascii=False, default=str))


def cmd_search(args, paths) -> int:
    from .search import search

    hits = search(paths, " ".join(args.query), args.kind, args.n)
    if args.json:
        _print(hits)
    elif not hits:
        print("no matches")
    for hit in [] if args.json else hits:
        status = f" [{hit['status']}]" if hit["status"] not in ("", "active") else ""
        print(f"{hit['path']}{status} — {hit['title']}\n    {hit['snippet']}")
    return 0


def cmd_capture(args, paths) -> int:
    from .capture import new_file, new_item

    queued: list[Path] = []
    if args.what == "note":
        text = args.text if args.text is not None else sys.stdin.read()
        queued.append(new_item(paths, args.kind, text, by=args.by, title=args.title or "", refs=args.refs or None))
    else:
        draft = Path(args.draft).expanduser()
        section = "syncs" if args.what == "sync" else "research"
        name = args.name or draft.name
        content = draft.read_text(encoding="utf-8")
        queued.append(new_file(paths, section, name, content))
        rel = f"memory/{section}/{name}"
        queued.append(
            new_item(paths, args.what, f"New {args.what} note: {rel}", by=args.by, title=name[:-3], refs=[rel])
        )
    result = publish.sync(paths)
    _print({"queued": [p.name for p in queued], **result})
    return 0 if not result["error"] else 1


def cmd_sync(args, paths) -> int:
    swept, retried = [], []
    if args.sweep:
        from .flush import stale_contexts
        from .sessions import spawn_detached, sweep

        swept = sweep(paths)
        for ctx in stale_contexts(paths):
            agent, session_id = ctx.stem.split("-", 1)[0], ctx.stem.split("-", 1)[1].rsplit("-", 2)[0]
            spawn_detached(paths, "flush", str(ctx), agent, session_id, "retry")
            retried.append(ctx.name)
    _print({"swept": swept, "retried": retried, **publish.sync(paths)})
    return 0


def cmd_hook(args, paths) -> int:
    from .sessions import handle_hook

    try:
        payload = json.loads(sys.stdin.read() or "{}")
    except (json.JSONDecodeError, OSError):
        payload = {}
    handle_hook(paths, args.agent, args.event, payload if isinstance(payload, dict) else {})
    return 0  # never print: SessionStart stdout would be injected into the agent's context


def cmd_flush(args, paths) -> int:
    from .flush import flush

    flush(paths, Path(args.context), args.agent, args.session, args.event)
    return 0


def cmd_compile(args, paths) -> int:
    from .compile import compile_inbox, require_ci

    require_ci(args.local)
    result = compile_inbox(
        paths,
        model=args.model,
        dry_run=args.dry_run,
        do_commit=args.commit,
        max_items=args.max_items,
        pages_only=args.pages_only,
        pull=args.pull_inbox,
    )
    _print(result)
    return 1 if result["failed"] else 0


def cmd_inbox_reset(args, paths) -> int:
    from .compile import require_ci

    require_ci(args.local)
    marker = paths.state / "inbox-pulled-sha"
    if not marker.exists():
        print("nothing was pulled; inbox branch left as is")
        return 0
    publish.reset_inbox(paths, marker.read_text().strip())
    marker.unlink()
    return 0


def cmd_consolidate(args, paths) -> int:
    from .compile import require_ci
    from .consolidate import consolidate

    require_ci(args.local)
    consolidate(paths, model=args.model, do_commit=args.commit)
    return 0


def cmd_status(args, paths) -> int:
    from .agents_md import INDEX_CAP_CHARS

    inbox = [p for p in paths.inbox.glob("*.md")]
    flush_queue = list(paths.flush_dir.glob("*.md")) if paths.flush_dir.exists() else []
    index_len = len(paths.index.read_text(encoding="utf-8")) if paths.index.exists() else 0
    print(f"outbox (not yet published): {len(publish.pending(paths))}")
    ref = f"refs/remotes/origin/{publish.INBOX_BRANCH}"
    from .common import git

    waiting = git(paths.repo, "ls-tree", "-r", "--name-only", ref, "--", "memory/inbox/", check=False).split()
    print(f"captures on {publish.INBOX_BRANCH} (last fetch), waiting for CI compile: {len(waiting)}")
    print(f"sessions waiting for flush: {len(flush_queue)}")
    print(f"inbox in this checkout (not compiled yet): {len(inbox)}")
    print(f"index: {index_len} chars (cap {INDEX_CAP_CHARS})")
    log = paths.state / "memory.log"
    if log.exists():
        print("recent log:\n" + "".join(log.read_text(encoding="utf-8").splitlines(keepends=True)[-8:]))
    return 0


def cmd_doctor(args, paths) -> int:
    from .doctor import doctor

    return doctor(paths)


def build_parser() -> argparse.ArgumentParser:
    from .compile import DEFAULT_MODEL
    from .search import SEARCH_KINDS

    parser = argparse.ArgumentParser(
        prog="mem", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("search")
    p.add_argument("query", nargs="+")
    p.add_argument("--kind", choices=SEARCH_KINDS)
    p.add_argument("-n", type=int, default=10)
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_search)

    p = sub.add_parser("capture")
    p.add_argument("--by", default="cli", help="who captured: cli, skill, ...")
    csub = p.add_subparsers(dest="what", required=True)
    note = csub.add_parser("note")
    note.add_argument("text", nargs="?")
    note.add_argument("--kind", default="note", choices=NOTE_KINDS)
    note.add_argument("--title")
    note.add_argument(
        "--ref",
        "--refs",
        dest="refs",
        action="append",
        metavar="PATH",
        help="file this item is about; repeat for several",
    )
    for what in ("sync", "research"):
        c = csub.add_parser(what)
        c.add_argument("draft")
        c.add_argument("--name")
    p.set_defaults(func=cmd_capture)

    p = sub.add_parser("sync")
    p.add_argument("--sweep", action="store_true")
    p.set_defaults(func=cmd_sync)

    p = sub.add_parser("hook")
    p.add_argument("agent", choices=["claude", "codex"])
    p.add_argument("event")
    p.set_defaults(func=cmd_hook)

    p = sub.add_parser("flush")
    for name in ("context", "agent", "session", "event"):
        p.add_argument(name)
    p.set_defaults(func=cmd_flush)

    p = sub.add_parser("compile")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--commit", action="store_true")
    p.add_argument("--local", action="store_true")
    p.add_argument("--model", default=DEFAULT_MODEL)
    p.add_argument("--max-items", type=int, default=0)
    p.add_argument("--pages-only", action="store_true")
    p.add_argument("--pull-inbox", action="store_true", help="first copy captures from the memory-inbox branch")
    p.set_defaults(func=cmd_compile)

    p = sub.add_parser("inbox-reset", help="CI: empty the memory-inbox branch after main was pushed")
    p.add_argument("--local", action="store_true")
    p.set_defaults(func=cmd_inbox_reset)

    p = sub.add_parser("consolidate")
    p.add_argument("--commit", action="store_true")
    p.add_argument("--local", action="store_true")
    p.add_argument("--model", default=DEFAULT_MODEL)
    p.set_defaults(func=cmd_consolidate)

    sub.add_parser("status").set_defaults(func=cmd_status)
    sub.add_parser("doctor").set_defaults(func=cmd_doctor)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    paths = get_paths()
    if args.cmd == "hook":
        try:
            return cmd_hook(args, paths)
        except Exception:
            return 0
    try:
        return args.func(args, paths)
    except (ValueError, FileExistsError, FileNotFoundError) as exc:
        print(f"mem {args.cmd}: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
