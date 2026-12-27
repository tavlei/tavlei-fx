// A spinning aperture launches a hot line. Jagged fins erupt along its path and vanish toward the point of impact.
import { cel, bands, pop, bloom, implode, ink } from '../../../spec/src/cels';
import { blast, jet } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, paint, streak, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'aperture',
    phase: 'anticipation',
    map: 'forge_scythe',
    frames: 24,
    size: 1.244,
    lifetime: 1.199,
    cycles: 5,
    sizeOverLifetime: pop,
  }),
  part({
    id: 'line',
    phase: 'travel',
    rate: 103,
    size: 0.253,
    lifetime: 1.021,
    color: bands([0, '#fff896'], [0.498, '#ffbb33'], [0.793, '#fb592d']),
    sizeOverLifetime: implode,
    render: paint('disc', 1),
  }),
  ...Array.from({ length: 7 }, (_, i) =>
    cel({
      id: 'fin_' + i,
      phase: 'travel',
      map: 'forge_blade',
      frames: 1,
      rotation: -63,
      lifetime: 0.834,
      time: i * 0.043,
      size: 0.977 - (i % 2) * 0.239,
      velocity: [0, 0.263, 0],
      sizeOverLifetime: bloom,
      order: 0,
    }),
  ),
  blast({ id: 'contact', phase: 'impact', size: 1.62, lifetime: 0.669 }),
  jet({ id: 'torch', phase: 'impact', size: 1.31, lifetime: 1.219, order: 2 }),
  part({
    id: 'pool',
    phase: 'hold',
    size: [0.069, 0.139],
    shape: sphere(0.16),
    rate: 47,
    lifetime: 0.689,
    speed: 0.862,
    velocity: [-0.301, 1.028, 0],
    gravity: 1.43,
    color: ink('#ff8239'),
    sizeOverLifetime: implode,
    render: streak(0.194, 3, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'beam/solar_rake',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 73,
  duration: 2.213,
  phases: phases(
    ['anticipation', 0.376],
    ['travel', 0.677],
    ['impact', 0.975],
    ['hold', 1.481],
    ['dissipation', 2.213],
  ),
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
