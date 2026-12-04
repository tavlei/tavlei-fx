// FXIR ranges, curves and gradients as quarks values and plain evaluators shared by the modules.
import * as THREE from 'three';
import { ConstantValue, IntervalValue, type ValueGenerator } from 'three.quarks';
import type { Curve, Gradient, Range } from '@tavlei-fx/spec';

export function toValue(r: Range, scale = 1): ValueGenerator {
  return typeof r === 'number' ? new ConstantValue(r * scale) : new IntervalValue(r[0] * scale, r[1] * scale);
}

/** Linear curve, holding the first value before key 0 and the last after the last key. */
export function evalCurve(c: Curve, x: number): number {
  if (c.length === 0) return 0;
  if (x <= c[0]![0]) return c[0]![1];
  for (let i = 0; i < c.length - 1; i++) {
    const [t0, v0] = c[i]!;
    const [t1, v1] = c[i + 1]!;
    if (x <= t1) return t1 - t0 < 1e-12 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
}

/** Linear RGB + alpha of an sRGB gradient at `x` (colours interpolated in linear light, like ColorOverLife). */
export function evalGradient(g: Gradient, x: number): [number, number, number, number] {
  if (g.length === 0) return [1, 1, 1, 1];
  const lin = (hex: string) => {
    const c = new THREE.Color(hex);
    return [c.r, c.g, c.b];
  };
  let i = 0;
  while (i < g.length - 1 && x > g[i + 1]!.t) i++;
  const a = g[i]!;
  const b = g[Math.min(i + 1, g.length - 1)]!;
  const f = b.t - a.t < 1e-12 ? (x >= b.t ? 1 : 0) : Math.min(1, Math.max(0, (x - a.t) / (b.t - a.t)));
  const ca = lin(a.color);
  const cb = lin(b.color);
  return [0, 1, 2].map((k) => ca[k]! + (cb[k]! - ca[k]!) * f).concat(a.a + (b.a - a.a) * f) as [number, number, number, number];
}
