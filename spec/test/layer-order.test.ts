import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { drawSequence, validateFxir } from '../src/index';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const fixture = (name: string): any => JSON.parse(readFileSync(here(`./fixtures/${name}.json`), 'utf8'));
type Layer = { id: string; texture: string; blend: string; mode?: string; order?: number };
const vector: { cases: { name: string; emitters: Layer[]; sequence: string[] }[] } = JSON.parse(
  readFileSync(here('../test-vectors/layer-order.json'), 'utf8'),
);

describe('layer order (render.order)', () => {
  it('accepts an integer -10..10 and rejects the rest', () => {
    for (const o of [-10, -1, 0, 1, 10]) {
      const j = fixture('loop-min');
      j.emitters[0].render.order = o;
      const r = validateFxir(j);
      expect(r.ok ? [] : r.errors, String(o)).toEqual([]);
    }
    for (const o of [-11, 11, 0.5, '1']) {
      const j = fixture('loop-min');
      j.emitters[0].render.order = o;
      const r = validateFxir(j);
      expect(r.ok ? [] : r.errors.filter((e) => e.startsWith('emitters[0].render.order')), String(o)).not.toEqual([]);
    }
  });

  for (const c of vector.cases)
    it(`drawSequence: ${c.name}`, () => {
      const emitters = c.emitters.map((e) => ({ id: e.id, render: { order: e.order, texture: e.texture, blend: e.blend, mode: e.mode } }));
      expect(drawSequence(emitters)).toEqual(c.sequence);
    });
});
