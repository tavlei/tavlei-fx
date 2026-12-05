#!/usr/bin/env python3
"""Probe a local VLM as first-pass critic. Stdlib only. NOT run in task R1.

Usage:
  python probe.py --endpoint http://127.0.0.1:8080/v1 --model NAME --inputs inputs.json \
      --out raw/NAME.json [--style-dir ../../style] [--max-tokens 1200]
Writes raw answers + a summary (valid-JSON rate, seconds per effect, pass/revise agreement).
VRAM peak is not measured here: sample `nvidia-smi --query-gpu=memory.used --format=csv -l 1` beside it.
"""
import argparse, base64, json, re, statistics, sys, time, urllib.request
from pathlib import Path

CRITERIA = ["readability", "value_colour", "timing_weight", "layering_richness", "style_fidelity", "technical"]
VERDICTS = {"pass", "revise", "escalate"}


def b64(path):
    return "data:image/png;base64," + base64.b64encode(Path(path).read_bytes()).decode()


def build_prompt(style_dir, item):
    rubric = (Path(style_dir) / "critic-rubric.md").read_text(encoding="utf-8")
    style = (Path(style_dir) / f"{item['style']}.md").read_text(encoding="utf-8")
    return (
        "You are the critic of a game-VFX factory. Judge only what you see in the two sheets "
        "(12 frames each, numbered 1-12 left to right, top to bottom; first sheet dark background, "
        "second sheet light background). Follow the rubric exactly. Answer with ONE JSON object and nothing else.\n\n"
        f"# Rubric\n{rubric}\n\n# Style guide ({item['style']})\n{style}\n\n"
        f"# Effect\neffect_id: {item['effect_id']}\nstyle: {item['style']}\nround: {item.get('round', 1)}\n"
        f"{item.get('meta', '')}\n"
    )


def call(endpoint, model, prompt, imgs, max_tokens):
    content = [{"type": "text", "text": prompt}] + [{"type": "image_url", "image_url": {"url": b64(p)}} for p in imgs]
    body = {"model": model, "temperature": 0, "max_tokens": max_tokens,
            "messages": [{"role": "user", "content": content}]}
    req = urllib.request.Request(endpoint.rstrip("/") + "/chat/completions", json.dumps(body).encode(),
                                 {"Content-Type": "application/json"})
    t0 = time.time()
    with urllib.request.urlopen(req, timeout=900) as r:
        data = json.load(r)
    return data["choices"][0]["message"]["content"], time.time() - t0, data.get("usage")


def extract_json(text):
    text = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
    try:
        return json.loads(text)
    except ValueError:
        m = re.search(r"\{.*\}", text, re.S)
        return json.loads(m.group(0)) if m else None


def validate(r):
    """Return list of problems against the rubric output schema (empty = valid)."""
    p = []
    if not isinstance(r, dict):
        return ["not an object"]
    for k in ("effect_id", "style", "round", "scores", "mean", "style_checks", "light_bg_ok", "verdict", "fixes", "notes"):
        if k not in r:
            p.append("missing " + k)
    s = r.get("scores", {})
    for c in CRITERIA:
        if not (isinstance(s.get(c), int) and 0 <= s[c] <= 10):
            p.append("bad score " + c)
    if not p and abs(sum(s[c] for c in CRITERIA) / 6 - r["mean"]) > 0.15:
        p.append("mean mismatch")
    if r.get("verdict") not in VERDICTS:
        p.append("bad verdict")
    if r.get("verdict") == "pass" and r.get("fixes"):
        p.append("pass with fixes")
    if r.get("verdict") == "revise" and not (1 <= len(r.get("fixes", [])) <= 3):
        p.append("revise needs 1-3 fixes")
    return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--endpoint", required=True)
    ap.add_argument("--model", required=True)
    ap.add_argument("--inputs", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--style-dir", default=str(Path(__file__).resolve().parents[2] / "style"))
    ap.add_argument("--max-tokens", type=int, default=1200)
    a = ap.parse_args()
    items = json.loads(Path(a.inputs).read_text(encoding="utf-8"))["items"]
    rows = []
    for it in items:
        prompt = build_prompt(a.style_dir, it)
        row = {"effect_id": it["effect_id"], "reference": it.get("reference_verdict")}
        try:
            text, secs, usage = call(a.endpoint, a.model, prompt, [it["dark_sheet"], it["light_sheet"]], a.max_tokens)
            res = extract_json(text)
            row.update(seconds=round(secs, 2), usage=usage, raw=text, result=res,
                       problems=validate(res) if res is not None else ["no JSON"])
        except Exception as e:  # keep going: an error counts as invalid
            row.update(error=str(e), problems=["request failed"])
        rows.append(row)
        print(row["effect_id"], row.get("seconds"), row["problems"], file=sys.stderr)
    valid = [r for r in rows if not r["problems"]]
    judged = [r for r in valid if r["reference"] in ("pass", "revise")]
    agree = [r for r in judged if r["result"]["verdict"] == r["reference"]
             or (r["reference"] == "revise" and r["result"]["verdict"] == "escalate")]
    worst = [r["effect_id"] for r in judged if r not in agree]
    secs = [r["seconds"] for r in rows if "seconds" in r]
    summary = {"model": a.model, "n": len(rows), "valid_json_rate": round(len(valid) / max(1, len(rows)), 3),
               "median_seconds": round(statistics.median(secs), 2) if secs else None,
               "agreement_pass_vs_revise": round(len(agree) / max(1, len(judged)), 3),
               "disagreements": worst,
               "note": "inspect each disagreement and its frame numbers by hand; VRAM peak measured separately"}
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps({"summary": summary, "rows": rows}, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
