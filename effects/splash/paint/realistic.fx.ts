// A burst of cobalt paint lays down three offset splashes. Flat droplets and opposing streaks of coral break the outline.
import { inks } from '../../../spec/src/channel';
import { droplets, pool } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  pool('blue', 'current_paint', 2.829, 2.087, fade('#1788ec', '#2354cd')),
  ...ring(12, (a, i) => {
    const pos = radial(a, 0.981 + 0.284 * Math.sin(19 * i), 0.022 + 0.006 * i),
      odd = i % 4 === 2;
    return at(
      pos,
      part({
        id: (odd ? 'red_' : 'blue_') + i,
        phase: 'impact',
        size: 0.237 + 0.197 * (1 + Math.sin(12.781 * i)),
        lifetime: 1.557,
        rotation: 177 - i * 34,
        sizeOverLifetime: [
          [0, 0.039],
          [0.059, 1.137],
          [0.109, 1],
          [1, 0.93],
        ],
        color: odd ? fade('#ff7778', '#d12d75') : fade('#1edaff', '#1655e7'),
        render: flat(sprite('current_paint'), 0, 1.269),
      }),
      0.103 + i * 0.023,
    );
  }),
  ...droplets('flick', 23, 1.591, 2.017, 0.142, 5.692, 1.073, fade('#49ecff', '#126be8'), {
    origin: 0.271,
    streak: 0.055,
    reach: 0.131,
  }),
  ...droplets('scarlet', 6, 1.487, 2.119, 0.146, 5.368, 0.945, fade('#ff5e71', '#d41e4c'), {
    streak: 0.069,
    origin: 0.218,
    reach: 0.138,
    start: 0.117,
  }),
];
export default defineEffect({
  id: 'splash/paint',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 86,
  duration: 2.126,
  phases: phases(['impact', 1.191], ['linger', 1.722], ['dissipation', 2.126]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water', {
    neutral: inks(emitters, {
      blue: fade('#ffd462', '#ff7e32'),
      red: fade('#b962e7', '#7731b5'),
      flick: fade('#ffdf75', '#ff884c'),
      scarlet: fade('#d07ced', '#964fe6'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
