// A little sailboat traces a double wake with a narrow keel seam. The V of foam survives the bow spray and breaks into scattered bubbles.
import { cycle16 } from '../../../spec/src/rupture';
import { figure, solidify } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, drift, fade, streak, flat, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'hull',
    phase: 'travel',
    space: 'local',
    lifetime: 1.379,
    size: 1.171,
    aim: true,
    rotation3d: [0, 0, -3],
    color: solidify('#fff4de', 0.076, 0.883),
    render: figure('paper_skiff', 1, 1.118),
  }),
  part({
    id: 'wash',
    phase: 'travel',
    count: 0,
    rate: 5,
    lifetime: 0.84,
    size: 1.432,
    aim: true,
    textureSheet: cycle16(),
    color: fade('#c4fdff', '#489ecd'),
    render: flat(sprite('current_wake'), 0, 1.422),
  }),
  part({
    id: 'under',
    phase: 'travel',
    count: 0,
    rate: 12,
    lifetime: 0.931,
    size: 0.874,
    color: fade('#204872', '#376398', 0.843),
    render: flat('soft_circle', -3),
  }),
  part({
    id: 'keel',
    phase: 'travel',
    count: 0,
    rate: 39,
    lifetime: [0.436, 0.693],
    size: [0.081, 0.209],
    shape: sphere(0.069),
    noise: drift(0.069),
    color: fade('#ecffff', '#5ee5fc'),
    render: flat('soft_circle', 2, 1.496),
  }),
  ...[-1, 1].map((s, i) =>
    part({
      id: 'jet_' + i,
      phase: 'travel',
      count: 0,
      rate: 47,
      velocity: [0.116, 0.581, s * 0.778],
      aim: true,
      speed: [0.052, 0.288],
      shape: sphere(0.105),
      gravity: 2.714,
      size: [0.056, 0.124],
      lifetime: [0.293, 0.578],
      color: fade('#ecffff', '#81dcff'),
      render: streak(0.046, 2, 1.349),
    }),
  ),
  part({
    id: 'end',
    phase: 'impact',
    lifetime: 0.624,
    size: 1.55,
    textureSheet: cycle16(),
    color: fade('#cdffff', '#65cbeb'),
    render: flat(sprite('current_suds'), 1, 1.51),
  }),
];
export default defineEffect({
  id: 'splash/wake',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 86,
  duration: 2.366,
  phases: phases(['travel', 1.367], ['impact', 1.621], ['dissipation', 2.366]),
  motion: { kind: 'straight' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
