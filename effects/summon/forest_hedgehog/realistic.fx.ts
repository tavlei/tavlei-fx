// A hedgehog rolls through a ring of copper leaves, plants its paws and sends loose spines skipping across the soil.
import { companion, calling, pawprint, plumeFan } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  bounce,
  drift,
  fade,
  swell,
  paint,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const ink = '#bb6626',
  fire = '#ffda7b';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'pit_silt', 2.346, 0.47),

  ...plumeFan(14, light, 0.47, 0.971),
  ...companion('hog', 'hedge_scout', (u) => {
    const v = Math.min(u / 0.519, 1),
      roll = -360 * v;
    return {
      p: [
        -0.82 + 1.019 * v + 0.489 * Math.sin((roll * Math.PI) / 180),
        0.548 - 0.476 * Math.cos((roll * Math.PI) / 180) + 0.144 * Math.sin(Math.PI * v),
        0.081,
      ],
      rot: [0, -12, roll],
    };
  }),
  ...pawprint('earth', [0.077, 0.061, 0.123], 0.864, ink),
  ...at(
    [0, 0.663, 0.073],
    part({
      id: 'needles',
      phase: 'release',
      count: 37,
      size: [0.041, 0.101],
      lifetime: [0.616, 0.871],
      shape: sphere(0.116),
      velocity: [0, 0.618, 0],
      gravity: 3.736,
      collision: bounce,
      speed: [0.802, 1.911],
      color: light,
      render: streak(0.093, 3, 1.421),
    }),
    0.833,
  ),
  ...at(
    [0, 0.3, 0],
    part({
      id: 'leaf',
      phase: 'release',
      size: [0.097, 0.221],
      count: 29,
      lifetime: [0.913, 1.521],
      shape: circle(0.69),
      velocity: [0, 1.321, 0.071],
      gravity: 1.628,
      speed: [0.103, 0.541],
      noise: drift(0.233),
      rotation: [-179, 178],
      color: swell('#d1ec60', '#e57c17'),
      render: paint(sprite('leaf_torn'), 3, 1.212),
    }),
  ),
];
export default defineEffect({
  id: 'summon/forest_hedgehog',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.396,
  phases: phases(['anticipation', 0.47], ['release', 2.174], ['dissipation', 2.396]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
