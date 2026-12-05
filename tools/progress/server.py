# /// script
# requires-python = ">=3.10"
# dependencies = ["pyyaml"]
# ///
"""Live progress page for tavlei-fx.

  uv run tools/progress/server.py serve [--port 4799] [--gallery-port 4800]
  uv run tools/progress/server.py now "text"
  uv run tools/progress/server.py agent <id> name=... task=... model=... lane=... state=running|done|failed
  uv run tools/progress/server.py agent-rm <id>
"""
import json
import re
import subprocess
import sys
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
STATE = HERE / "state.json"
BOARD_TTL = 300  # guess, not an owner target: slow polling to stay under the GitHub GraphQL secondary rate limit
BOARD_BACKOFF_BASE = 60  # after a failed fetch retry in 60 s, 120 s, ... (guess)
BOARD_BACKOFF_MAX = 600  # guess
BOARD_REFRESH_MIN = 30  # forced refresh (?refresh=1) allowed once per 30 s
GALLERY_PORT = 4800
STALE_SECONDS = 30 * 60

STAGES = [
    ("0", "0 Каркас"),
    ("1", "1 Компилятор и рантаймы"),
    ("2", "2 Фабрика"),
    ("3", "3 Skills и галерея"),
    ("4", "4 Масштаб"),
    ("5", "5 Запуск"),
    ("6", "6 Godot"),
]
STATUSES = ["Todo", "In Progress", "In Review", "Done"]


# ---------- pure aggregation ----------

def norm_status(s):
    s = (s or "").strip()
    if s in STATUSES:
        return s
    return "Todo"  # Backlog and anything unknown count as not started


def stage_key(item):
    if (item.get("title") or "").startswith("[Этап 6]"):
        return "6"
    st = (item.get("stage") or "").strip()
    return st.split(" ")[0] if st else ""


def is_epic(item):
    return item.get("kind") == "Epic" or (item.get("title") or "").startswith("[Epic]")


def aggregate_board(items):
    """Overall and per-stage done/total over non-epic cards."""
    cards = [i for i in items if not is_epic(i)]
    stages = {k: {"key": k, "name": n, "done": 0, "total": 0, "cards": []} for k, n in STAGES}
    for c in cards:
        k = stage_key(c)
        if k not in stages:
            continue
        status = norm_status(c.get("status"))
        s = stages[k]
        s["total"] += 1
        s["done"] += status == "Done"
        num = c.get("number") or (c.get("content") or {}).get("number")
        s["cards"].append({"number": num, "title": c.get("title"), "status": status,
                           "labels": c.get("labels") or []})
    lst = list(stages.values())
    done = sum(s["done"] for s in lst)
    total = sum(s["total"] for s in lst)
    current = None
    for s in lst:
        if s["total"] and s["done"] < s["total"] and s["key"] != "6":
            current = s["key"]
            break
    if current is None:
        current = next((s["key"] for s in lst if s["total"] and s["done"] < s["total"]), None)
    return {"overall": {"done": done, "total": total}, "stages": lst, "current_stage": current}


def core_set_cells(root):
    text = (Path(root) / "taxonomy" / "core-set.md").read_text(encoding="utf-8")
    cells = re.findall(r"^\|\s*\d+\s*\|\s*`([^`]+)`", text, re.M)
    return cells


def _entry_role(entry):
    if isinstance(entry, str):
        key = entry
    elif isinstance(entry, dict):
        key = next((str(entry[k]) for k in ("cell", "effect", "id", "key") if entry.get(k)), "")
    else:
        return None
    return key.split("/")[0] if "/" in key else None


def _is_yes(entry):
    """A pick counts only with verdict yes. Plain strings (old files, no verdict) still count; dicts without a verdict too."""
    if isinstance(entry, dict) and "verdict" in entry:
        v = entry["verdict"]
        # PyYAML is YAML 1.1: an unquoted yes/no is read as a bool.
        return v is True or str(v).lower() == "yes"
    return True


