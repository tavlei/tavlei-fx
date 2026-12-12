import type { Emitter } from './fxir';

// Unit vectors at (i + 1/2) * pi/4, starting at +22.5 degrees. Keep the authored
// directions as data: the last bit of sin/cos can vary between JS engines.
export const OCTANT_CENTERS = [
  [0.9238795325112867, 0.3826834323650898],
  [0.38268343236508984, 0.9238795325112867],
  [-0.3826834323650897, 0.9238795325112867],
  [-0.9238795325112867, 0.3826834323650899],
  [-0.9238795325112868, -0.3826834323650896],
  [-0.38268343236509034, -0.9238795325112865],
  [0.38268343236509, -0.9238795325112866],
  [0.9238795325112865, -0.3826834323650904],
] as const;

/** A flat fan in the XZ plane. Offset is measured in steps between adjacent rays. */
export function fan(e: Emitter, n: number, speed: number, offset = 0): Emitter[] {
  const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
  return Array.from({ length: n }, (_, i): Emitter => {
    const a = ((i + offset) / n) * Math.PI * 2;
    const [x, z] = n === OCTANT_CENTERS.length && offset === 0.5
      ? OCTANT_CENTERS[i]!
      : [Math.cos(a), Math.sin(a)];
    return { ...e, id: `${e.id}_${i}`, velocity: [vx + x * speed, vy, vz + z * speed] };
  });
}
