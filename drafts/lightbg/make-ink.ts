// Draft (option B, "ink"): hard toon masks with a dark ink band baked into RGB. White fill (tinted by the gradient
// colour, since the shader multiplies rgb by the texture), near-black rim (stays dark under any tint), alpha = shape.
// Same shapes as spec/src/semantics/textures.ts; the fill is the shape scaled by INNER, the rim is the rest.
// Run: npx tsx drafts/lightbg/make-ink.ts   (writes drafts/lightbg/textures/*.png + .provenance.json)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { PUFF_LOBES } from '../../spec/src/semantics/textures';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'textures');
const SIZE = 128;
const SS = 4;
/** Ink colour (sRGB byte) and fill share of the shape: guesses by Claude, picked by eye on the draft renders. */
const INK = 28;
const INNER: Record<string, number> = { ink_disc: 0.8, ink_star: 0.72, ink_puff: 0.84 };

type Inside = (x: number, y: number) => boolean;
const shapes: Record<string, Inside> = {
  ink_disc: (x, y) => x * x + y * y <= 0.81,
  ink_star: (x, y) => {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    return 0.7 * (Math.sqrt(ax) + Math.sqrt(ay)) + 0.3 * (ax + ay) <= 0.95;
  },
  ink_puff: (x, y) => PUFF_LOBES.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r),
};

mkdirSync(out, { recursive: true });
for (const [name, inside] of Object.entries(shapes)) {
  const k = INNER[name]!;
  const png = new PNG({ width: SIZE, height: SIZE });
  const c = SIZE / 2;
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      let shape = 0;
      let fill = 0;
      for (let j = 0; j < SS; j++)
        for (let i = 0; i < SS; i++) {
          const px = (x + (i + 0.5) / SS - c) / c;
          const py = (y + (j + 0.5) / SS - c) / c;
          if (inside(px, py)) shape++;
          if (inside(px / k, py / k)) fill++;
        }
      const a = shape / (SS * SS);
      const f = shape ? Math.min(1, fill / shape) : 0;
      const v = Math.round(INK + (255 - INK) * f);
      const o = (y * SIZE + x) * 4;
      png.data[o] = v;
      png.data[o + 1] = v;
      png.data[o + 2] = v;
      png.data[o + 3] = Math.round(a * 255);
    }
  writeFileSync(join(out, `${name}.png`), PNG.sync.write(png));
  writeFileSync(
    join(out, `${name}.png.provenance.json`),
    JSON.stringify(
      {
        asset: `${name}.png`,
        made_by: 'tavlei-fx',
        licence: 'CC0-1.0',
        tool: 'drafts/lightbg/make-ink.ts (pngjs)',
        generator: 'procedural (no AI model)',
        script: 'drafts/lightbg/make-ink.ts',
        args: [],
        seed: 0,
        created: '2026-12-06',
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`wrote ${name}.png`);
}
