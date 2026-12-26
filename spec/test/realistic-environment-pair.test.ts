import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/environment_loop/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('lava surface survives the wrap step until its replacement arrives', () => {
  const fx = read('lava_flow');
  expect(validateFxir(fx).ok).toBe(true);
  const surface = fx.emitters.filter(e => /^(bank|glow|molten|crust|levee)_/.test(e.id));
  expect(surface.length).toBeGreaterThan(0);
  for (const e of surface) {
    expect(Math.round(Number(e.lifetime) * 60)).toBe(Math.round(fx.duration * 60) + 1);
    expect(e.maxParticles).toBeGreaterThanOrEqual(2);
  }
});
