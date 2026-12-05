"""Tally Jev verdicts per group: stage 1 (2 seeds/variant) and stage 2 (4 seeds of the picked variant). Prints markdown."""
import glob, json, os, collections
D = "C:/tavlei-gen/clips/kandinsky6-lite/"
subj = json.load(open("subjects.json")); picks = json.load(open("picks.json"))
def load(pat):
    out = collections.defaultdict(lambda: collections.Counter())
    for f in glob.glob(D + pat):
        j = json.load(open(f)); n = os.path.basename(f).split("_s70")[0]
        out[(n[:-2], n[-1])][j["verdict"]] += 1; out[(n[:-2], n[-1])]["sum"] += j["mean"]; out[(n[:-2], n[-1])]["n"] += 1
    return out
s1, s2 = load("*_[abc]_s70[12].jev.json"), load("*_[abc]_s70[3-6].jev.json")
print("| subject | variant a / b / c (stage 1, usable of 2, mean) | pick | stage 2 usable of 4 (mean) |\n|---|---|---|---|")
G = collections.defaultdict(lambda: collections.Counter())
for s, m in subj.items():
    v = picks[s]; c = s2[(s, v)]
    row = " / ".join(f"{s1[(s,x)]['usable']} ({s1[(s,x)]['sum']/max(1,s1[(s,x)]['n']):.1f})" for x in "abc")
    print(f"| {s} | {row} | {v} | {c['usable']} ({c['sum']/max(1,c['n']):.1f}) |")
    g = G[m["group"]]; g["s2u"] += c["usable"]; g["s2n"] += c["n"]
    for x in "abc":
        g["u" + x] += s1[(s, x)]["usable"]; g["n" + x] += s1[(s, x)]["n"]
print("\n| group | stage 1 a | b | c | stage 2 picked |\n|---|---|---|---|---|")
for g, c in G.items():
    print(f"| {g} | {c['ua']}/{c['na']} | {c['ub']}/{c['nb']} | {c['uc']}/{c['nc']} | {c['s2u']}/{c['s2n']} |")
