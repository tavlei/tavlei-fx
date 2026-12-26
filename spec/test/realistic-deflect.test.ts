import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/shield/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('deflect lights a continuous crescent inside a wider dark backing', () => {
  const fx = read('deflect');
  expect(validateFxir(fx).ok).toBe(true);
  const arc = (id: string) => {
    const e = fx.emitters.find(e => e.id === id)!;
    expect(e.render).toMatchObject({ mode: 'mesh', texture: { file: 'textures/toon/solid.png' } });
    return e.render.mesh as { arc: number, width: number };
  };
  const glow = arc('rim');
  const body = arc('rim_body');
  expect(glow.arc).toBeGreaterThan(90);
  expect(body.arc).toBeGreaterThan(glow.arc);
  expect(body.width).toBeGreaterThan(glow.width);
});
