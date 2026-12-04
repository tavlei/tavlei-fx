import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';

const COLS = 4;
const ROWS = 3;
const GUTTER = 1;

/** 4x3 grid of equal frames with 1 px #000000 gutters. */
export function makeSheet(frames: Buffer[]): Buffer {
  const pngs = frames.map((b) => PNG.sync.read(b));
  if (pngs.length !== COLS * ROWS) throw new Error(`sheet needs ${COLS * ROWS} frames, got ${pngs.length}`);
  const { width: w, height: h } = pngs[0]!;
  const sheet = new PNG({ width: COLS * w + (COLS - 1) * GUTTER, height: ROWS * h + (ROWS - 1) * GUTTER });
  sheet.data.fill(0);
  for (let i = 3; i < sheet.data.length; i += 4) sheet.data[i] = 255; // opaque black
  pngs.forEach((p, i) => {
    const ox = (i % COLS) * (w + GUTTER);
    const oy = Math.floor(i / COLS) * (h + GUTTER);
    PNG.bitblt(p, sheet, 0, 0, w, h, ox, oy);
  });
  return PNG.sync.write(sheet);
}

export function frameFiles(dir: string): string[] {
  return Array.from({ length: COLS * ROWS }, (_, i) => join(dir, `frame_${String(i).padStart(2, '0')}.png`));
}

/** Builds <dir>/sheet.png from <dir>/frame_00..11.png (engine-agnostic: Unity renders use it too). */
export function sheetFromDir(dir: string): string {
  const out = join(dir, 'sheet.png');
  writeFileSync(out, makeSheet(frameFiles(dir).map((f) => readFileSync(f))));
  return out;
}
