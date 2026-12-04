import type { ProceduralTexture } from '../fxir';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Integer hash to [0, 1) in 32-bit unsigned maths. The shader nodes (compiler) use the same function. */
export function ihash(x: number, y: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

const NOISE_PERIOD = 8;
const smooth = (f: number) => f * f * (3 - 2 * f);

/** Tileable value noise, period 8 cells over u, v in [0, 1]: `valueNoise(0, v) === valueNoise(1, v)`. */
export function valueNoise(u: number, v: number): number {
  const x = u * NOISE_PERIOD;
  const y = v * NOISE_PERIOD;
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = smooth(x - i);
  const fy = smooth(y - j);
  const h = (a: number, b: number) => ihash(((a % NOISE_PERIOD) + NOISE_PERIOD) % NOISE_PERIOD, ((b % NOISE_PERIOD) + NOISE_PERIOD) % NOISE_PERIOD, 0);
  const top = h(i, j) + (h(i + 1, j) - h(i, j)) * fx;
  const bottom = h(i, j + 1) + (h(i + 1, j + 1) - h(i, j + 1)) * fx;
  return top + (bottom - top) * fy;
}

/** Lobes of `puff` as [cx, cy, r] in the -1..1 square (y down): a flat cloud silhouette. */
export const PUFF_LOBES: readonly (readonly [number, number, number])[] = [
  [0, 0, 0.45], [0.5, 0, 0.36], [0.25, 0.433, 0.32], [-0.25, 0.433, 0.38], [-0.5, 0, 0.34], [-0.25, -0.433, 0.37],
  [0.25, -0.433, 0.33],
];

/** Rays of `flash` as [cos, sin, length]: three lines through the centre (0°, 60°, 120°), six rays, the horizontal pair
 * longest. Each ray is a thin diamond |u| / length + |v| / FLASH_RAY_WIDTH <= 1 along its axis. */
export const FLASH_RAYS: readonly (readonly [number, number, number])[] = [
  [1, 0, 0.95], [0.5, 0.8660254037844386, 0.75], [-0.5, 0.8660254037844386, 0.75],
];
const FLASH_RAY_WIDTH = 0.14;

/** The hard-edged mask names (anti-aliased by supersampling). */
export const HARD_MASKS = ['disc', 'ring_hard', 'star', 'puff', 'streak', 'crescent', 'flash'] as const;
type HardMask = (typeof HARD_MASKS)[number];
const isHard = (name: ProceduralTexture): name is HardMask => (HARD_MASKS as readonly string[]).includes(name);

/** Hard-edged masks: inside test at a point p of the -1..1 square. Only + - * abs and sqrt, so every engine matches. */
function insideHard(name: HardMask, px: number, py: number): boolean {
  const d2 = px * px + py * py;
  if (name === 'disc') return d2 <= 0.81; // radius 0.9
  if (name === 'ring_hard') return d2 <= 0.81 && d2 >= 0.5184; // radii 0.72..0.9
  if (name === 'star') {
    // four points: 0.7 astroid (sqrt|x| + sqrt|y|) + 0.3 diamond (|x| + |y|); tips at ~0.92
    const ax = Math.abs(px);
    const ay = Math.abs(py);
    return 0.7 * (Math.sqrt(ax) + Math.sqrt(ay)) + 0.3 * (ax + ay) <= 0.95;
  }
  if (name === 'streak') {
    // a blade streak along +x: round head (centre 0.6, radius 0.25), body tapering linearly to a point at x = -0.95
    const hx = px - 0.6;
    if (hx * hx + py * py <= 0.0625) return true;
    return px >= -0.95 && px <= 0.6 && Math.abs(py) <= (0.25 * (px + 0.95)) / 1.55;
  }
  if (name === 'crescent') {
    // a slash: disc radius 0.9 minus a disc radius 0.7 centred 0.3 lower; thick on top, tips at (±0.586, 0.683)
    const iy = py - 0.3;
    return d2 <= 0.81 && px * px + iy * iy > 0.49;
  }
  if (name === 'flash') {
    if (d2 <= 0.0484) return true; // core, radius 0.22
    return FLASH_RAYS.some(([cs, sn, len]) =>
      Math.abs(px * cs + py * sn) / len + Math.abs(py * cs - px * sn) / FLASH_RAY_WIDTH <= 1);
  }
  return PUFF_LOBES.some(([cx, cy, r]) => (px - cx) * (px - cx) + (py - cy) * (py - cy) <= r * r);
}

/** Supersamples per axis for the hard masks: a 1 px anti-aliased edge (alpha = covered samples / 16). */
const SS = 4;

/** Alpha bytes, row-major, y down. */
export function proceduralTexture(name: ProceduralTexture, size: number): Uint8Array {
  const out = new Uint8Array(size * size);
  const c = size / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let a: number;
      if (isHard(name)) {
        let n = 0;
        for (let j = 0; j < SS; j++)
          for (let i = 0; i < SS; i++) if (insideHard(name, (x + (i + 0.5) / SS - c) / c, (y + (j + 0.5) / SS - c) / c)) n++;
        a = n / (SS * SS);
      } else if (name === 'noise') a = valueNoise(x / size, y / size);
      else if (name === 'spark') a = clamp01(1 - Math.abs((x + 0.5 - c) / c)) * clamp01(1 - 4 * Math.abs((y + 0.5 - c) / c)) ** 2;
      else {
        const r = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c;
        a = name === 'soft_circle' ? clamp01(1 - r) ** 2 : clamp01(1 - Math.abs(r - 0.8) / 0.2) ** 2;
      }
      out[y * size + x] = Math.round(a * 255);
    }
  return out;
}
