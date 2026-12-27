// An open lotus drifts on a notched pad. Dew flickers at its edge and rings widen where bubbles touch the pond.
import { cel, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  drift,
  fade,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({ id: 'lotus', phase: 'loop', map: 'grove_lily', frames: 24, ground: true, size: 2.18, lifetime: 3.2 }),
  ...ring(4, (a, i) =>
    at(
      radial(a, 0.86, 0.009),
      part({
        id: 'surface_' + i,
        phase: 'loop',
        size: 1.55,
        lifetime: 1.63,
        color: fade('#45c8cf', '#2a91bc'),
        sizeOverLifetime: out,
        render: flat('ring_hard', -2),
      }),
      i * 0.79,
    ),
  ),
  ...ring(4, (a, i) =>
    at(
      radial(a, 0.736, 0.02),
      part({
        id: 'dew_' + i,
        phase: 'loop',
        count: 3,
        size: [0.06, 0.175],
        speed: 0.14,
        lifetime: 1.17,
        shape: sphere(0.09),
        velocity: [0, 0.38, 0],
        gravity: 0.51,
        color: solid('#befff4'),
        sizeOverLifetime: glint,
        render: paint('disc', 2),
      }),
      i * 0.79,
    ),
  ),
  part({
    id: 'midges',
    phase: 'loop',
    count: 0,
    rate: 5.7,
    size: [0.067, 0.161],
    shape: circle(0.86),
    noise: drift(0.32),
    lifetime: 1.43,
    velocity: [0, 0.51, 0],
    color: ink('#ffcf62'),
    sizeOverLifetime: glint,
    render: paint('star', 2),
  }),
];
export default defineEffect({
  id: 'environment_loop/pond_lily',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 69,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
