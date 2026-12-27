// A curling breaker rolls over a line of rising coral. Foamy water spills to either side on impact.
import { cel, bands, bloom, implode } from '../../../spec/src/cels';
import { spray, surf, foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'breaker',
    phase: 'travel',
    map: 'tide_crest',
    size: 2.063,
    space: 'local',
    lifetime: 1.137,
    order: 3,
    sizeOverLifetime: [
      [0, 0.24],
      [0.29, 1.022],
      [0.9, 0.971],
      [1, 0.66],
    ],
  }),
  ...Array.from({ length: 6 }, (_, i) =>
    at(
      [0.325 * i, 0.113, ((i % 2) - 0.5) * 1.059],
      cel({
        id: 'reef_' + i,
        phase: 'travel',
        anchor: 'source',
        aim: true,
        map: 'tide_coral',
        frames: 24,
        size: 0.808,
        lifetime: 0.962,
        sizeOverLifetime: bloom,
        order: 0,
      }),
      i * 0.184,
    ),
  ).flat(),
  part({
    id: 'foam',
    phase: 'travel',
    count: 1,
    rate: 63,
    size: [0.086, 0.247],
    lifetime: 0.596,
    shape: circle(0.539),
    speed: 0.362,
    velocity: [0, 0.686, 0],
    gravity: 2.68,
    sizeOverLifetime: implode,
    color: bands([0, '#eefff8'], [0.43, '#4ed3d1'], [0.817, '#1968a7']),
    render: paint('disc', 2),
  }),
  surf({ id: 'break', phase: 'impact', radius: 0.368, height: 0.951, width: 0.374, lifetime: 0.721 }),
  spray({ id: 'seasalt', phase: 'impact', height: 0.728, speed: 1.01, size: 0.156, lifetime: 0.789, count: 36 }),
  foamRing({ id: 'last', phase: 'impact', size: 1.764, lifetime: 0.984 }),
];
export default defineEffect({
  id: 'line_wave/reef_break',
  style: 'toon',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 72,
  duration: 2.18,
  phases: phases(['travel', 1.133], ['impact', 1.462], ['dissipation', 2.18]),
  motion: { kind: 'straight' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
