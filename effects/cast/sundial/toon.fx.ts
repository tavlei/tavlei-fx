// A golden dial counts down beneath the caster and lifts a fan of warm rays at release.
import { cel, bands, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { paint, streak, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'dial',
    phase: 'anticipation',
    map: 'astro_sundial',
    ground: true,
    lifetime: 1.18,
    size: 2.33,
    sizeOverLifetime: [
      [0, 0.08],
      [0.21, 1.04],
      [0.3, 1],
      [0.85, 1],
      [1, 0.09],
    ],
  }),
  ...ring(12, (a, i) =>
    at(
      radial(a, 0.97, 0),
      part({
        id: 'minute_' + i,
        phase: 'anticipation',
        size: 0.12,
        lifetime: 0.43,
        velocity: radial(a, -1.93, 1.26),
        color: ink('#ffad32'),
        sizeOverLifetime: glint,
        render: streak(0.061, 1, 1, 'disc'),
      }),
      i * 0.071,
    ),
  ),
  ...ring(9, (a, i) => [
    part({
      id: 'break_' + i,
      phase: 'release',
      anchor: 'source',
      size: 0.09,
      lifetime: 0.53,
      velocity: radial(a, 1.48, 1.56 + (i % 3) * 0.76),
      color: bands([0, '#fffccb'], [0.25, '#ffc43e'], [0.77, '#e06718']),
      sizeOverLifetime: implode,
      render: streak(0.127, 2, 1, 'streak'),
    }),
  ]),
  part({
    id: 'spark',
    phase: 'release',
    size: 1.42,
    lifetime: 0.34,
    color: ink('#fffde9'),
    sizeOverLifetime: glint,
    render: paint('flash', 3),
  }),
];
export default defineEffect({
  id: 'cast/sundial',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 68,
  duration: 1.72,
  phases: phases(['anticipation', 0.98], ['release', 1.25], ['dissipation', 1.72]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