def count_picks(root):
    """Return {role: n} from picks/*.yaml, counting verdict yes only; entries without a role count under None."""
    counts = {}
    d = Path(root) / "picks"
    if not d.is_dir():
        return counts
    for f in sorted(list(d.glob("*.yaml")) + list(d.glob("*.yml"))):
        try:
            data = yaml.safe_load(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        if isinstance(data, dict):
            data = next((v for v in data.values() if isinstance(v, list)), [])
        if not isinstance(data, list):
            continue
        for e in data:
            if not _is_yes(e):
                continue
            r = _entry_role(e)
            counts[r] = counts.get(r, 0) + 1
    return counts


def category_progress(root):
    root = Path(root)
    role_yaml = yaml.safe_load((root / "taxonomy" / "role.yaml").read_text(encoding="utf-8"))
    groups = [{"id": g["id"], "name": g["name"], "target": 0, "made": 0, "picked": 0}
              for g in role_yaml.get("groups", [])]
    by_id = {g["id"]: g for g in groups}
    role_group = {v["id"]: v["group"] for v in role_yaml.get("values", []) if v.get("group")}
    for cell in core_set_cells(root):
        g = role_group.get(cell.split("/")[0])
        if g in by_id:
            by_id[g]["target"] += 1
    eff = root / "effects"
    if eff.is_dir():
        for role, g in role_group.items():
            d = eff / role
            if d.is_dir():
                by_id[g]["made"] += sum(1 for _ in d.rglob("*.fx.json"))
    for role, n in count_picks(root).items():
        g = role_group.get(role)
        if g in by_id:
            by_id[g]["picked"] += n
    return groups


def effects_by_role(root):
    """{role: [effect ids 'role/variant']} from effects/<role>/<variant>/<style>.fx.json (styles merged)."""
    out = {}
    eff = Path(root) / "effects"
    if not eff.is_dir():
        return out
    for f in sorted(eff.glob("*/*/*.fx.json")):
        role, variant = f.parent.parent.name, f.parent.name
        ids = out.setdefault(role, [])
        eid = f"{role}/{variant}"
        if eid not in ids:
            ids.append(eid)
    return out


def category_effects(root, gallery_list=None):
    """Per taxonomy group: its roles, done effect ids, and ids pending review (from the gallery list, if it is up)."""
    root = Path(root)
    role_yaml = yaml.safe_load((root / "taxonomy" / "role.yaml").read_text(encoding="utf-8"))
    roles_of = {}
    for v in role_yaml.get("values", []):
        if v.get("group"):
            roles_of.setdefault(v["group"], []).append(v["id"])
    done = effects_by_role(root)
    pending = {}
    for e in gallery_list or []:
        if e.get("pending") and "/" in str(e.get("id", "")):
            lst = pending.setdefault(e["id"].split("/")[0], [])
            if e["id"] not in lst:
                lst.append(e["id"])
    out = {}
    for g in role_yaml.get("groups", []):
        roles = roles_of.get(g["id"], [])
        out[g["id"]] = {
            "roles": roles,
            "done": [i for r in roles for i in done.get(r, [])],
            "pending": [i for r in roles for i in pending.get(r, [])],
        }
    return out


def fetch_gallery(port=None, timeout=1.5):
    """The gallery's effect list, or None when its server is not running."""
    try:
        with urllib.request.urlopen(f"http://localhost:{port or GALLERY_PORT}/api/effects", timeout=timeout) as r:
            data = json.loads(r.read().decode("utf-8"))
        return data if isinstance(data, list) else None
    except Exception:
        return None


# ---------- state ----------

def load_state():
    try:
        return json.loads(STATE.read_text(encoding="utf-8"))
    except Exception:
        return {"now": "", "agents": {}, "updated": None}


def save_state(st):
    st["updated"] = time.time()
    STATE.write_text(json.dumps(st, ensure_ascii=False, indent=2), encoding="utf-8")


def cli(argv):
    st = load_state()
    st.setdefault("agents", {})
    cmd = argv[0]
    if cmd == "now":
        st["now"] = " ".join(argv[1:])
    elif cmd == "agent":
        aid = argv[1]
        a = st["agents"].setdefault(aid, {"since": time.time()})
        for kv in argv[2:]:
            k, _, v = kv.partition("=")
            a[k] = v
    elif cmd == "agent-rm":
        st["agents"].pop(argv[1], None)
    else:
        raise SystemExit(__doc__)
    save_state(st)


# ---------- board ----------

_board = {"t": 0, "items": None, "error": None, "fails": 0, "next": 0, "forced": 0}


def _run_gh():
    out = subprocess.run(
        ["gh", "project", "item-list", "4", "--owner", "tavlei", "--format", "json", "--limit", "300"],
        capture_output=True, text=True, timeout=45, encoding="utf-8")
    if out.returncode != 0:
        raise RuntimeError(out.stderr.strip()[:200])
    return json.loads(out.stdout)["items"]


def backoff_delay(fails):
    return min(BOARD_BACKOFF_BASE * 2 ** max(fails - 1, 0), BOARD_BACKOFF_MAX)


def fetch_board(force=False):
    now = time.time()
    if force and now - _board["forced"] >= BOARD_REFRESH_MIN:
        _board["forced"] = now
    else:
        force = False
    if not force and _board["items"] is not None and now < _board["next"]:
        return _board["items"], _board["error"]
    try:
        items = _run_gh()
        for i in items:
            i["number"] = (i.get("content") or {}).get("number")
        _board.update(t=now, items=items, error=None, fails=0, next=now + BOARD_TTL)
    except Exception as e:  # keep serving the last good data
        _board["fails"] += 1
        _board["error"] = str(e)
        _board["next"] = now + backoff_delay(_board["fails"])
        if _board["items"] is None:
            _board["items"] = []
    return _board["items"], _board["error"]


def build_progress(force_board=False):
    items, err = fetch_board(force_board)
    st = load_state()
    now = time.time()
    agents = []
    for aid, a in (st.get("agents") or {}).items():
        agents.append({"id": aid, **a})
    agents.sort(key=lambda a: a.get("since", 0))
    updated = st.get("updated")
    glist = fetch_gallery()
    cats = category_progress(ROOT)
    ce = category_effects(ROOT, glist)
    for c in cats:
        c.update(ce.get(c["id"], {"roles": [], "done": [], "pending": []}))
    return {
        "gallery_up": glist is not None,
        "gallery_port": GALLERY_PORT,
        "board": aggregate_board(items),
        "board_error": err,
        "board_fetched": _board["t"],
        "categories": cats,
        "now": st.get("now", ""),
        "agents": agents,
        "state_updated": updated,
        "state_age": (now - updated) if updated else None,
        "stale": (updated is None) or (now - updated > STALE_SECONDS),
        "server_time": now,
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path, _, query = self.path.partition("?")
        if path == "/api/progress":
            try:
                body = json.dumps(build_progress("refresh=1" in query.split("&")), ensure_ascii=False).encode("utf-8")
                self._send(200, body, "application/json; charset=utf-8")
            except Exception as e:
                self._send(500, json.dumps({"error": str(e)}).encode(), "application/json")
        elif path in ("/", "/index.html"):
            self._send(200, (HERE / "index.html").read_bytes(), "text/html; charset=utf-8")
        else:
            self._send(404, b"not found", "text/plain")


def serve(port):
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"tavlei-fx progress: http://localhost:{port}", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        raise SystemExit(__doc__)
    if a[0] == "serve":
        port = int(a[a.index("--port") + 1]) if "--port" in a else 4799
        if "--gallery-port" in a:
            GALLERY_PORT = int(a[a.index("--gallery-port") + 1])
        serve(port)
    else:
        cli(a)
