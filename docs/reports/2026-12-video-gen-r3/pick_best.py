"""Pick the best variant per subject from stage-1 Jev verdicts (usable count, then mean) -> picks.json"""
import collections
import glob
import json
import os

D = "C:/tavlei-gen/clips/kandinsky6-lite/"
subj = json.load(open("subjects.json"))
st = collections.defaultdict(lambda: [0, 0.0])
for f in glob.glob(D + "*_[abc]_s70[12].jev.json"):
    j = json.load(open(f))
    n = os.path.basename(f).split("_s70")[0]
    k = (n[:-2], n[-1])
    st[k][0] += j["verdict"] == "usable"
    st[k][1] += j["mean"]
picks = {s: max("abc", key=lambda v: (st[(s, v)][0], st[(s, v)][1])) for s in subj}
json.dump(picks, open("picks.json", "w"), indent=1)
print(picks)
