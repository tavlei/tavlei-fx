// `factory clip-judge <clip.mp4|dir> ...`: judge generated VFX clips with Jev, write `<clip>.jev.json` next to each.
import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { judgeClip, promptFor, sidecarPath, writeSidecar } from '../clip-judge';
import { loadJevCfg } from '../critic-jev';

function clipsIn(p: string): string[] {
  if (statSync(p).isFile()) return [p];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? clipsIn(join(p, e.name)) : /\.(mp4|webm|mov)$/i.test(e.name) ? [join(p, e.name)] : []));
}

export async function run(args: string[]): Promise<number> {
  const force = args.includes('--force');
  const targets = args.filter((a) => !a.startsWith('--'));
  if (!targets.length) {
    process.stderr.write('usage: npm run factory -- clip-judge <clip|dir> [...] [--force]\n');
    return 1;
  }
  const cfg = loadJevCfg();
  try {
    for (const t of targets) {
      for (const clip of clipsIn(resolve(process.env.INIT_CWD ?? process.cwd(), t))) {
        if (!force && statSync(clip).isFile() && (() => { try { statSync(sidecarPath(clip)); return true; } catch { return false; } })()) continue;
        const j = await judgeClip(clip, cfg, { prompt: promptFor(clip) });
        writeSidecar(clip, j);
        process.stdout.write(`${clip}: ${j.error ? `error: ${j.error}` : `${j.verdict}, mean ${j.mean} of 10, ${j.latencyMs} ms, cost ${j.usage.costUsd}`}\n`);
      }
    }
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
