// PNG helpers shared by the checks (frames of one render dir, background masks).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { frameFiles } from '../../../parity/src/compare';

export const readPng = (path: string): PNG => PNG.sync.read(readFileSync(path));

export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** frame_NN.png names in a dir, by number; empty when the dir does not exist. */
export function framesIn(dir: string): string[] {
  return existsSync(dir) ? frameFiles(dir) : [];
}

/** True where a pixel differs from the background by more than `delta` in any channel. */
export function nonBg(p: PNG, bg: string, delta: number): Uint8Array {
  const [r, g, b] = hexRgb(bg);
  const out = new Uint8Array(p.width * p.height);
  for (let i = 0; i < out.length; i++) {
    const d = Math.max(Math.abs(p.data[i * 4]! - r), Math.abs(p.data[i * 4 + 1]! - g), Math.abs(p.data[i * 4 + 2]! - b));
    out[i] = d > delta ? 1 : 0;
  }
  return out;
}

export const coverage = (m: Uint8Array): number => m.reduce((a, v) => a + v, 0) / m.length;

export const frameAt = (dir: string, name: string): PNG => readPng(join(dir, name));
