// Tint fallback keeps the authored value structure: every element the effect does not define (neutral included) gets
// the same luminance bands as the authored variant, only hue and saturation move to the element's palette.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadPalettes, loadTaxonomy, rampFor, srgbToLinear, tintGradient, tintMaterials, tintsEmitterGradient, type Fxir, type Gradient } from '../src/index';

const root = fileURLToPath(new URL('../..', import.meta.url));
const palettes = loadPalettes(loadTaxonomy(join(root, 'taxonomy')));
const effects: Fxir[] = (readdirSync(join(root, 'effects'), { recursive: true }) as string[])
  .filter((f) => f.endsWith('.fx.json'))
  .sort()
  .map((f) => JSON.parse(readFileSync(join(root, 'effects', f), 'utf8')) as Fxir);

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => srgbToLinear(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Bands of a gradient: runs of one colour, in key order. */
const bands = (g: Gradient) => g.filter((k, i) => i === 0 || k.color.toLowerCase() !== g[i - 1]!.color.toLowerCase()).length;
/** Linear-luminance gap above which the order must survive (byte rounding moves a key by less). */
const EPS = 0.01;

/** Every gradient the tint fallback touches, authored and tinted, labelled emitter[:key] or material:node. */
function pairs(fx: Fxir, element: string): { name: string; authored: Gradient; tinted: Gradient }[] {
  const ramp = rampFor(palettes, element, fx.style);
  const out: { name: string; authored: Gradient; tinted: Gradient }[] = [];
  for (const e of fx.emitters)
    if (tintsEmitterGradient(fx.materials, e.render.material))
      out.push({ name: e.id, authored: e.colorOverLifetime, tinted: tintGradient(e.colorOverLifetime, ramp) });
  const tm = tintMaterials(fx.materials, ramp);
  for (const [m, s] of Object.entries(fx.materials ?? {}))
    s.nodes.forEach((n, i) => {
      const t = tm![m]!.nodes[i]!;
      if (n.node === 'ramp' && n.gradient !== 'element' && t.node === 'ramp' && t.gradient !== 'element')
        out.push({ name: `material ${m}:${i}`, authored: n.gradient, tinted: t.gradient });
    });
  return out;
}

const cells = effects.flatMap((fx) =>
  Object.keys(palettes)
    .filter((el) => !(el in fx.elements))
    .map((el) => ({ fx, el })),
);

describe('tint fallback keeps value bands', () => {
  it('runs over the effects and neutral', () => {
    expect(effects.length).toBeGreaterThanOrEqual(7);
    expect(cells.some((c) => c.el === 'neutral')).toBe(true);
  });

  for (const { fx, el } of cells) {
    it(`${fx.id} ${fx.style} → ${el}: luminance order of all keys (core > glow > smoke) holds`, () => {
      const keys = pairs(fx, el).flatMap((p) =>
        p.authored.map((k, i) => ({ who: `${p.name}[${i}]`, a: lum(k.color), b: lum(p.tinted[i]!.color) })),
      );
      const bad: string[] = [];
      for (const x of keys)
        for (const y of keys)
          if (x.a - y.a > EPS && !(x.b > y.b)) bad.push(`${x.who} > ${y.who} authored, not tinted`);
      expect(bad.slice(0, 5)).toEqual([]);
    });

    it(`${fx.id} ${fx.style} → ${el}: luminance kept within byte rounding, band count kept`, () => {
      for (const p of pairs(fx, el)) {
        expect(bands(p.tinted), p.name).toBe(bands(p.authored));
        p.authored.forEach((k, i) => {
          expect(p.tinted[i]!.t).toBe(k.t);
          expect(p.tinted[i]!.a).toBe(k.a);
          expect(Math.abs(lum(p.tinted[i]!.color) - lum(k.color)), `${p.name}[${i}]`).toBeLessThan(EPS);
        });
      }
    });
  }

  it('neutral is low-saturation: tinted keys are near grey', () => {
    for (const fx of effects) {
      if ('neutral' in fx.elements) continue;
      for (const p of pairs(fx, 'neutral'))
        for (const k of p.tinted) {
          const c = [1, 3, 5].map((i) => parseInt(k.color.slice(i, i + 2), 16));
          expect(Math.max(...c) - Math.min(...c), `${fx.id} ${p.name} ${k.color}`).toBeLessThanOrEqual(16);
        }
    }
  });
});
