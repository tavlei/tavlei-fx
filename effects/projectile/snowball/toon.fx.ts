// A packed snowball arcs across the scene trailing loose powder. The shell splats on the target and throws off slush.
import { cel, bands, pop, implode } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'pack',
    phase: 'anticipation',
    map: 'rime_roller',
    frames: 24,
    size: 0.6,
    lifetime: 0.239,
    sizeOverLifetime: [
      [0, 0.17],
      [0.63, 0.92],
      [1, 1],
    ],
  }),
  cel({
    id: 'pitch',
    phase: 'travel',
    space: 'local',
    map: 'rime_roller',
    frames: 24,
    size: 0.626,
    lifetime: 0.675,
    cycles: 2,
    order: 3,
  }),
  part({
    id: 'stream',
    phase: 'travel',
    count: 2,
    rate: 42,
    size: [0.059, 0.174],
    lifetime: 0.47,
    shape: sphere(0.18),
    speed: 0.431,
    velocity: [0, -0.36, 0],
    gravity: 1.53,
    sizeOverLifetime: implode,
    color: bands([0, '#f1fdff'], [0.57, '#64c7ef']),
    render: paint('disc', 1),
  }),
  cel({
    id: 'splat',
    phase: 'impact',
    size: 1.89,
    lifetime: 0.49,
    map: 'rime_powder',
    sizeOverLifetime: pop,
    order: 2,
  }),
  part({
    id: 'slush',
    phase: 'impact',
    shape: sphere(0.141),
    size: [0.086, 0.239],
    count: 28,
    velocity: [0, 1.07, 0],
    speed: [0.614, 1.33],
    gravity: 5.46,
    lifetime: [0.381, 0.676],
    collision: bounce,
    sizeOverLifetime: implode,
    color: bands([0, '#e6fdff'], [0.42, '#43a3db']),
    render: paint('disc', 3),
  }),
];
export default defineEffect({
  id: 'projectile/snowball',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 70,
  duration: 1.72,
  phases: phases(['anticipation', 0.238], ['travel', 0.908], ['impact', 1.28], ['dissipation', 1.72]),
  motion: { kind: 'arc', height: 0.712 },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
