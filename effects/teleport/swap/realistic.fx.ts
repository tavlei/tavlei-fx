// Two figures flare, cross through separate arcs of light and reappear on opposite sides.
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { stage, solidify, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, swell, phases, stable, colors } from '../../../spec/src/layers';
const flash = fade('#dbfcff', '#477eff'),
  low = fade('#689aff', '#8071be');
const path = { phase: 'release', aim: true } as const;
const emitters: Emitter[] = [
  ...(['wanderer', 'sentinel'] as const).flatMap((model, i) => {
    const start: Vec3 = [0, -0.827, 0],
      anchor = i ? 'target' : 'source',
      dest = i ? 'source' : 'target';
    const size = i ? 0.852 : 0.941;
    const origin: Vec3 = [i * 2, 0.036, 0.079],
      end: Vec3 = [(1 - i) * 2, 0.036, 0.079];
    return [
      ...stage('old_' + i, model, start, 0, 0.726, size, {
        anchor,
        spin: [0, i ? -23 : 19, 0],
        hue: vanishCoat('#f0efff', 0.61),
        curve: [
          [0, 1],
          [0.684, 1],
          [1, 0.13],
        ],
      }),
      ...stage('new_' + i, model, start, 0.712, 1.146, size, {
        anchor: dest,
        phase: 'release',
        spin: [0, i ? 21 : -14, 0],
        hue: solidify('#fdf7ff', 0.193, 0.831),
        curve: [
          [0, 0.11],
          [0.259, 1.093],
          [0.371, 1],
          [1, 1],
        ],
      }),
      ...haze('cloud_' + i, origin, 1.69, 1.999, { time: 0.29, aim: true, tint: '#333059' }),
      ...nib('blink_' + i, origin, 1.581, 0.636, flash, { time: 0.488, aim: true }),
      ...thread('cross_' + i, origin, end, 0.219, 0.686, flash, {
        ...path,
        tail: 0.623,
        rise: i ? 0.407 : -0.422,
        stretch: 0.149,
      }),
      ...inscription(
        'thread_' + i,
        Array.from({ length: 11 }, (_, j) => {
          const v = j / 10;
          return [
            stable(origin[0] + (end[0] - origin[0]) * v),
            stable(0.036 + (i ? 1.627 : -1.681) * v * (1 - v)),
            0.076,
          ] as Vec3;
        }),
        0.081,
        0.576,
        0.467,
        low,
        { ...path, texture: sprite('pace_slip') },
      ),
      ...thread('light_' + i, origin, end, 0.038, 0.686, low, {
        ...path,
        rise: i ? 0.407 : -0.422,
        spread: 0.181,
        count: 17,
        wander: 0.187,
      }),
      ...nib('remake_' + i, end, 1.338, 0.529, flash, { ...path, time: 0.612 }),
    ];
  }),
];
export default defineEffect({
  id: 'teleport/swap',
  style: 'realistic',
  taxonomy: {
    role: 'teleport',
    attach: ['unit', 'from_to'],
    lifecycle: 'one_shot',
    intensity: 'basic',
    perf: 'pc',
  },
  seed: 82,
  duration: 2.667,
  phases: phases(['anticipation', 0.676], ['release', 1.817], ['dissipation', 2.667]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: inks(emitters, {
      cloud: swell('#453e50', '#3f3139', 0.746),
      blink: fade('#ffebdc', '#d9a2c1'),
      thread: fade('#e9dace', '#c4a568'),
      cross: fade('#faefcc', '#eeb078'),
      light: fade('#ffefe8', '#be948e'),
      remake: fade('#ffffff', '#ffdcbb'),
    }),
  }),
  emitters,
});
