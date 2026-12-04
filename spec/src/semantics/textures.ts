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

/** Alpha bytes, row-major, y down. */
export function proceduralTexture(name: ProceduralTexture, size: number): Uint8Array {
  const out = new Uint8Array(size * size);
  const c = size / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let a: number;
      if (name === 'noise') a = valueNoise(x / size, y / size);
      else if (name === 'spark') a = clamp01(1 - Math.abs((x + 0.5 - c) / c)) * clamp01(1 - 4 * Math.abs((y + 0.5 - c) / c)) ** 2;
      else {
        const r = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c;
        a = name === 'soft_circle' ? clamp01(1 - r) ** 2 : clamp01(1 - Math.abs(r - 0.8) / 0.2) ** 2;
      }
      out[y * size + x] = Math.round(a * 255);
    }
  return out;
}
