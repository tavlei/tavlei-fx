import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { carried, type Fxir } from '../src/index';
import { validateFxir } from '../src/validate';

const variants = [
  ['nova/solar_flare', 'fire'], ['aoe/lotus', 'nature'], ['sky_strike/eclipse', 'dark'],
  ['line_wave/crystal_spine', 'ice'], ['vortex/fire_whirl', 'fire'], ['nova/time_fracture', 'arcane'],
] as const;

function read(id: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/${id}/toon.fx.json`, import.meta.url), 'utf8'));
}

for (const [id, element] of variants) {
  it(`${id} uses the authored grid and element`, () => {
    const fx = read(id);
    expect(validateFxir(fx).ok).toBe(true);
    expect(fx).toMatchObject({ id, style: 'toon', defaultElement: element, taxonomy: { intensity: 'damage' } });
    for (const e of fx.emitters) {
      if (!e.textureSheet) continue;
      const ref = e.render.texture;
      if (typeof ref === 'string') throw Error(e.id);
      const png = readFileSync(new URL('../../' + ref.file, import.meta.url));
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual(
        [256 * e.textureSheet.cols, 256 * e.textureSheet.rows]);
    }
  });
}

it('each successive crystal rises farther forward and settles back at its origin', () => {
  const { emitters } = read('line_wave/crystal_spine');
  const runners = emitters.filter(e => e.id.startsWith('runner_'));
  expect(runners).toHaveLength(8);
  let lastTime = 0, lastX = -1;
  for (const e of runners) {
    const time = Number(e.lifetime);
    const [x] = carried(e.velocity!, time);
    expect(time).toBeGreaterThan(lastTime);
    expect(x).toBeGreaterThan(lastX);
    const facet = emitters.find(f => f.id === e.subEmitters![0]!.emitter)!;
    expect(facet.velocity![1]).toBeGreaterThan(0);
    expect(2 * facet.velocity![1] / facet.gravity!).toBeCloseTo(Number(facet.lifetime), 2);
    lastTime = time;
    lastX = x;
  }
});

it('eclipse beam spans from the disk to the impact point', () => {
  const { emitters } = read('sky_strike/eclipse');
  const height = (id: string) => {
    const e = emitters.find(f => f.id === id)!;
    return carried(e.velocity!, Number(e.lifetime))[1];
  };
  expect(2 * height('trigger')).toBeCloseTo(height('lift'));
  expect(Number(emitters.find(e => e.id === 'beam')!.size)).toBeGreaterThan(height('lift'));
});
