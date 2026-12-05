import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadPalettes, loadTaxonomy, rampFor, tintGradient, tintMaterials, tintsEmitterGradient } from '../src/index';

const tax = loadTaxonomy(fileURLToPath(new URL('../../taxonomy', import.meta.url)));
const vec = JSON.parse(readFileSync(new URL('../test-vectors/tint.json', import.meta.url), 'utf8'));

describe('palettes', () => {
  it('loadPalettes reads all 20 elements, fire has rampRealistic', () => {
    const p = loadPalettes(tax);
    expect(Object.keys(p)).toHaveLength(20);
    expect(p.fire!.ramp).toHaveLength(5);
    expect(p.fire!.rampRealistic).toHaveLength(5);
  });
  it('rampFor uses the realistic ramp only for style realistic', () => {
    const p = loadPalettes(tax);
    expect(rampFor(p, 'fire', 'realistic')).toEqual(p.fire!.rampRealistic);
    expect(rampFor(p, 'fire', 'toon')).toEqual(p.fire!.ramp);
    expect(rampFor(p, 'ice', 'realistic')).toEqual(p.ice!.rampRealistic ?? p.ice!.ramp);
  });
  for (const c of vec.cases)
    it(`tint vector: ${c.name}`, () => expect(tintGradient(c.gradient, c.ramp ?? vec.ramp)).toEqual(c.expect));
  it('tint keeps value: a key as bright as a ramp stop gets that stop, black stays black', () => {
    const out = tintGradient(vec.ramp.map((color: string, i: number) => ({ t: i / 4, color: ['#000000', '#555555', '#888888', '#bbbbbb', '#eeeeee'][i]!, a: 1 })), vec.ramp);
    expect(out[0]!.color).toBe('#000000');
    const same = tintGradient(vec.ramp.map((color: string, i: number) => ({ t: i / 4, color, a: 1 })), vec.ramp);
    expect(same.map((k) => k.color)).toEqual(vec.ramp);
  });
  it('tint vector: material stacks (ramp nodes tinted, "element" ramps and other nodes unchanged)', () => {
    const before = structuredClone(vec.stack.materials);
    expect(tintMaterials(vec.stack.materials, vec.ramp)).toEqual(vec.stack.expect);
    expect(vec.stack.materials).toEqual(before); // input not mutated
    expect(tintMaterials(undefined, vec.ramp)).toBeUndefined();
  });
  for (const c of vec.selectors.cases)
    it(`tint vector: element ramp steps: ${c.name}`, () =>
      expect(tintsEmitterGradient(vec.selectors.materials, c.material ?? undefined)).toBe(c.tints));
});
