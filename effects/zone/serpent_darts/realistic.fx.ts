// The two stone serpents blink, then fire opposing volleys of darts. Green streaks mark each crossing before the impacts spark at the mouths.
import { thread, nib } from '../../../spec/src/channel';
import { stage } from '../../../spec/src/summoning';
import { weld } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, solid, phases, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#bce321'),

  ...stage('east', 'dart_head', [-1.157, -0.956, 0], 0, period, 0.803, {
    phase: 'loop',
    spin: [0, 90, 0],
    hue: solid('#ffeae0'),
  }),
  ...stage('west', 'dart_head', [1.157, -0.956, 0], 0, period, 0.803, {
    phase: 'loop',
    spin: [0, -90, 0],
    hue: solid('#ffeae0'),
  }),
  ...ring(6, (_, i) => {
    const s = i % 2 ? 1 : -1,
      t = i * 0.5,
      p: Vec3 = [s * 0.561, 0.018, 0.023];
    return [
      ...nib('flash_' + i, p, 0.619, 0.183, fade('#fffd8e', '#38d72a'), { phase: 'loop', time: t }),
      ...stage('dart_' + i, 'stinger_dart', p, t + 0.051, 0.291, 0.616, {
        phase: 'loop',
        spin: [0, -90 * s, 0],
        velocity: [-s * 3.929, 0, 0],
        hue: solid('#d4ff5d'),
        order: 3,
        gain: 1.316,
      }),
      ...thread('flight_' + i, p, [-s * 0.618, 0.024, 0.01], 0.051, 0.361, fade('#e5ff83', '#66d314'), {
        phase: 'loop',
        time: t + 0.087,
        stretch: 0.214,
        spread: 0.036,
        count: 4,
      }),
      ...weld('ricochet_' + i, [-s * 0.569, 0.021, 0.026], t + 0.354, 9),
    ];
  }),
];
export default defineEffect({
  id: 'zone/serpent_darts',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
