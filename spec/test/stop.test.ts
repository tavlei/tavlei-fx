import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { stopEmitters, stopFade, stopParticle, validateFxir, type Fxir } from '../src/index';

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const v = JSON.parse(readFileSync(root('spec/test-vectors/stop.json'), 'utf8'));
const base = JSON.parse(readFileSync(root(v.base), 'utf8'));

describe('stop vectors: particles', () => {
  v.particle.forEach((c: any) => {
    it(c.name, () => {
      const got = stopParticle(c.age, c.life, c.fade);
      expect(Math.abs(got.age - c.expect.age)).toBeLessThanOrEqual(v.tolerance);
      expect(Math.abs(got.life - c.expect.life)).toBeLessThanOrEqual(v.tolerance);
      // the rule: never longer than the fade, and the normalised age is kept unless the particle dies at once
      expect(got.life - got.age).toBeLessThanOrEqual(Math.max(c.fade, c.life - c.age) + v.tolerance);
    });
  });
});

describe('stop vectors: effects', () => {
  v.effect.forEach((c: any) => {
    it(c.name, () => {
      const raw = structuredClone(base);
      raw.phases = c.phases;
      raw.emitters = c.emitters.map((e: any) => {
        const em = { ...structuredClone(base.emitters[0]), ...e };
        if (e.sub) delete em.phase;
        return em;
      });
      raw.elements = { [raw.defaultElement]: { gradients: {} } };
      const r = validateFxir(raw);
      if (!r.ok) throw new Error(r.errors.join('\n'));
      const fx: Fxir = r.fx;
      expect(stopFade(fx)).toBeCloseTo(c.expect.stopFade, 9);
      expect(stopEmitters(fx)).toEqual(c.expect.stopEmitters);
    });
  });
});
