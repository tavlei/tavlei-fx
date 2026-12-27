// A tight pompom of white seeds releases in two ripples. Parachutes turn and float out along a warm breeze.
import { cel, pop, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  stable,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...ring(18, (a, i) =>
    at(
      [stable(0.42 * Math.cos(a)), stable(0.48 + 0.42 * Math.sin(a)), 0],
      cel({
        id: 'head_' + i,
        anchor: 'target',
        phase: 'anticipation',
        map: 'grove_parachute',
        frames: 24,
        rotation: -90 - i * 20,
        size: 0.42,
        lifetime: 0.42,
        sizeOverLifetime: [
          [0, 0.26],
          [0.25, 1],
          [0.99, 0.9],
          [1, 0.04],
        ],
      }),
    ),
  ),
  ...at(
    [0, 0.42, 0],
    part({
      id: 'stem',
      phase: 'anticipation',
      anchor: 'target',
      size: 0.67,
      lifetime: 0.523,
      color: solid('#ecad48'),
      sizeOverLifetime: pop,
      render: paint('disc', -1),
    }),
  ),
  ...ring(18, (a, i) =>
    at(
      [0, 0.44, 0],
      cel({
        id: 'pappus_' + i,
        phase: 'impact',
        map: 'grove_parachute',
        frames: 24,
        cycles: 2,
        size: 0.347 + (i % 4) * 0.091,
        lifetime: 1.54 + (i % 3) * 0.12,
        velocity: radial(a, 0.87 + (i % 2) * 0.14, 0.31 + (i % 5) * 0.183),
        gravity: 0.65,
        noise: drift(0.147, 0.86),
        rotation: ((i % 5) - 2) * 13,
        sizeOverLifetime: [
          [0, 0.25],
          [0.11, 1.11],
          [0.83, 0.92],
          [1, 0.11],
        ],
        order: 2,
      }),
      (i % 2) * 0.22,
    ),
  ),
  part({
    id: 'breeze',
    phase: 'impact',
    size: 2.84,
    lifetime: 0.66,
    color: ink('#b04c47'),
    sizeOverLifetime: out,
    render: flat('ring_hard', -2),
  }),
  part({
    id: 'tufts',
    phase: 'impact',
    shape: sphere(0.15),
    speed: [0.63, 1.17],
    velocity: [0, 0.61, 0],
    lifetime: [0.78, 1.31],
    size: [0.05, 0.12],
    count: 28,
    color: ink('#ffce69'),
    sizeOverLifetime: glint,
    render: paint('disc', 1),
  }),
];
export default defineEffect({
  id: 'nova/dandelion',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 69,
  duration: 2.49,
  phases: phases(['anticipation', 0.42], ['impact', 0.91], ['dissipation', 2.49]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
