// A magic seal collapses into a flock of bats. The flock travels in a loose arc before converging on the exit mark.
import { cel, pop, implode, ink, flash } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'in',
    phase: 'anticipation',
    map: 'dusk_glyph',
    frames: 24,
    lifetime: 0.453,
    size: 1.46,
    sizeOverLifetime: implode,
  }),
  ...Array.from({ length: 11 }, (_, i) =>
    cel({
      id: 'bat_' + i,
      phase: 'travel',
      space: 'local',
      map: 'dusk_bat',
      frames: 24,
      cycles: 3 + (i % 2),
      rotation: ((i % 3) - 1) * 23,
      shape: sphere(0.536),
      speed: 0.096,
      noise: drift(0.293),
      size: 0.567 + (i % 4) * 0.122,
      lifetime: 0.842 - i * 0.009,
      sizeOverLifetime: [
        [0, 0.191],
        [0.183, 1],
        [0.763, 0.924],
        [1, 0.106],
      ],
      order: 1 + (i % 3),
    }),
  ),
  part({
    id: 'veil',
    phase: 'travel',
    size: 0.362,
    lifetime: 0.431,
    rate: 28,
    shape: sphere(0.27),
    speed: 0.199,
    color: ink('#47357c'),
    sizeOverLifetime: implode,
    render: paint('puff', -1),
  }),
  cel({
    id: 'out_mark',
    phase: 'impact',
    map: 'dusk_glyph',
    frames: 24,
    size: 1.529,
    lifetime: 0.748,
    rotation: 37,
    sizeOverLifetime: pop,
    order: 1,
  }),
  flash('disappear', 'impact', 1.041, 0.258, '#ff8cb5', 3),
];
export default defineEffect({
  id: 'teleport/bat_swarm',
  style: 'toon',
  taxonomy: {
    role: 'teleport',
    attach: ['unit', 'point'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 74,
  duration: 1.98,
  phases: phases(['anticipation', 0.397], ['travel', 1.189], ['impact', 1.543], ['dissipation', 1.98]),
  motion: { kind: 'arc', height: 0.36 },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
