import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { reward, floatItem, rays } from '../src/rewards';
import { fade } from '../src/layers';
import { carried } from '../src/bands';
it('uses the right material family and included source for each mesh', () => {
  const cases = {
    merit_star: 'treasure_brass',
    crown_coin: 'treasure_brass',
    rank_badge: 'treasure_brass',
    arrowhead: 'treasure_brass',
    festival_balloon: 'treasure_brass',
    festival_curl: 'treasure_brass',
    charter: 'treasure_lacquer',
    cuirass: 'treasure_brass',
    sun_cage: 'treasure_brass',
    first_aid: 'treasure_lacquer',
    pippin: 'treasure_lacquer',
  } as const;
  for (const [key, texture] of Object.entries(cases)) {
    const m = reward(key as keyof typeof cases);
    expect(m.mesh).toEqual({ file: 'meshes/' + key + '.mesh.json' });
    expect(m.texture).toEqual({ file: 'textures/procedural/' + texture + '.png' });
    for (const asset of ['meshes/' + key + '.mesh.json', 'textures/procedural/' + texture + '.png']) {
      const meta = JSON.parse(
        readFileSync(new URL('../../' + asset + '.provenance.json', import.meta.url), 'utf8'),
      );
      expect(meta.generator.script).toEqual('tools/meshes/prizes.mjs');
      expect(meta.output_licence).toBe('CC0-1.0');
    }
  }
});
it('joins a pickup cycle without gaps in its positions or angles', () => {
  const poses = floatItem('cuirass', 1.2, 2.4, { steps: 36, turns: 1, bob: 0.12, tilt: [0, 0, 0] });
  const lifts = poses.filter((e) => !e.sub),
    display = poses.filter((e) => e.sub);
  expect(lifts).toHaveLength(36);
  for (let i = 0; i < 36; i++) {
    const start = carried(lifts[i]!.velocity!, 0.05)[1];
    const dy = display[i]!.velocity![1] / 15;
    expect(start + dy).toBeCloseTo(carried(lifts[(i + 1) % 36]!.velocity!, 0.05)[1], 5);
    expect(display[i]!.rotation3d![1]).toBe(i * 10);
  }
  expect(() => floatItem('cuirass', 1, 2, { steps: 0 })).toThrow();
  expect(() => floatItem('crown_coin', 1, 1, { steps: 48, turns: 1 })).toThrow();
  const fan = rays('ray', 'release', [0.12, 0.31, 0], 11, 1.01, 0.08, 0.57, fade('#fff1c3'));
  expect(fan.filter((e) => e.sub)).toHaveLength(11);
});
