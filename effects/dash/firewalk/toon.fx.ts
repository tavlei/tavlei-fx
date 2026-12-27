// Each footfall leaves a short-lived molten print. A staggered pair of fire trails folds inward as the runner vanishes.
import { cel, bands, pop, implode, ink } from '../../../spec/src/cels';
import { plume, jet, blast } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'start',
    phase: 'anticipation',
    size: 1.186,
    lifetime: 0.317,
    color: ink('#ee5736'),
    sizeOverLifetime: implode,
    render: flat('ring_hard', -2),
  }),
  ...Array.from({ length: 7 }, (_, i) => {
    const s = i % 2 ? -1 : 1;
    return [
      ...at(
        [0, 0.009, s * 0.218],
        cel({
          id: 'step_' + i,
          phase: 'travel',
          map: 'forge_caldera',
          frames: 24,
          size: 0.578,
          lifetime: 0.843,
          ground: true,
          sizeOverLifetime: pop,
          order: -2,
        }),
        i * 0.086,
      ),
      ...at(
        [0, 0.327, s * 0.22],
        jet({
          id: 'step_flame_' + i,
          phase: 'travel',
          anchor: 'projectile',
          size: 0.961,
          lifetime: 0.732,
          cycles: 2,
          order: 1,
        }),
        i * 0.086,
      ),
    ];
  }).flat(),
  part({
    id: 'trail',
    phase: 'travel',
    count: 2,
    rate: 56,
    size: [0.086, 0.177],
    lifetime: [0.321, 0.603],
    velocity: [-0.587, 0.838, 0.031],
    shape: sphere(0.279),
    speed: 0.436,
    noise: drift(0.232),
    color: bands([0, '#ffd24e'], [0.412, '#ff9231'], [0.747, '#ad3340']),
    sizeOverLifetime: implode,
    render: paint('disc', 3),
  }),
  blast({ id: 'arrival', phase: 'impact', size: 1.28, lifetime: 0.339 }),
  plume({ id: 'exit', phase: 'dissipation', size: 1.057, count: 5, lifetime: 0.806, up: 0.99 }),
];
export default defineEffect({
  id: 'dash/firewalk',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 73,
  duration: 1.913,
  phases: phases(['anticipation', 0.27], ['travel', 0.891], ['impact', 1.082], ['dissipation', 1.913]),
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
