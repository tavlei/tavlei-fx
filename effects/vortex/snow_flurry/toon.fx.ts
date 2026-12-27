// A stack of hooked wind ribbons widens into a funnel. Snowflakes climb its outside and blow free at the lip.
import { cel, bands, bloom, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, drift, paint, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 5 }, (_, i) =>
    at(
      [0, i * 0.318 - 0.517, 0],
      cel({
        id: 'gust_' + i,
        phase: 'loop',
        map: 'rime_wind',
        frames: 24,
        ground: true,
        size: 1.45 + 0.368 * i,
        lifetime: 2.88,
        cycles: 3,
        rotation: i * 34,
        order: 0,
      }),
    ),
  ).flat(),
  ...ring(16, (a, i) =>
    at(
      radial(a, 0.29, -0.382),
      cel({
        id: 'toss_' + i,
        phase: 'loop',
        map: 'rime_flake',
        frames: 24,
        size: 0.327 + (i % 4) * 0.078,
        velocity: radial(a + 1.12, 0.758, 1.192),
        noise: drift(0.318, 0.915),
        lifetime: 1.462,
        sizeOverLifetime: bloom,
        order: 2,
      }),
      i * 0.171,
    ),
  ),
  part({
    id: 'hail',
    phase: 'loop',
    size: [0.057, 0.15],
    lifetime: 1.111,
    count: 0,
    rate: 34,
    shape: circle(0.569),
    speed: 0.452,
    velocity: [0, 1.317, 0],
    noise: drift(0.61),
    color: bands([0, '#4981e2'], [0.46, '#bffefa']),
    sizeOverLifetime: glint,
    render: paint('disc', 1),
  }),
];
export default defineEffect({
  id: 'vortex/snow_flurry',
  style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 70,
  duration: 2.88,
  phases: phases(['loop', 2.88]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
