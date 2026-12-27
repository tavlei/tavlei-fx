// Three gimbals spin around the core of a homing orb, then split apart on contact and ricochet into the air.
import { cel, implode, glint, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, drift, solid, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'spinup',
    phase: 'anticipation',
    map: 'coil_gyro',
    frames: 24,
    size: 0.858,
    lifetime: 0.29,
    sizeOverLifetime: [
      [0, 0.098],
      [0.61, 1.065],
      [1, 0.938],
    ],
  }),
  cel({
    id: 'gimbals',
    phase: 'travel',
    map: 'coil_gyro',
    frames: 24,
    cycles: 3,
    space: 'local',
    size: 0.935,
    lifetime: 0.919,
    order: 3,
  }),
  ...[-1, 0, 1].map((s) =>
    part({
      id: 'tracer_' + (s + 1),
      phase: 'travel',
      rate: 40,
      size: 0.116,
      lifetime: 0.521,
      velocity: [-0.082, s * 0.511, 0],
      sizeOverLifetime: implode,
      color: solid(['#fe926c', '#bb58e1', '#34ead0'][s + 1]!),
      render: paint('disc', 1),
    }),
  ),
  flash('breach_rim', 'impact', 1.539, 0.234, '#6442af', 2),
  flash('breach', 'impact', 1.067, 0.228, '#ffce78', 3),
  ...[-1, 0, 1].map((s) =>
    part({
      id: 'hoop_' + (s + 1),
      phase: 'impact',
      size: 0.525,
      lifetime: 0.744,
      velocity: [s * 0.918, 1.711 + (s === 0 ? 0.815 : 0), s * 0.221],
      gravity: 5.22,
      collision: bounce,
      sizeOverLifetime: implode,
      color: ink(['#fd894a', '#9249fa', '#34ddcf'][s + 1]!),
      render: paint('ring_hard', 2),
    }),
  ),
  part({
    id: 'stardust',
    phase: 'impact',
    shape: sphere(0.157),
    speed: [0.54, 1.43],
    count: 26,
    size: [0.096, 0.197],
    lifetime: [0.529, 0.82],
    noise: drift(0.19),
    color: ink('#ffc065'),
    sizeOverLifetime: glint,
    render: paint('star', 1),
  }),
];
export default defineEffect({
  id: 'projectile/gyroscope',
  style: 'toon',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 71,
  duration: 2.08,
  phases: phases(['anticipation', 0.28], ['travel', 1.19], ['impact', 1.41], ['dissipation', 2.08]),
  motion: { kind: 'homing', height: 0.37 },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
