// A shaft of light breaks into the left and right palm. Bright dust drifts upward against the downpour.
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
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
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const moon = swell('#cefeff', '#5769ff'),
  sun = fade('#ffffff', '#7aaaef');
const source = { anchor: 'source' } as const;
const emitters: Emitter[] = [
  ...haze('vault', [0, 0.797, -0.125], 2.225, 1.68, { phase: 'loop', gain: 0.72, tint: '#283552', turn: 65 }),
  ...haze('shade', [0, 0.091, -0.058], 2.431, 1.795, { gain: 0.84, phase: 'loop', tint: '#222e52' }),
  part({
    id: 'spark',
    phase: 'intro',
    ...source,
    size: 1.21,
    lifetime: 0.62,
    color: moon,
    render: glow(1.34, 2, sprite('pit_star')),
  }),
  ...[-1, 1].flatMap((s, j) => {
    const point: Vec3 = [s * 0.436, 0.028, 0.063];
    const begin: Vec3 = [s * 0.19, 1.753, -0.049];
    return [
      ...inscription('down_' + j, [begin, point], 0.319, 0, 1.619, moon, {
        phase: 'loop',
        intensity: 1.29,
        order: 1,
        texture: sprite('scribe_fiber'),
      }),
      ...inscription(
        'filament_' + j,
        [[s * 0.09, 1.56, 0.021], [s * 0.163, 0.764, 0.12], point],
        0.035,
        0.132,
        1.384,
        sun,
        { phase: 'loop' },
      ),
      ...nib('palm_' + j, point, 1.038, 1.615, moon, { phase: 'loop', intensity: 1.68 }),
      ...at(
        point,
        part({ id: 'grip_' + j, phase: 'loop', size: 0.783, lifetime: 1.672, color: moon, render: glow(1.16, 3) }),
      ),
      ...Array.from({ length: 6 }, (_, i) =>
        thread('hail_' + j + '_' + i, begin, point, 0.043, 0.434, sun, {
          phase: 'loop',
          time: i * 0.244,
          count: 5,
          spread: 0.14,
          stretch: 0.048,
        }),
      ).flat(),
      ...at(
        point,
        part({
          id: 'break_' + j,
          phase: 'outro',
          ...source,
          count: 32,
          lifetime: [0.25, 0.56],
          speed: [0.33, 1.24],
          gravity: 2.48,
          velocity: [s * 0.57, 0.43, -0.06],
          shape: sphere(0.112),
          size: [0.016, 0.081],
          color: sun,
          render: streak(0.075, 3, 1.56),
        }),
      ),
    ];
  }),
  part({
    id: 'draft',
    phase: 'loop',
    count: 26,
    rate: 41,
    shape: sphere(0.583),
    velocity: [0, 0.963, 0],
    noise: drift(0.53),
    lifetime: [0.64, 1.082],
    size: [0.013, 0.051],
    color: sun,
    render: glow(1.66, 3),
  }),
  part({
    id: 'veil',
    phase: 'loop',
    size: 1.97,
    lifetime: 1.727,
    color: swell('#6673fc', '#5443dc', 0.63),
    render: paint('soft_circle', -1, 0.792),
  }),
];
export default defineEffect({
  id: 'cast/invoke',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.61,
  phases: phases(['intro', 0.31], ['loop', 1.91], ['outro', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    nature: inks(emitters, {
      spark: fade('#ffefac', '#60d78c'),
      down: swell('#d9fe81', '#26ac92'),
      filament: fade('#fff79e', '#70fff1'),
      palm: swell('#edffbb', '#39cc8e'),
      grip: swell('#f8ff80', '#1fc97d'),
      hail: fade('#fffdda', '#a1e759'),
      break: fade('#fff2a6', '#52ce95'),
      draft: fade('#ebffa7', '#31b482'),
      veil: swell('#60e384', '#30a696', 0.55),
    }),
  }),
  emitters,
});
