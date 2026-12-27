// A chain of forks jumps behind the edge. The residual discharge grounds itself at the end of the stroke.
import { streamers } from '../../../spec/src/voltage';
import { haze } from '../../../spec/src/channel';
import { swing } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const arc = 0.613;
const arcLight = fade('#f1ffff', '#6f8bfa');
const emitters: Emitter[] = [
  ...swing(arc),
  part({
    id: 'field',
    phase: 'travel',
    rate: 36,
    shape: sphere(0.063),
    velocity: [-0.179, -0.125, 0],
    lifetime: [0.239, 0.539],
    size: 0.487,
    textureSheet: sheet,
    color: swell('#387acb', '#28216d', 0.78),
    render: paint(sprite('smoke_wisp'), -1),
  }),
  part({
    id: 'flash',
    phase: 'travel',
    rate: 27,
    lifetime: 0.146,
    size: 0.517,
    color: arcLight,
    render: glow(1.358, 3, sprite('pit_star')),
  }),
  ...Array.from({ length: 11 }, (_, i) => {
    const u = i / 11,
      y = 0.715 * 4 * u * (1 - u);
    const a: Vec3 = [2 * u, y, 0.106],
      b: Vec3 = [2 * u + 0.208 * Math.sin(4 * i) - 0.139, y - 0.413 - (0.39 * (i % 4)) / 3, 0.113];
    return streamers('arcs_' + i, 'travel', a, b, 0.512 * u, 0.294, 0.248, 'source', i).map((e) => ({
      ...e,
      aim: true,
    }));
  }).flat(),
  ...haze('charge', [1, 0.311, -0.091], 1.787, 0.885, { aim: true, tint: '#25355c', time: 0.049 }),
  ...haze('ground', [1.951, -0.297, -0.099], 1.363, 0.63, { aim: true, tint: '#232856', phase: 'impact' }),
  ...streamers('earth', 'impact', [0, 0.08, 0], [-0.206, -0.912, 0], 0.014, 0.342, 0.43),
  part({
    id: 'break',
    phase: 'impact',
    count: 42,
    shape: sphere(0.132),
    lifetime: [0.23, 0.52],
    speed: [0.51, 1.722],
    gravity: 5.02,
    size: [0.023, 0.052],
    color: arcLight,
    render: streak(0.078, 3, 1.37),
  }),
];
export default defineEffect({
  id: 'weapon_trail/crackle',
  style: 'realistic',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.543,
  phases: phases(['anticipation', 0.087], ['travel', 0.7], ['impact', 0.821], ['dissipation', 1.543]),
  motion: { kind: 'arc', height: 0.715 },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
