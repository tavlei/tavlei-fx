// An eye opens at the source and sends rings of violet light toward the victim. A pale spirit floats back along the fading tether.
import { cel, bands, pop, bloom, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'eye', phase: 'anticipation', map: 'dusk_eye', frames: 24, size: 1.091, lifetime: 1.883, order: 2 }),
  part({
    id: 'tether',
    phase: 'travel',
    size: 0.121,
    rate: 68,
    lifetime: 1.099,
    color: bands([0, '#ff60a4'], [0.27, '#843fc2'], [0.73, '#3a2b7c']),
    sizeOverLifetime: implode,
    render: paint('disc'),
  }),
  part({
    id: 'knots',
    phase: 'travel',
    size: 0.342,
    rate: 11.3,
    lifetime: 1.019,
    color: ink('#9168d8'),
    sizeOverLifetime: implode,
    render: paint('ring_hard', 1),
  }),
  cel({
    id: 'target',
    phase: 'impact',
    map: 'dusk_glyph',
    frames: 24,
    lifetime: 0.929,
    size: 1.124,
    order: 1,
    sizeOverLifetime: pop,
  }),
  cel({
    id: 'spirit',
    phase: 'impact',
    map: 'dusk_ghost',
    frames: 24,
    lifetime: 1.111,
    size: 0.83,
    aim: true,
    velocity: [-1.802, 1.066, 0],
    gravity: 1.885,
    sizeOverLifetime: bloom,
    order: 3,
  }),
  part({
    id: 'break',
    phase: 'impact',
    size: [0.089, 0.189],
    shape: sphere(0.19),
    count: 17,
    speed: 0.681,
    lifetime: 0.723,
    velocity: [0, 0.558, 0],
    noise: drift(0.244),
    sizeOverLifetime: glint,
    color: ink('#4fe8dd'),
    render: paint('star', 2),
  }),
];
export default defineEffect({
  id: 'beam/soul_thread',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 74,
  duration: 2.092,
  phases: phases(['anticipation', 0.266], ['travel', 0.912], ['impact', 1.255], ['dissipation', 2.092]),
  motion: { kind: 'straight' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
