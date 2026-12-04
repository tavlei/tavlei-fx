import { describe, expect, it } from "vitest";
import { PNG } from "pngjs";
import { compareFrames, judge } from "../src/compare";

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
