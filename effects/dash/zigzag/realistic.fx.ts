// Three short hops turn on sharp corners. A few sparks fly on a tangent instead of following the turn.
import { filings, aperture } from '../../../spec/src/voltage';
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sphere, sprite, fade, streak, phases, part, at, colors } from '../../../spec/src/layers';
const points: Vec3[] = [
  [0, 0, 0],
  [0.578, 0.584, 0.263],
  [1.19, -0.282, -0.108],
  [2, 0, 0],
];
const flash = fade('#d8f8ff', '#708dfe'),
  deep = fade('#4262b2', '#36347e');
const leg = { phase: 'travel', aim: true } as const;
const emitters: Emitter[] = [
  ...inscription('band', points, 0.214, 0.587, 0.658, deep, {
    ...leg,
    texture: sprite('pace_slip'),
    intensity: 1.037,
  }),
  ...inscription('line', points, 0.034, 0.587, 0.712, flash, { ...leg, order: 3, intensity: 1.84 }),
  ...points.slice(0, -1).flatMap((from, i) => {
    const to = points[i + 1]!,
      time = i * 0.196;
    return [
      ...thread('jet_' + i, from, to, 0.087, 0.202, flash, { ...leg, time, tail: 0.448, stretch: 0.065 }),
      ...thread('ions_' + i, from, to, 0.019, 0.212, flash, {
        ...leg,
        time,
        spread: 0.086,
        count: 9,
        stretch: 0.087,
      }),
      ...nib('turn_' + i, from, 0.809, 0.526, flash, { ...leg, time, texture: sprite('pit_star') }),
      ...haze('haze_' + i, from, 1.021, 0.571, { ...leg, time, tint: '#203557', gain: 0.84 }),
      ...at(
        from,
        part({
          id: 'jetdust_' + i,
          ...leg,
          anchor: 'source',
          count: 15,
          shape: sphere(0.021),
          speed: [0.36, 1.653],
          velocity: [0.324, i === 1 ? 0.566 : -0.449, 0],
          gravity: 2.139,
          lifetime: [0.161, 0.446],
          size: [0.016, 0.05],
          color: flash,
          render: streak(0.06, 2, 1.37),
        }),
        time,
      ),
    ];
  }),
  ...haze('end', [2, 0, 0], 1.257, 0.604, { phase: 'impact', aim: true, tint: '#263155' }),
  aperture('out', 'impact', 0.011, 1.058, 0.422, flash),
  filings('residual', 'impact', 23, 1.42, [0.22, 0.61, 0.042], 0.598),
];
export default defineEffect({
  id: 'dash/zigzag',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.817,
  phases: phases(['anticipation', 0.19], ['travel', 0.827], ['impact', 0.977], ['dissipation', 1.817]),
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    wind: inks(emitters, {
      line: fade('#f1fffb', '#5dcbb5'),
      band: fade('#42ac9e', '#266579'),
      jet: fade('#ebfffd', '#79cdbf'),
      ions: fade('#edffcc', '#55e8ce'),
      turn: fade('#fffee7', '#58cbae'),
      jetdust: fade('#dbfce5', '#50af9f'),
      out: fade('#fbffff', '#56c4c8'),
      residual: fade('#edf6bb', '#57a493'),
    }),
  }),
  emitters,
});
