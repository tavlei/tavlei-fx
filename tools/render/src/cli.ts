import { resolve } from 'node:path';
import { renderFrames } from './render';
import { writeOutputs } from './output';

function usage(): never {
  console.error('usage: npm run render -- <effect.fx.json> [--element fire] [--seed 1] --out <dir>');
  process.exit(2);
}

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const fxPath = args[0];
const out = opt('out');
if (!fxPath || fxPath.startsWith('--') || !out) usage();
const seed = Number(opt('seed') ?? 1);
if (!Number.isInteger(seed)) usage();
const base = process.env.INIT_CWD ?? process.cwd(); // npm runs workspace scripts from the workspace dir

try {
  const frames = await renderFrames({ fxPath: resolve(base, fxPath), element: opt('element'), seed });
  const dir = resolve(base, out);
  writeOutputs(dir, frames);
  console.log(`rendered ${frames.length} frames -> ${dir}`);
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
