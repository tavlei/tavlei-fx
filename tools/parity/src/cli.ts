import { writeFileSync } from "node:fs";
import { compareDirs, judge, thresholds } from "./compare";

const args = process.argv.slice(2);
const oi = args.indexOf("--out");
const out = oi >= 0 ? args[oi + 1] : undefined;
const dirs = args.filter((_, i) => oi < 0 || (i !== oi && i !== oi + 1));
if (dirs.length !== 2) {
  console.error("usage: npm run parity -- <webDir> <unityDir> [--out report.json]");
  process.exit(2);
}
const res = compareDirs(dirs[0]!, dirs[1]!);
res.frames.forEach((m, i) => {
  const bad = judge(m).length > 0;
  console.log(
    `frame ${i}: iou=${m.iou.toFixed(3)} colorDelta=${m.colorDelta.toFixed(1)} centroidPx=${m.centroidPx.toFixed(1)} ${bad ? "FAIL" : "PASS"}`,
  );
});
for (const f of res.failures) console.log(`  ${f}`);
console.log(res.pass ? "PASS" : "FAIL");
if (out) writeFileSync(out, JSON.stringify({ thresholds, ...res }, null, 2) + "\n");
process.exit(res.pass ? 0 : 1);
