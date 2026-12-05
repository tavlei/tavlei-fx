import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeGif } from './gif';
import { makeSheet } from './sheet';
import type { RunOutput } from './render';

/** Writes frame_NN.png, sheet.png and anim.gif into dir (created if missing). */
export function writeOutputs(dir: string, frames: Buffer[]): void {
  mkdirSync(dir, { recursive: true });
  frames.forEach((f, i) => writeFileSync(join(dir, `frame_${String(i).padStart(2, '0')}.png`), f));
  writeFileSync(join(dir, 'sheet.png'), makeSheet(frames));
  writeFileSync(join(dir, 'anim.gif'), makeGif(frames, 100));
}

/** Checks passes: light/frame_NN.png + light/sheet.png (the same frames on the light background), seam/a.png, seam/b.png. */
export function writeChecks(dir: string, light: Buffer[], seam?: Buffer[]): void {
  const l = join(dir, 'light');
  mkdirSync(l, { recursive: true });
  light.forEach((f, i) => writeFileSync(join(l, `frame_${String(i).padStart(2, '0')}.png`), f));
  writeFileSync(join(l, 'sheet.png'), makeSheet(light));
  if (seam) {
    mkdirSync(join(dir, 'seam'), { recursive: true });
    writeFileSync(join(dir, 'seam', 'a.png'), seam[0]!);
    writeFileSync(join(dir, 'seam', 'b.png'), seam[1]!);
  }
}

/** The stage 0 files plus events.json, counts.json (T4 format) and metrics.json. */
export function writeRun(dir: string, run: RunOutput): void {
  writeOutputs(dir, run.frames);
  writeFileSync(join(dir, 'events.json'), JSON.stringify(run.events));
  writeFileSync(join(dir, 'counts.json'), JSON.stringify(run.counts));
  writeFileSync(join(dir, 'metrics.json'), JSON.stringify(run.metrics) + '\n');
}
