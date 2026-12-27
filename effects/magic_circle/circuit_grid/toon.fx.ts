// Amber currents race down four banks of traces to a central chip. Each pulse lifts a new relay from the floor.
import { cel, bands, pop, glint, white, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  paint,
  streak,
  taper,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'traces',
    phase: 'loop',
    map: 'coil_pcb',
    frames: 24,
    cycles: 2,
    lifetime: 2.88,
    size: 3.23,
    ground: true,
    order: -2,
  }),
  ...ring(4, (a, i) =>
    at(
      radial(a, 0.81, 0.07),
      part({
        id: 'relay_' + i,
        phase: 'loop',
        size: 0.52,
        lifetime: 0.927,
        sizeOverLifetime: pop,
        velocity: [0, 0.521, 0],
        gravity: 0.89,
        color: white,
        render: taper(0.267, 0.267, 0.822, { file: 'textures/toon/coil_block.png' }, 0, 4),
      }),
      i * 0.72,
    ),
  ),
  ...ring(4, (a, i) =>
    at(
      radial(a, 1.17, 0.13),
      part({
        id: 'transmit_' + i,
        phase: 'loop',
        size: 0.154,
        count: 5,
        shape: sphere(0.09),
        speed: 0.147,
        lifetime: 1.11,
        velocity: radial(a, -1.03, 0.33),
        color: ink('#fff489'),
        sizeOverLifetime: glint,
        render: paint('disc', 1),
      }),
      i * 0.72,
    ),
  ),
  part({
    id: 'uplink',
    phase: 'loop',
    count: 0,
    rate: 8.39,
    size: 0.125,
    lifetime: 1.13,
    velocity: [0, 1.17, 0],
    shape: circle(0.107),
    sizeOverLifetime: glint,
    color: bands([0, '#2cdbca'], [0.58, '#ffce6b']),
    render: streak(0.122, 3, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'magic_circle/circuit_grid',
  style: 'toon',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'basic',
    perf: 'pc',
  },
  seed: 71,
  duration: 2.88,
  phases: phases(['loop', 2.88]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
  rigView: 'elevated',
});
