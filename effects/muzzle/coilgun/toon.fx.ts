// A coil flashes white between two forked terminals, then the last charge spits a fan of miniature lightning branches.
import { cel, bands, pop, implode, out, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, streak, phases, part, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].map((s) =>
    cel({
      id: 'prong_' + (s + 1),
      phase: 'impact',
      map: 'coil_bolt',
      frames: 24,
      size: 1.21,
      rotation: s * 16,
      lifetime: 0.275,
      velocity: [1.74, s * 0.677, 0],
      sizeOverLifetime: pop,
      order: 3,
    }),
  ),
  ...stroke('arc', 'impact', [0, 0, 0], [1.56, 0, 0], 0.16, 0.137, solid('#fcfac9'), {
    texture: 'disc',
    order: 2,
  }),
  flash('tip', 'impact', 0.847, 0.198, '#ffbb45', 4),
  ...[-1, 1].map((s) =>
    part({
      id: 'spark_' + (s + 1),
      phase: 'impact',
      count: 14,
      lifetime: [0.196, 0.47],
      shape: sphere(0.086),
      speed: [0.48, 1.22],
      velocity: [2.139, s * 0.83, 0],
      gravity: 1.79,
      size: [0.05, 0.142],
      sizeOverLifetime: implode,
      color: bands([0, '#fff08d'], [0.54, '#17cbd1']),
      render: streak(0.072, 2, 1, 'streak'),
    }),
  ),
  part({
    id: 'decay',
    phase: 'impact',
    time: 0.109,
    size: 0.628,
    lifetime: 0.462,
    color: ink('#8259db'),
    sizeOverLifetime: out,
    render: paint('ring_hard'),
  }),
];
export default defineEffect({
  id: 'muzzle/coilgun',
  style: 'toon',
  taxonomy: {
    role: 'muzzle',
    attach: ['weapon', 'caster'],
    lifecycle: 'one_shot',
    intensity: 'basic',
    perf: 'pc',
  },
  seed: 71,
  duration: 0.612,
  phases: phases(['impact', 0.19], ['dissipation', 0.612]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
