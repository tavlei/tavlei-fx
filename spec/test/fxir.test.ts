import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { FxirSchema, validateFxir } from '../src/index';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const load = (): any => JSON.parse(readFileSync(here('./fixtures/orb-min.json'), 'utf8'));

function errorsOf(json: unknown): string[] {
  const r = validateFxir(json);
  if (r.ok) throw new Error('expected validation to fail');
  return r.errors;
}

describe('FXIR v1 (orb fixture)', () => {
  it('validates the minimal orb fixture', () => {
    const r = validateFxir(load());
    expect(r.ok).toBe(true);
  });

  it('rejects overlapping phases', () => {
    const j = load();
    j.phases = [
      { name: 'travel', start: 0, end: 1 },
      { name: 'impact', start: 0.5, end: 1.5 },
    ];
    expect(errorsOf(j).join('\n')).toMatch(/^phases/m);
  });

  it('rejects gradient keys out of order', () => {
    const j = load();
    j.emitters[0].colorOverLifetime = [
      { t: 0.8, color: '#ffffff', a: 1 },
      { t: 0.2, color: '#ffffff', a: 0 },
    ];
    expect(errorsOf(j).some((e) => e.startsWith('emitters[0].colorOverLifetime'))).toBe(true);
  });

  it('9 gradient keys: the error names the engine limit and suggests a texture ramp', () => {
    const j = load();
    j.emitters[0].colorOverLifetime = Array.from({ length: 9 }, (_, i) => ({ t: i / 8, color: '#ffffff', a: 1 }));
    const msg = errorsOf(j).find((e) => e.startsWith('emitters[0].colorOverLifetime'));
    expect(msg).toContain('at most 8');
    expect(msg).toContain('Unity');
    expect(msg).toMatch(/8 colou?r keys and 8 alpha keys/);
    expect(msg).toContain('texture ramp');
    expect(msg).toContain('hard band');
  });

  it('8 gradient keys are still accepted', () => {
    const j = load();
    j.emitters[0].colorOverLifetime = Array.from({ length: 8 }, (_, i) => ({ t: i / 7, color: '#ffffff', a: 1 }));
    expect(validateFxir(j).ok).toBe(true);
  });

  it('rejects Range with min > max', () => {
    const j = load();
    j.emitters[0].lifetime = [0.9, 0.1];
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('emitters[0].lifetime'))).toBe(true);
  });

  it('rejects elements override for unknown emitter id', () => {
    const j = load();
    j.elements.ice.gradients.nope = j.elements.ice.gradients.core;
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('elements.ice.gradients.nope'))).toBe(true);
    expect(errs.join('\n')).toContain('core');
  });

  it('rejects defaultElement missing from elements', () => {
    const j = load();
    j.defaultElement = 'fyre';
    const errs = errorsOf(j);
    expect(errs.some((e) => e.startsWith('defaultElement'))).toBe(true);
    expect(errs.join('\n')).toMatch(/fire/);
  });

  it('error names path and allowed values for bad blend', () => {
    const j = load();
    j.emitters[0].render.blend = 'add';
    expect(errorsOf(j)).toContain('emitters[0].render.blend: expected "additive" | "alpha" | "premultiplied" | "opaque", got "add"');
  });

  it('exported JSON schema equals z.toJSONSchema(FxirSchema)', () => {
    const onDisk = JSON.parse(readFileSync(here('../fxir.schema.json'), 'utf8'));
    expect(onDisk).toEqual(JSON.parse(JSON.stringify(z.toJSONSchema(FxirSchema))));
  });
});
