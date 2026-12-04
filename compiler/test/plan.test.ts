import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPalettes, loadTaxonomy, rampFor, type MaterialStack } from '@tavlei-fx/spec';
import { describe, expect, it } from 'vitest';
import { bakeRamp, planMaterial, type Blend } from '../src/plan';

type PlanCase = {
  name: string;
  stack: MaterialStack;
  element: string;
  style: string;
  blend: Blend;
  plan: { shader: string; blend: Blend; keywords: string[]; floats: Record<string, number>;
          vectors: Record<string, number[]>; ramp: string | null };
};
const vec = JSON.parse(readFileSync(new URL('../test-vectors/plans.json', import.meta.url), 'utf8')) as {
  cases: PlanCase[];
};
const palettes = loadPalettes(loadTaxonomy(fileURLToPath(new URL('../../taxonomy', import.meta.url))));
const hex = (b: Uint8Array | null) => (b ? Buffer.from(b).toString('hex') : null);

describe('planMaterial', () => {
  it('plans.json has 6 stacks (one with ramp "element", one per refraction source)', () => {
    expect(vec.cases).toHaveLength(6);
    expect(vec.cases.some((c) => c.stack.nodes.some((n) => n.node === 'ramp' && n.gradient === 'element'))).toBe(true);
  });

  for (const c of vec.cases)
    it(`matches plans.json: ${c.name}`, () => {
      const p = planMaterial(c.stack, rampFor(palettes, c.element, c.style), c.blend);
      expect({ ...p, ramp: hex(p.ramp) }).toEqual(c.plan);
    });

  it('no stack → no keywords, no ramp', () => {
    expect(planMaterial(undefined, [], 'alpha')).toEqual({
      shader: 'Tavlei/FX/Particle', blend: 'alpha', keywords: [], floats: {}, vectors: {}, ramp: null,
    });
  });

  it('ramp "element" without an element ramp is a two-line error', () => {
    expect(() => planMaterial({ nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] }, [])).toThrow(
      /^ramp node uses the "element" gradient but no element ramp was given\nPass the ramp/,
    );
  });

  it('the fire ramp bakes its first and last stops at the strip ends', () => {
    const fire = rampFor(palettes, 'fire', 'toon');
    const r = planMaterial({ nodes: [{ node: 'ramp', input: 'luma', gradient: 'element' }] }, fire).ramp!;
    expect(r).toHaveLength(1024);
    expect('#' + hex(r.slice(0, 3))).toBe(fire[0]);
    expect('#' + hex(r.slice(1020, 1023))).toBe(fire[4]);
    expect(r[1023]).toBe(255);
  });

  it('bakeRamp clamps before the first key and after the last', () => {
    const r = bakeRamp([{ t: 0.5, color: '#ff0000', a: 0.5 }, { t: 0.75, color: '#0000ff', a: 1 }]);
    expect([...r.slice(0, 4)]).toEqual([255, 0, 0, 128]);
    expect([...r.slice(1020, 1024)]).toEqual([0, 0, 255, 255]);
  });
});
