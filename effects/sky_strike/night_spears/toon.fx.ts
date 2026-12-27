// Seven ink spears flash into view overhead, strike around a violet seal and leave a brief cage of pink light.
import { cel, bloom, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, paint, phases, part, at, stroke, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'trap',
    phase: 'telegraph',
    map: 'dusk_glyph',
    ground: true,
    frames: 24,
    size: 3.132,
    lifetime: 2.139,
    cycles: 3,
    sizeOverLifetime: bloom,
    order: -1,
  }),
  ...ring(7, (a, i) => [
    ...at(
      radial(a, 0.923, 2.639),
      cel({
        id: 'spear_' + i,
        phase: 'travel',
        anchor: 'target',
        map: 'dusk_thorn',
        frames: 1,
        size: 1.361,
        lifetime: 0.378,
        velocity: [0, -5.473, 0],
        rotation: 180,
        order: 2,
      }),
      i * 0.042,
    ),
    ...at(
      radial(a, 0.923, 0.519),
      cel({
        id: 'planted_' + i,
        phase: 'travel',
        anchor: 'target',
        map: 'dusk_thorn',
        frames: 1,
        size: 1.361,
        lifetime: 0.704,
        rotation: 180,
        order: 2,
        sizeOverLifetime: implode,
      }),
      0.357 + i * 0.042,
    ),
    ...stroke(
      'ray_' + i,
      'impact',
      radial(a, 0.923, 0.063),
      radial(a, 0.923, 1.911),
      0.069,
      0.633,
      ink('#f955a2'),
      { texture: 'disc', order: 1, time: i * 0.021 },
    ),
  ]),
  part({
    id: 'glitter',
    phase: 'impact',
    shape: circle(0.972),
    speed: 0.51,
    velocity: [0, 1.31, 0],
    size: 0.127,
    count: 39,
    lifetime: 0.81,
    color: ink('#b38afb'),
    sizeOverLifetime: glint,
    render: paint('star', 3),
  }),
];
export default defineEffect({
  id: 'sky_strike/night_spears',
  style: 'toon',
  taxonomy: {
    role: 'sky_strike',
    attach: ['point', 'area'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 74,
  duration: 2.23,
  phases: phases(['telegraph', 0.63], ['travel', 1.269], ['impact', 1.59], ['dissipation', 2.23]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
  rigView: 'elevated',
});
