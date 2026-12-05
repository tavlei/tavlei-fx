// `factory clip-judge <clip.mp4|dir> ...`: judge generated VFX clips with Jev, write `<clip>.jev.json` next to each.
import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { judgeClip, promptFor, sidecarPath, writeSidecar, type ClipSet } from '../clip-judge';
import { loadJevCfg } from '../critic-jev';

function clipsIn(p: string): string[] {
  if (statSync(p).isFile()) return [p];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? clipsIn(join(p, e.name)) : /\.(mp4|webm|mov)$/i.test(e.name) ? [join(p, e.name)] : []));
}

export async function run(args: string[]): Promise<number> {
  const force = args.includes('--force');
  const qi = args.indexOf('--questions');
  const questions = (qi >= 0 ? args[qi + 1] : undefined) as ClipSet | undefined;
  if (questions && questions !== 'clip-v1' && questions !== 'clip-v2') {
    process.stderr.write('--questions must be clip-v1 or clip-v2\n');
    return 1;
  }
  const targets = args.filter((a, i) => !a.startsWith('--') && !(qi >= 0 && i === qi + 1));
  if (!targets.length) {
    process.stderr.write('usage: npm run factory -- clip-judge <clip|dir> [...] [--force] [--questions clip-v1|clip-v2]\n');
    return 1;
  }
  const cfg = loadJevCfg();
  try {
    for (const t of targets) {
      for (const clip of clipsIn(resolve(process.env.INIT_CWD ?? process.cwd(), t))) {
        if (!force && statSync(clip).isFile() && (() => { try { statSync(sidecarPath(clip)); return true; } catch { return false; } })()) continue;
        const j = await judgeClip(clip, cfg, { prompt: promptFor(clip), questions });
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
