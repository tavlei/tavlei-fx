// Three flame blades spin around a hot axle. Each leaves a streak of cinders, then sparks ricochet back from the target.
import { cel, bands, implode, ink } from '../../../spec/src/cels';
import { blast } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, drift, paint, streak, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'circle',
    phase: 'anticipation',
    map: 'forge_scythe',
    frames: 24,
    size: 1.073,
    lifetime: 0.269,
    sizeOverLifetime: [
      [0, 0.03],
      [0.61, 0.811],
      [1, 1],
    ],
  }),
  cel({
    id: 'blades',
    phase: 'travel',
    map: 'forge_scythe',
    frames: 24,
    space: 'local',
    size: 1.137,
    lifetime: 0.783,
    cycles: 6,
    order: 3,
  }),
  cel({
    id: 'axle',
    phase: 'travel',
    map: 'forge_rock',
    frames: 24,
    space: 'local',
    size: 0.406,
    lifetime: 0.766,
    cycles: 2,
    order: 4,
  }),
  ...[-1, 0, 1].map((s) =>
    part({
      id: 'tail_' + (s + 1),
      phase: 'travel',
      rate: 29,
      shape: sphere(0.076),
      size: [0.092, 0.199],
      lifetime: 0.52,
      velocity: [-0.136, s * 0.669, 0],
      gravity: 0.92,
      noise: drift(0.162),
      color: bands([0, '#ffda69'], [0.3, '#ff7834'], [0.74, '#b42e3e']),
      sizeOverLifetime: implode,
      render: paint('disc', 1),
    }),
  ),
  blast({ id: 'burst', phase: 'impact', lifetime: 0.585, size: 1.717 }),
  part({
    id: 'reverse',
    phase: 'impact',
    count: 29,
    size: [0.083, 0.169],
    lifetime: [0.631, 0.876],
    shape: sphere(0.197),
    speed: [0.341, 0.904],
    velocity: [-1.421, 1.232, 0],
    gravity: 4.089,
    collision: bounce,
    color: ink('#ff892e'),
    sizeOverLifetime: implode,
    render: streak(0.141, 3, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'projectile/cinder_wheel',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 73,
  duration: 1.981,
  phases: phases(['anticipation', 0.253], ['travel', 1.018], ['impact', 1.403], ['dissipation', 1.981]),
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
