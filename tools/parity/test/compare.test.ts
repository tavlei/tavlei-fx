import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PNG } from "pngjs";
import { compareDirs, compareFrames, frameFiles, judge } from "../src/compare";
import { batchCompare, renderMarkdown } from "../src/batch";
import { quantiles } from "../src/calibrate";

const W = 128;
function frame(draw: (x: number, y: number) => [number, number, number] | null): PNG {
  const p = new PNG({ width: W, height: W });
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const c = draw(x, y) ?? [0, 0, 0];
      const i = (y * W + x) * 4;
      p.data[i] = c[0]; p.data[i + 1] = c[1]; p.data[i + 2] = c[2]; p.data[i + 3] = 255;
    }
  return p;
}
const disc = (cx: number, cy: number, col: [number, number, number]) =>
  frame((x, y) => ((x - cx) ** 2 + (y - cy) ** 2 <= 100 ? col : null));

describe("compareFrames", () => {
  it("identical images: iou 1, delta 0, centroid 0", () => {
    const m = compareFrames(disc(40, 64, [255, 128, 0]), disc(40, 64, [255, 128, 0]), "#000000");
    expect(m.iou).toBe(1);
    expect(m.colorDelta).toBe(0);
    expect(m.centroidPx).toBe(0);
  });
  it("disc shifted by 40 px: centroid ~40 and FAIL", () => {
    const m = compareFrames(disc(30, 64, [255, 128, 0]), disc(70, 64, [255, 128, 0]), "#000000");
    expect(m.centroidPx).toBeGreaterThan(38);
    expect(m.centroidPx).toBeLessThan(42);
    expect(judge(m).length).toBeGreaterThan(0);
  });
  it("same disc red vs blue: colorDelta > 40 and FAIL", () => {
    const m = compareFrames(disc(64, 64, [255, 0, 0]), disc(64, 64, [0, 0, 255]), "#000000");
    expect(m.colorDelta).toBeGreaterThan(40);
    expect(judge(m).length).toBeGreaterThan(0);
  });
  it("identical frames PASS", () => {
    const m = compareFrames(disc(64, 64, [255, 0, 0]), disc(64, 64, [255, 0, 0]), "#000000");
    expect(judge(m)).toEqual([]);
  });
  it("empty frame in both: iou defined as 1", () => {
    const m = compareFrames(frame(() => null), frame(() => null), "#000000");
    expect(m.iou).toBe(1);
    expect(m.colorDelta).toBe(0);
    expect(m.centroidPx).toBe(0);
  });
});

describe("compareDirs", () => {
  it("compares only frame_NN.png files: sheet.png and other files are not frames", () => {
    const root = mkdtempSync(join(tmpdir(), "parity-"));
    try {
      for (const side of ["web", "unity"]) {
        const d = join(root, side);
        mkdirSync(d);
        const same = PNG.sync.write(disc(64, 64, [255, 128, 0]));
        writeFileSync(join(d, "frame_00.png"), same);
        writeFileSync(join(d, "frame_01.png"), same);
        writeFileSync(join(d, "anim.gif"), "GIF89a");
        // a contact sheet that differs between the sides would fail the run if it were read as a frame
        writeFileSync(join(d, "sheet.png"), PNG.sync.write(disc(side === "web" ? 20 : 100, 64, [0, 0, 255])));
      }
      expect(frameFiles(join(root, "web"))).toEqual(["frame_00.png", "frame_01.png"]);
      const res = compareDirs(join(root, "web"), join(root, "unity"), "#000000");
      expect(res.frames).toHaveLength(2);
      expect(res.failures).toEqual([]);
      expect(res.pass).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("orders frames by number, not by name", () => {
    const root = mkdtempSync(join(tmpdir(), "parity-"));
    try {
      for (const f of ["frame_10.png", "frame_2.png", "frame_01.png"]) writeFileSync(join(root, f), "");
      expect(frameFiles(root)).toEqual(["frame_01.png", "frame_2.png", "frame_10.png"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("events parity", () => {
  const write = (dir: string, events: unknown[]) => {
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < 2; i++) {
      const f = frame((x, y) => ((x - 64) ** 2 + (y - 64) ** 2 <= 100 ? [255, 128, 0] : null));
      writeFileSync(join(dir, `frame_${String(i).padStart(2, "0")}.png`), PNG.sync.write(f));
    }
    writeFileSync(join(dir, "events.json"), JSON.stringify(events));
  };
  const ev = (hit: number) => [
    { kind: "phase", phase: "travel", step: 0 },
    { kind: "phase", phase: "impact", step: hit },
    { kind: "hit", step: hit },
  ];
  it("same events PASS; a hit one step late FAILs naming the event (negative control)", () => {
    const root = mkdtempSync(join(tmpdir(), "parity-events-"));
    try {
      write(join(root, "a"), ev(66));
      write(join(root, "b"), ev(66));
      write(join(root, "c"), ev(67));
      expect(compareDirs(join(root, "a"), join(root, "b")).pass).toBe(true);
      const bad = compareDirs(join(root, "a"), join(root, "c"));
      expect(bad.pass).toBe(false);
      expect(bad.failures).toContain("event hit@66 in web, not in unity");
      expect(bad.failures).toContain("event hit@67 in unity, not in web");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("batch and calibrate", () => {
  it("compares every variant dir, fails a variant missing in unity, and quantiles are ordered", () => {
    const root = mkdtempSync(join(tmpdir(), "parity-batch-"));
    try {
      for (const side of ["web", "unity"])
        for (const v of side === "web" ? ["x/y/toon/fire", "x/y/toon/ice"] : ["x/y/toon/fire"]) {
          const d = join(root, side, v);
          mkdirSync(d, { recursive: true });
          writeFileSync(join(d, "frame_00.png"), PNG.sync.write(disc(64, 64, [255, 128, 0])));
        }
      const rows = batchCompare(join(root, "web"), join(root, "unity"));
      expect(rows.map((r) => [r.rel, r.pass])).toEqual([["x/y/toon/fire", true], ["x/y/toon/ice", false]]);
      expect(renderMarkdown(rows)).toContain("| x/y/toon/ice | FAIL |");
      const q = quantiles([5, 1, 3, 2, 4])!;
      expect([q.min, q.p50, q.max]).toEqual([1, 3, 5]);
      expect(q.p10).toBeLessThan(q.p90);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
