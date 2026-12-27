// Warm pollen rides a soft rising curve. Opposing shoots at the receiving end open in pairs.
import { aperture } from '../../../spec/src/voltage';
import { thread, inks, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  drift,
  fade,
  swell,
  paint,
  glow,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const ray = { phase: 'hold', aim: true } as const;
const bud = fade('#ffffca', '#afe360'),
  green = swell('#b7fa7d', '#13b782');
const emitters: Emitter[] = [
  ...haze('birth', [0.026, 0.082, -0.061], 1.365, 1.201, { ...ray, tint: '#284330' }),
  ...haze('medicine', [1.918, 0.147, -0.043], 2.103, 1.99, {
    gain: 0.79,
    ...ray,
    tint: '#23423a',
    time: 0.246,
    turn: 86,
  }),
  aperture('bloom', 'anticipation', 0.024, 1.037, 0.814, bud, 'source'),
  ...[-1, 1].flatMap((s, j) => {
    const line = Array.from({ length: 22 }, (_, i) => {
      const u = i / 21;
      return [
        2 * u,
        (0.35 + s * 0.139 * Math.cos(6.28 * u)) * Math.sin(u * 3.142),
        s * 0.137 * Math.sin(u * 6.283),
      ] as Vec3;
    });
    return inscription('vine_' + j, line, j ? 0.143 : 0.208, 0.544, 1.184, green, {
      ...ray,
      texture: sprite('scribe_fiber'),
      order: 1,
    });
  }),
  ...Array.from({ length: 8 }, (_, i) =>
    thread('pollen_' + i, [0, 0, 0], [2, 0, 0], 0.043, 0.672, bud, {
      ...ray,
      time: i * 0.148,
      rise: 0.31 + 0.102 * Math.cos(i * 2),
      count: 9,
      spread: 0.092,
      stretch: 0.018,
      wander: 0.24,
    }),
  ).flat(),
  ...thread('pulse', [0, 0, 0], [2, 0, 0], 0.119, 0.754, bud, {
    ...ray,
    time: 0.32,
    tail: 0.41,
    rise: 0.371,
    stretch: 0.041,
  }),
  ...ring(6, (a, i) => {
    const end: Vec3 = [2 + 0.463 * Math.cos(a), 0.471 * Math.sin(a), 0.208 * Math.sin(2 * a)];
    return [
      ...inscription('sprig_' + i, [[2, 0, 0], end], 0.025, 0.151, 0.736, bud, {
        ...ray,
        time: 0.537 + i * 0.073,
      }),
      ...at(
        end,
        part({
          id: 'leaf_' + i,
          ...ray,
          anchor: 'source',
          size: 0.236,
          lifetime: 1.17,
          color: green,
          rotation: i * 60 - 45,
          velocity: [0, 0.32, 0],
          render: paint(sprite('leaf_torn'), 3, 1.33),
        }),
        0.672 + i * 0.08,
      ),
    ];
  }),
  part({ id: 'cure', phase: 'hold', time: 0.52, size: 1.42, lifetime: 1.67, color: green, render: glow(1.02, 2) }),
  part({
    id: 'dew',
    phase: 'hold',
    time: 0.629,
    count: 54,
    shape: sphere(0.413),
    speed: [0.14, 0.473],
    velocity: [0, 0.51, 0],
    noise: drift(0.72),
    size: [0.012, 0.053],
    lifetime: [0.465, 1.25],
    color: bud,
    render: glow(1.68, 4),
  }),
  aperture('touch', 'dissipation', 0.022, 1.39, 0.581, bud),
];
export default defineEffect({
  id: 'beam/heal',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 79,
  duration: 2.58,
  phases: phases(['anticipation', 0.274], ['hold', 1.863], ['dissipation', 2.58]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    water: inks(emitters, {
      bloom: fade('#cffffd', '#4cb4ff'),
      vine: swell('#35efec', '#2561dd'),
      pollen: fade('#ffffff', '#34b9ff'),
      pulse: fade('#f5ffff', '#6efeff'),
      sprig: fade('#f8ffff', '#32b5ff'),
      leaf: fade('#7beeff', '#408aed'),
      cure: swell('#3cd9ff', '#246dc7'),
      dew: fade('#e0fffe', '#7cddff'),
      touch: fade('#f7fbff', '#57ffff'),
    }),
  }),
  emitters,
});
