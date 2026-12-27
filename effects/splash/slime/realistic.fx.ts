// An elastic green splash pulls into long liquid fingers before the blobs fold back into the puddle. Small bubbles survive the collapse.
import { inks } from '../../../spec/src/channel';
import { figure } from '../../../spec/src/summoning';
import { pool } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  bounce,
  fade,
  swell,
  paint,
  streak,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  pool('swamp', 'current_paint', 2.346, 1.923, fade('#568822', '#255221')),
  pool('slick', 'zone_puddle_sheen', 1.879, 1.869, fade('#f4fb51', '#64d02a'), 0.033, 0),
  ...ring(9, (a, i) => {
    const point = radial(a, 0.122, 0.102),
      velocity = radial(a, 0.851, i % 2 ? 2.517 : 1.927);
    return at(
      point,
      part({
        id: 'strings_' + i,
        phase: 'impact',
        velocity,
        gravity: 5.609,
        lifetime: 0.966,
        size: [0.142, 0.197],
        count: 2,
        shape: sphere(0.05),
        color: fade('#d3fa51', '#55bc18'),
        render: streak(0.198, 1, 1.344),
      }),
      i * 0.014,
    );
  }),
  ...ring(8, (a, i) =>
    at(
      radial(a, 0.13, 0.17),
      part({
        id: 'blobs_' + i,
        phase: 'impact',
        lifetime: 1.143,
        velocity: radial(a, 0.871, 2.163 + 0.452 * Math.sin(i * 7.661)),
        size: 0.469,
        gravity: 5.441,
        collision: { ...bounce, bounce: 0.145 },
        rotation3d: [7, 0, -32 * Math.cos(a)],
        color: fade('#d7f3a2', '#acdb33'),
        render: figure('sludge_drop', 3, 1.199),
      }),
      0.057 + 0.037 * i,
    ),
  ),
  ...at(
    [0, 0.127, 0.092],
    part({
      id: 'foam',
      phase: 'impact',
      time: 0,
      lifetime: [0.558, 1.108],
      count: 38,
      shape: sphere(0.586),
      velocity: [0, 0.251, 0],
      size: [0.078, 0.314],
      color: swell('#daff6a', '#57b72b'),
      render: paint(sprite('poison_bubble'), 4, 1.561),
    }),
    0.428,
  ),
];
export default defineEffect({
  id: 'splash/slime',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 86,
  duration: 2.013,
  phases: phases(['impact', 1.127], ['linger', 1.631], ['dissipation', 2.013]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    poison: inks(emitters, {
      swamp: fade('#6e3490', '#37194d'),
      slick: fade('#fa8cff', '#aa51fb'),
      strings: fade('#ffabfa', '#9c44d8'),
      blobs: fade('#ef85e5', '#d732e8'),
      foam: swell('#fbabf9', '#c460fd'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
