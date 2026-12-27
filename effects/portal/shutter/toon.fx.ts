// A mechanical iris opens onto a turbine. Fasteners trace a second rim as the shutter changes direction.
import { cel, bands, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'aperture', phase: 'loop', map: 'coil_hatch', frames: 24, lifetime: 3.31, size: 2.78, order: 2 }),
  cel({
    id: 'turbine',
    phase: 'loop',
    map: 'coil_rotor',
    frames: 24,
    cycles: 3,
    lifetime: 3.31,
    size: 1.471,
    order: -2,
  }),
  ...ring(10, (a, i) =>
    at(
      [stable(1.312 * Math.cos(a)), stable(1.312 * Math.sin(a)), -0.09],
      cel({
        id: 'teeth_' + i,
        phase: 'loop',
        map: 'coil_plate',
        frames: 1,
        lifetime: 3.31,
        size: 0.254,
        rotation: i * 36,
        order: 1,
      }),
    ),
  ),
  ...ring(10, (a, i) =>
    at(
      [stable(1.326 * Math.cos(a)), stable(1.326 * Math.sin(a)), 0],
      part({
        id: 'strobe_' + i,
        phase: 'loop',
        size: 0.324,
        lifetime: 0.648,
        sizeOverLifetime: glint,
        color: solid('#fff9bc'),
        render: paint('star', 3),
      }),
      i * 0.321,
    ),
  ),
  part({
    id: 'discharge',
    phase: 'loop',
    bursts: [{ count: 32, time: 1.4 }],
    size: [0.089, 0.156],
    shape: sphere(0.15),
    speed: [0.41, 0.82],
    velocity: [0, 0, 1.122],
    lifetime: 1.093,
    color: bands([0, '#fff491'], [0.37, '#53f7e3'], [0.72, '#8a65ea']),
    sizeOverLifetime: glint,
    render: paint('disc', 4),
  }),
];
export default defineEffect({
  id: 'portal/shutter',
  style: 'toon',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'game_changer', perf: 'pc' },
  seed: 71,
  duration: 3.31,
  phases: phases(['loop', 3.31]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
