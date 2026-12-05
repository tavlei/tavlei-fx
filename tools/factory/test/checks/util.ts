import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { hexRgb } from '../../src/checks/png';

export const DARK = '#101014';
export const LIGHT = '#e8e8ec';
export const N = 64;

/** A 64x64 PNG on `bg` with an optional filled square [x0,y0,x1,y1) in `fg`. */
export function png(bg: string, box?: [number, number, number, number], fg = '#ffcc33'): Buffer {
  const p = new PNG({ width: N, height: N });
  const [br, bgc, bb] = hexRgb(bg), [fr, fgc, fb] = hexRgb(fg);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const inside = box && x >= box[0] && x < box[2] && y >= box[1] && y < box[3];
      const i = (y * N + x) * 4;
      p.data[i] = inside ? fr : br; p.data[i + 1] = inside ? fgc : bgc; p.data[i + 2] = inside ? fb : bb; p.data[i + 3] = 255;
    }
  return PNG.sync.write(p);
}

export function writeFrames(dir: string, frames: Buffer[]): void {
  mkdirSync(dir, { recursive: true });
  frames.forEach((f, i) => writeFileSync(join(dir, `frame_${String(i).padStart(2, '0')}.png`), f));
}

export const centered = (bg: string, size = 20, fg?: string): Buffer => {
  const a = (N - size) / 2;
  return png(bg, [a, a, a + size, a + size], fg);
};
