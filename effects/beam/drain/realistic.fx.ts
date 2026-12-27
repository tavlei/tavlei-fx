// Luminous beads rise from the victim and accelerate down a pair of bowed channels. The receiving bulb swells on each return.
import { aperture } from '../../../spec/src/voltage';
import { thread, inscription, haze } from '../../../spec/src/channel';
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
  stable,
  colors,
} from '../../../spec/src/layers';
const ray = { phase: 'hold', aim: true } as const;
const sap = fade('#d3fe54', '#409f29'),
  acid = fade('#f4ffa8', '#99ed36'),
  to: Vec3 = [0.008, 0, 0];
const emitters: Emitter[] = [
  ...haze('poison', [0.036, 0, -0.08], 1.392, 1.896, { ...ray, tint: '#203827' }),
  ...haze('taint', [1.958, 0.102, -0.1], 1.38, 1.973, { ...ray, tint: '#344428', turn: 79 }),
  part({
    id: 'puncture',
    phase: 'anticipation',
    anchor: 'target',
    size: 1.167,
    lifetime: 0.678,
    color: swell('#e4ff6a', '#53a741'),
    render: glow(1.44, 2, sprite('scribe_crescent')),
  }),
  ...[-1, 1].flatMap((sign, j) => {
    const line = Array.from({ length: 17 }, (_, i) => {
      const u = i / 16;
      return [
        stable(2 * (1 - u)),
        stable(sign * 0.871 * u * (1 - u)),
        stable(0.087 * sign * Math.sin(u * 4)),
      ] as Vec3;
    });
    return [
      ...inscription('vessel_' + j, line, 0.064, 0.455, 1.164, sap, { ...ray, texture: sprite('scribe_fiber') }),
      ...Array.from({ length: 4 }, (_, i) =>
        thread('bead_' + j + '_' + i, [2, 0, 0], to, 0.091, 0.528, acid, {
          ...ray,
          time: j * 0.187 + i * 0.329,
          rise: sign * 0.219,
          tail: 0.39,
          stretch: 0.008,
        }),
      ).flat(),
    ];
  }),
  ...Array.from({ length: 6 }, (_, i) =>
    thread('juice_' + i, [2, 0, 0], to, 0.038, 0.536, sap, {
      ...ray,
      time: i * 0.207,
      count: 9,
      spread: 0.145,
      stretch: 0.062,
      wander: 0.182,
    }),
  ).flat(),
  part({
    id: 'victim',
    phase: 'hold',
    count: 29,
    rate: 19,
    shape: sphere(0.286),
    noise: drift(0.54),
    velocity: [-0.13, 0.49, 0],
    size: [0.073, 0.187],
    lifetime: [0.349, 0.712],
    color: sap,
    render: paint(sprite('poison_bubble'), 1, 1.28),
  }),
  part({
    id: 'bulb',
    phase: 'hold',
    anchor: 'source',
    size: 1.09,
    lifetime: 1.96,
    sizeOverLifetime: [
      [0, 0.07],
      [0.33, 0.67],
      [0.46, 0.42],
      [0.574, 0.86],
      [0.67, 0.63],
      [0.819, 1.04],
      [1, 0.33],
    ],
    color: swell('#a6ee31', '#66c226'),
    render: glow(1.36, 2),
  }),
  part({
    id: 'film',
    phase: 'hold',
    anchor: 'source',
    size: 0.58,
    lifetime: 1.94,
    color: acid,
    render: paint(sprite('scribe_globe'), 3, 1.55),
  }),
  aperture('full', 'dissipation', 0, 1.374, 0.568, acid, 'source'),
];
export default defineEffect({
  id: 'beam/drain',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 79,
  duration: 2.531,
  phases: phases(['anticipation', 0.23], ['hold', 1.915], ['dissipation', 2.531]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
