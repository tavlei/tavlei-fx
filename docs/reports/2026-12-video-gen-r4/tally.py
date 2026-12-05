"""Tally Jev verdicts of round 4 (markdown to stdout). Control g1 = round-3 clips `<subject>_a` with the same seeds."""
import collections
import json
from pathlib import Path

D = Path("C:/tavlei-gen/clips/kandinsky6-lite")
HERE = Path(__file__).parent
subj = json.loads((HERE / "subjects.json").read_text())
ARMS = ["g1", "g2d", "g2n", "g3n", "g5n"]


def cell(pid, seeds):
    c = collections.Counter()
    for s in seeds:
        f = D / f"{pid}_s{s}.jev.json"
        if f.exists():
            j = json.loads(f.read_text(encoding="utf-8"))
            c[j["verdict"]] += 1; c["n"] += 1; c["sum"] += j["mean"]
    return c


def fmt(c):
    return f"{c['usable']}/{c['n']} ({c['sum'] / max(1, c['n']):.1f})" if c["n"] else "-"


def table(title, seeds):
    print(f"\n{title}\n\n| subject | " + " | ".join(ARMS) + " |\n|---|" + "---|" * len(ARMS))
    G = collections.defaultdict(collections.Counter)
    for s, m in subj.items():
        if m["stage"] != "cfg":
            continue
        cs = [cell(f"{s}_a" if a == "g1" else f"{s}_r4{a}", seeds) for a in ARMS]
        print(f"| {s} | " + " | ".join(fmt(c) for c in cs) + " |")
        for a, c in zip(ARMS, cs):
            G[a].update(c); G[(m["group"], a)].update(c)
    print("| **all weak** | " + " | ".join(f"**{fmt(G[a])}**" for a in ARMS) + " |")
    return G


table("Stage A: seeds 701-702, usable/clips (Jev mean)", [701, 702])
table("Stage A2: seeds 703-706 (only arms that were run)", [703, 704, 705, 706])
print("\nStage B: guidance 1, usable/clips (Jev mean)\n\n| subject | group | seeds | usable |\n|---|---|---|---|")
T = collections.Counter()
for s, m in subj.items():
    if m["stage"] == "cfg":
        continue
    seeds = list(range(707, 715)) if m["stage"] == "mass" else list(range(701, 707))
    c = cell(f"{s}_a", seeds); T.update(c)
    print(f"| {s} | {m['group']} | {seeds[0]}-{seeds[-1]} | {fmt(c)} |")
print(f"| **total** | | | **{fmt(T)}** |")
