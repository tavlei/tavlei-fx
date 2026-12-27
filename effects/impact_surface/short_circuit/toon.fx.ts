// Three successive shorts crawl over a circuit board. Copper fragments fly off the contacts and the embedded traces go dark.
import { cel, bands, pop, implode, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  bounce,
  fade,
  solid,
  paint,
  streak,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'pads',
    phase: 'impact',
    map: 'coil_pcb',
    frames: 24,
    ground: true,
    lifetime: 1.092,
    size: 1.71,
    color: fade('#ffffff', '#835e7d'),
    order: -1,
  }),
  ...ring(5, (a, i) =>
    at(
      radial(a, 0.42, 0.116),
      cel({
        id: 'voltage_' + i,
        phase: 'impact',
        map: 'coil_bolt',
        frames: 24,
        rotation: i * 72,
        size: 1.127,
        lifetime: 0.399,
        order: 2,
        sizeOverLifetime: pop,
      }),
      0.038 * i,
    ),
  ),
  part({
    id: 'fault',
    phase: 'impact',
    bursts: [
      { time: 0, count: 1 },
      { time: 0.113, count: 1 },
      { time: 0.203, count: 1 },
    ],
    size: [0.706, 1.33],
    lifetime: 0.148,
    color: solid('#ffffb6'),
    sizeOverLifetime: glint,
    render: paint('flash', 4),
  }),
  part({
    id: 'copper',
    phase: 'impact',
    shape: circle(0.309),
    count: 36,
    speed: [0.635, 1.63],
    size: [0.074, 0.123],
    velocity: [0, 2.111, 0],
    gravity: 5.467,
    lifetime: [0.432, 0.892],
    collision: bounce,
    color: bands([0, '#fff59a'], [0.25, '#ff9b43'], [0.63, '#d64a31']),
    sizeOverLifetime: implode,
    render: streak(0.087, 3, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'impact_surface/short_circuit',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 71,
  duration: 1.123,
  phases: phases(['impact', 0.226], ['linger', 0.64], ['dissipation', 1.123]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  rigView: 'elevated',
});
