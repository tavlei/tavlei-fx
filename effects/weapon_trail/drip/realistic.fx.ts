// Drops cling to the blade, stretch on release and fall through the space left by the swing.
import { inks } from '../../../spec/src/channel';
import { swing } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  bounce,
  drift,
  fade,
  paint,
  glow,
  streak,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const arc = 0.78;
const lava = fade('#f4a766', '#ce411a');
const emitters: Emitter[] = [
  ...swing(arc),
  part({
    id: 'bead',
    phase: 'travel',
    count: 5,
    rate: 38,
    size: [0.049, 0.169],
    lifetime: [0.086, 0.298],
    shape: sphere(0.06),
    velocity: [-0.035, -0.131, 0],
    noise: drift(0.076),
    color: lava,
    render: paint(sprite('scribe_globe'), 3, 1.637),
  }),
  part({
    id: 'drop',
    phase: 'travel',
    count: 3,
    rate: 31,
    shape: sphere(0.072),
    size: [0.044, 0.111],
    velocity: [0.076, -0.12, 0.057],
    gravity: 7.527,
    speed: [0, 0.341],
    lifetime: [0.514, 0.932],
    collision: { ...bounce, bounce: 0.147 },
    color: fade('#f88d3b', '#a32216'),
    render: streak(0.052, 2, 1.419),
  }),
  part({
    id: 'mist',
    phase: 'travel',
    rate: 24,
    shape: sphere(0.092),
    speed: [0.127, 0.367],
    size: [0.014, 0.047],
    gravity: 2.17,
    lifetime: [0.462, 0.943],
    color: lava,
    render: glow(1.341, 3),
  }),
  part({
    id: 'pool',
    phase: 'travel',
    time: 0.641,
    anchor: 'source',
    aim: true,
    count: 13,
    shape: sphere(0.082),
    speed: [0.21, 1.067],
    velocity: [1.23, -0.07, 0],
    gravity: 7.386,
    lifetime: [0.55, 1.026],
    collision: bounce,
    size: [0.048, 0.169],
    color: lava,
    render: paint(sprite('scribe_globe'), 1, 1.489),
  }),
  part({
    id: 'last',
    phase: 'impact',
    lifetime: [0.494, 0.767],
    count: 8,
    shape: sphere(0.081),
    speed: [0.109, 0.274],
    velocity: [0, -0.611, 0],
    size: [0.065, 0.142],
    gravity: 5.167,
    collision: bounce,
    color: lava,
    render: streak(0.047, 2, 1.357),
  }),
];
export default defineEffect({
  id: 'weapon_trail/drip',
  style: 'realistic',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 2.172,
  phases: phases(['anticipation', 0.087], ['travel', 0.867], ['impact', 0.988], ['dissipation', 2.172]),
  motion: { kind: 'arc', height: 0.719 },
  defaultElement: 'fire',
  elements: colors(
    'fire',
    Object.fromEntries(
      [
        ['poison', '#b3f249', '#4e8607'],
        ['water', '#7ee4ff', '#1f74b8'],
      ].map(([e, h, c]) => {
        const tint = fade(h!, c!);
        return [e!, inks(emitters, { bead: tint, drop: tint, mist: tint, pool: tint, last: tint })];
      }),
    ),
  ),
  emitters,
});
