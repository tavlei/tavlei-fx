import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PNG } from "pngjs";
import { compareFrames, judge } from "../src/compare";
import { compareSeedDirs, compareSeedFrames, judgeSeeded, seededThresholds } from "../src/seeded";
import { batchCompare } from "../src/batch";

const W = 128;
const BG = "#000000";
const SEEDS = 16;
const orange: [number, number, number] = [255, 140, 20];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A toy effect frame: a deterministic flat ring (the "rune" sprite, outer radius `ring` px) plus 12 random sparks
 * (radius 4) spread around the centre. `stream` stands for the engine's random generator: the two engines draw
 * different numbers for the same seed, as Shuriken and three.quarks do.
 */
function effectFrame(seed: number, stream: number, ring = 40): PNG {
  const rnd = mulberry32(seed * 7919 + stream * 104729);
  const sparks = Array.from({ length: 12 }, () => {
    const a = rnd() * Math.PI * 2, r = rnd() * 50;
    return [64 + Math.cos(a) * r, 64 + Math.sin(a) * r] as const;
  });
  const p = new PNG({ width: W, height: W });
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - 64, y - 64);
      const on = (d <= ring && d >= ring * 0.6) || sparks.some(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2 <= 16);
      const i = (y * W + x) * 4;
      const c = on ? orange : [0, 0, 0];
      p.data[i] = c[0]!; p.data[i + 1] = c[1]!; p.data[i + 2] = c[2]!; p.data[i + 3] = 255;
    }
  return p;
}

const engine = (stream: number, ring?: number) => Array.from({ length: SEEDS }, (_, s) => effectFrame(s + 1, stream, ring));
const t = seededThresholds();

describe("seeded verdict (random emitters)", () => {
  it("thresholds come from thresholds.json and are labelled guesses", () => {
    expect(t.iouMargin).toBeGreaterThan(0);
    expect(t.areaMargin).toBeGreaterThan(0);
    expect(t.centroidMarginPx).toBeGreaterThan(0);
    expect(t.judgeCoverage).toBeGreaterThan(0);
  });

  it("same effect, different random streams: the one-seed verdict fails, the seeded verdict passes", () => {
    // the one-seed (pixel) verdict is unfair to random sparks only when they dominate: sparks alone, no ring
    const sparksOnly = (stream: number, seed: number) => effectFrame(seed, stream, 0);
    expect(judge(compareFrames(sparksOnly(1, 1), sparksOnly(2, 1), BG)).length).toBeGreaterThan(0);
    const m = compareSeedFrames(
      Array.from({ length: SEEDS }, (_, s) => sparksOnly(1, s + 1)),
      Array.from({ length: SEEDS }, (_, s) => sparksOnly(2, s + 1)),
      BG,
    );
    expect(judgeSeeded(m, t)).toEqual([]);
    expect(judgeSeeded(compareSeedFrames(engine(1), engine(2), BG), t)).toEqual([]);
  });

  it("negative control: the pre-#176 Unity horizontal sprite at 0.71 of its size FAILS the seeded verdict", () => {
    const why = judgeSeeded(compareSeedFrames(engine(1), engine(2, 40 / Math.SQRT2), BG), t);
    expect(why.some((w) => w.startsWith("areaRatio"))).toBe(true);
    expect(why.some((w) => w.startsWith("meanIou"))).toBe(true);
  });

  it("negative control: an offset or a colour bug that every seed shares FAILS", () => {
    const shifted = engine(2).map((f) => {
      const p = new PNG({ width: W, height: W });
      for (let y = 0; y < W; y++)
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4, j = (y * W + Math.max(0, x - 24)) * 4;
          for (let k = 0; k < 4; k++) p.data[i + k] = f.data[j + k]!;
        }
      return p;
    });
    expect(judgeSeeded(compareSeedFrames(engine(1), shifted, BG), t).some((w) => w.startsWith("centroidPx"))).toBe(true);
    const blue = engine(2).map((f) => {
      const p = new PNG({ width: W, height: W });
      for (let i = 0; i < W * W; i++) {
        p.data[i * 4] = f.data[i * 4 + 2]!; p.data[i * 4 + 1] = f.data[i * 4 + 1]!; p.data[i * 4 + 2] = f.data[i * 4]!; p.data[i * 4 + 3] = 255;
      }
      return p;
    });
    expect(judgeSeeded(compareSeedFrames(engine(1), blue, BG), t).some((w) => w.startsWith("colorDelta"))).toBe(true);
  });

  it("a speck either side of the coverage floor (0.19% vs 0.20%) is not 'drew nothing'; a clear drawing is", () => {
    const fr = (web: number, unity: number) => ({
      cross: { meanIou: 0, areaRatio: 0, centroidPx: NaN, colorDelta: NaN, coverage: [web, unity] as [number, number], emptyIn: "web" as const },
      mixed: { meanIou: 1, areaRatio: 1, centroidPx: 0, colorDelta: 0, coverage: [web, unity] as [number, number] },
    });
    expect(judgeSeeded(fr(0.0019, 0.002), t)).toEqual([]);
    expect(judgeSeeded(fr(0.0019, 0.01), t)[0]).toMatch(/^web drew nothing on average/);
  });

  it("one engine empty on average fails; both empty passes", () => {
    const empty = Array.from({ length: SEEDS }, () => new PNG({ width: W, height: W, fill: true }));
    for (const p of empty) for (let i = 3; i < p.data.length; i += 4) p.data[i] = 255;
    expect(judgeSeeded(compareSeedFrames(empty, empty, BG), t)).toEqual([]);
    expect(judgeSeeded(compareSeedFrames(engine(1), empty, BG), t)[0]).toMatch(/^unity drew nothing on average/);
  });
});

