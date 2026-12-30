// Renders the shipped orb/coin and the three light-background drafts on the dark and light rig backgrounds (WebGL,
// headless Chromium, silent), the same passes as `render:all --checks`. Writes per variant: dark/ and light/ frames,
// sheet.png, light.png, anim.gif, light.gif, metrics.json, plus summary.json.
// Run from the repo root: npx tsx drafts/lightbg/render.mts <outDir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildEffects } from '../../spec/src/build';
import { createRunner, loadRig } from '../../tools/render/src/render';
import { makeSheet } from '../../tools/render/src/sheet';
import { makeGif } from '../../tools/render/src/gif';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const out = resolve(process.argv[2] ?? join(repo, 'out/lightbg'));
const built = join(out, 'built');

const b = buildEffects(here, built, { assetRoot: here });
if (b.errors.length) {
  console.error(b.errors.join('\n'));
  process.exit(1);
}

const EFFECTS = [
  { key: 'orb', shipped: 'effects/projectile/orb/toon.fx.json', element: 'fire' },
  { key: 'coin', shipped: 'effects/pickup/coin/toon.fx.json', element: 'neutral' },
];
const OPTIONS = ['a-body', 'b-ink', 'c-alpha'];

const rig = loadRig();
const runner = await createRunner();
const summary: Record<string, unknown> = {};
try {
  for (const fx of EFFECTS) {
    const variants: [string, string, string | undefined][] = [
      ['orig', join(repo, fx.shipped), undefined],
      ...OPTIONS.map((o): [string, string, string] => [o, join(built, o, `${fx.key}.fx.json`), here]),
    ];
    for (const [name, fxPath, assetRoot] of variants) {
      const base = { fxPath, element: fx.element, seed: 1, renderer: 'webgl' as const, assetRoot };
      const dark = await runner.run(base);
      const light = await runner.run({ ...base, background: rig.lightBackground });
      const dir = join(out, `${fx.key}_${name}`);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'sheet.png'), makeSheet(dark.frames));
      writeFileSync(join(dir, 'light.png'), makeSheet(light.frames));
      writeFileSync(join(dir, 'anim.gif'), makeGif(dark.frames, 100));
      writeFileSync(join(dir, 'light.gif'), makeGif(light.frames, 100));
      writeFileSync(join(dir, 'metrics.json'), JSON.stringify(dark.metrics) + '\n');
      summary[`${fx.key}_${name}`] = dark.metrics;
      console.log(`${fx.key}_${name}: ${JSON.stringify(dark.metrics)}`);
    }
  }
} finally {
  await runner.close();
}
writeFileSync(join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
