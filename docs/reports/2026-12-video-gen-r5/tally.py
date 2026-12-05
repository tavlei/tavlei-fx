"""Tally Jev verdicts and colour saturation of round 5 (markdown to stdout).

Controls: g1 = round-3 clips `<subject>_a`, g3n = round-4 clips `<subject>_r4g3n` (dust: run in round 5), same seeds.
Saturation (sat_metric.py) is cached in sat_cache.json beside this file.
"""
import collections
import json
import subprocess
from pathlib import Path

D = Path("C:/tavlei-gen/clips/kandinsky6-lite")
HERE = Path(__file__).parent
subj = json.loads((HERE / "subjects.json").read_text())
CACHE = HERE / "sat_cache.json"
sat = json.loads(CACHE.read_text()) if CACHE.exists() else {}
ARMS = ["g1", "g3n", "g3s", "g25n", "g25s", "g2s", "g25m"]
SA = [701, 702, 703, 704]


def pid(s, a):
    return {"g1": f"{s}_a", "g3n": f"{s}_r4g3n"}.get(a, f"{s}_r5{a}")


def fill_sat(names):
    todo = [str(D / f"{n}.mp4") for n in names if n not in sat and (D / f"{n}.mp4").exists()]
    if todo:
        out = subprocess.run(["uv", "run", "-q", "--python", "3.12", str(HERE / "sat_metric.py"), *todo], capture_output=True, text=True, check=True).stdout
        sat.update(json.loads(out))
        CACHE.write_text(json.dumps(sat, indent=0, sort_keys=True) + "\n")


def cell(p, seeds):
    c = collections.Counter()
    for s in seeds:
        f = D / f"{p}_s{s}.jev.json"
        if f.exists():
            j = json.loads(f.read_text(encoding="utf-8"))
            c[j["verdict"]] += 1; c["n"] += 1; c["sum"] += j["mean"]
            if f"{p}_s{s}" in sat:
                c["sat"] += sat[f"{p}_s{s}"]; c["ns"] += 1
    return c


def fmt(c, show_sat=True):
    if not c["n"]:
        return "-"
    s = f"{c['usable']}/{c['n']} ({c['sum'] / c['n']:.1f})"
    return s + (f" s{c['sat'] / max(1, c['ns']):.2f}" if show_sat and c["ns"] else "")


fill_sat([f"{pid(s, a)}_s{n}" for s, m in subj.items() if m["stage"] == "sat" for a in ARMS for n in SA])
print("Stage A: seeds 701-704, usable/clips (Jev mean) s<mean saturation of lit pixels>\n")
print("| subject | " + " | ".join(ARMS) + " |\n|---|" + "---|" * len(ARMS))
G = collections.defaultdict(collections.Counter)
for s, m in subj.items():
    if m["stage"] != "sat":
        continue
    cs = [cell(pid(s, a), SA) for a in ARMS]
    print(f"| {s} | " + " | ".join(fmt(c) for c in cs) + " |")
    for a, c in zip(ARMS, cs):
        G[a].update(c); G[(m["group"], a)].update(c)
print("| **all** | " + " | ".join(f"**{fmt(G[a])}**" for a in ARMS) + " |")
print("\nBy group\n\n| group | " + " | ".join(ARMS) + " |\n|---|" + "---|" * len(ARMS))
for g in dict.fromkeys(m["group"] for m in subj.values() if m["stage"] == "sat"):
    print(f"| {g} | " + " | ".join(fmt(G[(g, a)]) for a in ARMS) + " |")

print("\nStage B: ring and leaves wordings, guidance 3 + NEG, seeds 701-702\n\n| id | usable |\n|---|---|")
for s, m in subj.items():
    if m["stage"] == "ringleaves":
        print(f"| {s} | {fmt(cell(s, [701, 702]), False)} |")

T = collections.Counter()
rows = [(s, m) for s, m in subj.items() if m["stage"] == "new"]
if rows:
    print("\nStage C: new families, seeds 701-705\n\n| subject | group | arm | usable |\n|---|---|---|---|")
    for s, m in rows:
        c = cell(f"{s}_r5{m['arm']}", [701, 702, 703, 704, 705]); T.update(c)
        print(f"| {s} | {m['group']} | {m['arm']} | {fmt(c, False)} |")
    print(f"| **total** | | | **{fmt(T, False)}** |")
