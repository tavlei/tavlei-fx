// Edge width of a round shape in a rendered frame: the 10–90 % luminance ramp (px) along rays from the shape's centre.
// Measures how soft a mask edge reads on screen (toon wants hard edges: docs/style/toon.md).
import type { PNG } from 'pngjs';

const px = (p: PNG, x: number, y: number): number => {
  const xi = Math.min(p.width - 1, Math.max(0, x));
  const yi = Math.min(p.height - 1, Math.max(0, y));
  const i = (yi * p.width + xi) * 4;
  return 0.2126 * p.data[i]! + 0.7152 * p.data[i + 1]! + 0.0722 * p.data[i + 2]!;
};
/** Luminance at a point, bilinear between pixel centres (pixel (i, j) centre at i + 0.5, j + 0.5). */
const lum = (p: PNG, x: number, y: number): number => {
  const fx = x - 0.5;
  const fy = y - 0.5;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const top = px(p, x0, y0) * (1 - tx) + px(p, x0 + 1, y0) * tx;
  const bottom = px(p, x0, y0 + 1) * (1 - tx) + px(p, x0 + 1, y0 + 1) * tx;
  return top * (1 - ty) + bottom * ty;
};

export type EdgeWidth = { mean: number; max: number; rays: number };

/**
 * 10–90 % ramp width (px) of the outer edge of a bright round shape on a dark background, centred at (cx, cy) with
 * outer radius about `radius` px. Along each ray (angles in degrees) the profile is sampled every 1/8 px from
 * `radius - band` to `radius + band`; inside level = the profile's maximum, outside = its minimum. The width is the
 * distance from the last sample above 90 % to the first below 10 % going out, so blur and stair steps both widen it.
 */
export function edgeWidth(p: PNG, cx: number, cy: number, radius: number, angles: number[], band = 24): EdgeWidth {
  const widths: number[] = [];
  for (const deg of angles) {
    const a = (deg * Math.PI) / 180;
    const prof: number[] = [];
    for (let r = radius - band; r <= radius + band; r += 0.125) prof.push(lum(p, cx + Math.cos(a) * r, cy - Math.sin(a) * r));
    const hi = Math.max(...prof);
    const lo = Math.min(...prof);
    if (hi - lo < 20) continue; // no edge on this ray
    const t90 = lo + 0.9 * (hi - lo);
    const t10 = lo + 0.1 * (hi - lo);
    // outermost sample still above 90 %, then the first sample below 10 % past it
    let i90 = -1;
    for (let i = prof.length - 1; i >= 0; i--) if (prof[i]! >= t90) { i90 = i; break; }
    let i10 = prof.length - 1;
    for (let i = i90; i < prof.length; i++) if (prof[i]! <= t10) { i10 = i; break; }
    widths.push((i10 - i90) * 0.125);
  }
  return {
    mean: widths.reduce((s, w) => s + w, 0) / Math.max(1, widths.length),
    max: Math.max(0, ...widths),
    rays: widths.length,
  };
}
