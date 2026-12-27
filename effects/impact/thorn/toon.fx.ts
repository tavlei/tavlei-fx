// A thorn punches through a burst of chartreuse sap. Short barbs snap out along an uneven arc and fall away.
import { cel, bands, pop, implode, out, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, paint, phases, part, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  flash('prick', 'impact', 1.62, 0.163, '#d9ff91', 4),
  ...ring(8, (a, i) => [
    cel({
      id: 'barb_' + i,
      phase: 'impact',
      map: 'grove_barb',
      frames: 1,
      size: 0.47 + (i % 3) * 0.185,
      rotation: i * 45 + 13,
      velocity: [
        stable(-Math.sin(a) * (1.19 + (i % 3) * 0.54)),
        stable(Math.cos(a) * (1.19 + (i % 3) * 0.54) + 0.97),
        0,
      ],
      gravity: 2.34,
      lifetime: 0.54 + 0.065 * (i % 3),
      sizeOverLifetime: pop,
      order: 2,
    }),
  ]),
  part({
    id: 'sap',
    phase: 'impact',
    shape: sphere(0.09),
    count: 26,
    size: [0.082, 0.194],
    lifetime: [0.42, 0.81],
    speed: [0.92, 2.19],
    gravity: 3.81,
    velocity: [0, 0.85, 0],
    collision: bounce,
    color: bands([0, '#edfa5f'], [0.4, '#94d654'], [0.74, '#2ab582']),
    sizeOverLifetime: implode,
    render: paint('disc', 3),
  }),
  part({
    id: 'dent',
    phase: 'impact',
    time: 0.06,
    size: 0.89,
    lifetime: 0.38,
    sizeOverLifetime: out,
    color: ink('#ef436b'),
    render: paint('ring_hard', 0),
  }),
];
export default defineEffect({
  id: 'impact/thorn',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 69,
  duration: 0.89,
  phases: phases(['impact', 0.29], ['dissipation', 0.89]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