describe("seeded dirs and batch", () => {
  const writeSeeds = (dir: string, frames: PNG[], hit = 6) =>
    frames.forEach((f, s) => {
      const d = join(dir, `seed-${s + 1}`);
      mkdirSync(d, { recursive: true });
      writeFileSync(join(d, "frame_00.png"), PNG.sync.write(f));
      writeFileSync(join(d, "events.json"), JSON.stringify([{ kind: "hit", step: hit }]));
    });

  it("batch finds seeded variant dirs; passes a random-only difference, fails the 0.71 bug, a missing seed and an event", () => {
    const root = mkdtempSync(join(tmpdir(), "parity-seeded-"));
    try {
      writeSeeds(join(root, "web/x/y/toon/fire"), engine(1));
      writeSeeds(join(root, "unity/x/y/toon/fire"), engine(2));
      writeSeeds(join(root, "web/x/y/toon/ice"), engine(1));
      writeSeeds(join(root, "unity/x/y/toon/ice"), engine(2, 40 / Math.SQRT2));
      writeSeeds(join(root, "web/x/y/toon/holy"), engine(1));
      writeSeeds(join(root, "unity/x/y/toon/holy"), engine(2).slice(0, SEEDS - 1));
      writeSeeds(join(root, "web/x/y/toon/dark"), engine(1));
      writeSeeds(join(root, "unity/x/y/toon/dark"), engine(2), 7);
      const rows = batchCompare(join(root, "web"), join(root, "unity"));
      expect(rows.map((r) => [r.rel, r.pass])).toEqual([
        ["x/y/toon/dark", false],
        ["x/y/toon/fire", true],
        ["x/y/toon/holy", false],
        ["x/y/toon/ice", false],
      ]);
      expect(rows[0]!.failures[0]).toBe("seed-1: event hit@6 in web, not in unity");
      expect(rows[2]!.failures[0]).toMatch(/^seed sets differ/);
      expect(rows[3]!.failures.some((f) => f.startsWith("frame_00.png: areaRatio"))).toBe(true);
      const direct = compareSeedDirs(join(root, "web/x/y/toon/fire"), join(root, "unity/x/y/toon/fire"), BG);
      expect(direct.seeds).toBe(SEEDS);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
