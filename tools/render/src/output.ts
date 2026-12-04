import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeGif } from './gif';
import { makeSheet } from './sheet';

/** Writes frame_NN.png, sheet.png and anim.gif into dir (created if missing). */
export function writeOutputs(dir: string, frames: Buffer[]): void {
  mkdirSync(dir, { recursive: true });
  frames.forEach((f, i) => writeFileSync(join(dir, `frame_${String(i).padStart(2, '0')}.png`), f));
  writeFileSync(join(dir, 'sheet.png'), makeSheet(frames));
  writeFileSync(join(dir, 'anim.gif'), makeGif(frames, 100));
}
