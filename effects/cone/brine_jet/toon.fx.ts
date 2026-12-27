// A pressure nozzle releases a short fan of brine. The outer droplets curve to the ground as the central jet sputters out.
import { cel, bands, implode, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, paint, flat, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'intake',
    phase: 'anticipation',
    map: 'tide_lace',
    frames: 24,
    size: 0.78,
    lifetime: 0.269,
    sizeOverLifetime: implode,
  }),
  ...Array.from({ length: 7 }, (_, i) =>
    part({
      id: 'stream_' + i,
      phase: 'release',
      aim: true,
      count: 1,
      rate: 38,
      shape: sphere(0.033),
      speed: 0.164,
      velocity: [2.715, 1.221 + (i - 3) * 0.41, (i - 3) * 0.374],
      gravity: 4.307,
      lifetime: 0.646,
      size: 0.153 + (i % 2) * 0.049,
      sizeOverLifetime: [
        [0, 0.46],
        [0.48, 0.97],
        [0.633, 1.046],
        [1, 0.092],
      ],
      color: bands([0, '#f7ffff'], [0.16, i % 2 ? '#21c4de' : '#1592ca'], [0.73, '#74ece4']),
      render: paint('disc', i % 2),
    }),
  ),
  cel({
    id: 'spritz',
    phase: 'release',
    map: 'tide_drop',
    frames: 1,
    aim: true,
    rate: 46,
    shape: sphere(0.192),
    size: [0.116, 0.298],
    speed: [0.623, 1.103],
    velocity: [2.51, 1.194, 0],
    gravity: 3.18,
    lifetime: 0.612,
    rotation: -67,
    sizeOverLifetime: implode,
    order: 3,
  }),
  part({
    id: 'flash',
    phase: 'release',
    anchor: 'target',
    time: 0.459,
    size: 1.51,
    lifetime: 0.586,
    sizeOverLifetime: out,
    color: ink('#2199b8'),
    render: flat('ring_hard', -1),
  }),
];
export default defineEffect({
  id: 'cone/brine_jet',
  style: 'toon',
  taxonomy: {
    role: 'cone',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 72,
  duration: 1.629,
  phases: phases(['anticipation', 0.233], ['release', 0.94], ['dissipation', 1.629]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
