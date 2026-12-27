// Timed pairs of red-hot shots cross a dim pilot beam. Their impacts pick out six distinct beats.
import { aperture } from '../../../spec/src/voltage';
import { thread, inks, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, fade, swell, glow, streak, phases, part, colors } from '../../../spec/src/layers';
const ray = { phase: 'hold', aim: true } as const;
const hot = fade('#fffedf', '#ffac27'),
  base = fade('#ff8112', '#ed1809');
const beats = [0, 0.177, 0.448, 0.652, 0.922, 1.12];
const emitters: Emitter[] = [
  ...haze('residue', [0, 0, -0.082], 1.076, 1.63, { ...ray, tint: '#483445' }),
  ...haze('sputter', [2, 0, -0.051], 1.103, 1.53, { ...ray, time: 0.238, turn: 104, tint: '#593549' }),
  aperture('first', 'anticipation', 0, 0.96, 0.554, base, 'source'),
  ...inscription(
    'guide',
    [
      [0, 0, 0],
      [2, 0, 0],
    ],
    0.139,
    0.052,
    1.606,
    fade('#d95616', '#911d0e', 0.94),
    { ...ray, texture: sprite('scribe_fiber') },
  ),
  ...beats.flatMap((time, i) => {
    const die = time + 0.339;
    return [
      aperture('pin_' + i, 'hold', time, 0.89, 0.284, hot, 'source'),
      ...thread('kernel_' + i, [0, 0, 0], [2, 0, 0], 0.084, 0.319, hot, {
        ...ray,
        time,
        stretch: 0.058,
        intensity: 1.81,
      }),
      ...thread('sheath_' + i, [0, 0, -0.024], [2, 0, -0.024], 0.242, 0.319, base, {
        ...ray,
        time,
        stretch: 0.042,
        order: 1,
      }),
      ...thread('streak_' + i, [0, 0, 0], [2, 0, 0], 0.026, 0.33, hot, {
        ...ray,
        time,
        spread: 0.099,
        count: 5,
        stretch: 0.04,
      }),
      aperture('impact_' + i, 'hold', die, 1.098, 0.28, hot),
      part({
        id: 'spark_' + i,
        phase: 'hold',
        time: die,
        count: 18,
        shape: sphere(0.034),
        speed: [0.54, 1.563],
        velocity: [0.51, 0.43, 0],
        gravity: 4.38,
        size: [0.014, 0.043],
        lifetime: [0.157, 0.401],
        color: hot,
        render: streak(0.05, 2, 1.617),
      }),
    ];
  }),
  part({
    id: 'muzzle',
    phase: 'hold',
    anchor: 'source',
    size: 0.79,
    lifetime: 1.42,
    color: swell('#ff6509', '#ef2810', 0.88),
    render: glow(1.07, 1),
  }),
  part({ id: 'heat', phase: 'dissipation', size: 0.979, lifetime: 0.411, color: base, render: glow(0.836, 1) }),
];
export default defineEffect({
  id: 'beam/pulse',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 79,
  duration: 2.166,
  phases: phases(['anticipation', 0.211], ['hold', 1.738], ['dissipation', 2.166]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    lightning: inks(emitters, {
      first: fade('#eeeaff', '#ba78fc'),
      guide: fade('#8a64f8', '#2939bd'),
      pin: fade('#fff9ff', '#55a4ff'),
      kernel: fade('#ffffff', '#56baff'),
      sheath: fade('#7577fc', '#263eff'),
      streak: fade('#fff0ff', '#88caff'),
      impact: fade('#fff1ff', '#6379ee'),
      spark: fade('#f3ffff', '#628cff'),
      muzzle: swell('#6875ff', '#8438e7'),
      heat: fade('#668ad3', '#5127bf'),
    }),
  }),
  emitters,
});
