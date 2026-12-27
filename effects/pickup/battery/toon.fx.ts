// Four luminous cells refill in sequence. Picking up the pack drives out a flat shock and two curling sparks of current.
import { cel, bands, bloom, implode, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, streak, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'charge',
    phase: 'loop',
    map: 'coil_cell',
    frames: 24,
    lifetime: 2.08,
    size: 1.46,
    sizeOverLifetime: [
      [0, 0.95],
      [0.48, 1.083],
      [1, 0.95],
    ],
    order: 2,
  }),
  ...at(
    [0, -0.69, 0],
    cel({ id: 'socket', phase: 'loop', map: 'coil_hazard', frames: 1, lifetime: 2.08, size: 1.39, ground: true }),
  ),
  ...[-1, 1].flatMap((s) =>
    at(
      [0.46 * s, 0, -0.02],
      cel({
        id: 'cable_' + (s + 1),
        phase: 'loop',
        map: 'coil_bolt',
        frames: 24,
        lifetime: 0.817,
        rotation: 90,
        size: 0.72,
        sizeOverLifetime: glint,
        order: 1,
      }),
      s === 1 ? 1.02 : 0.085,
    ),
  ),
  part({
    id: 'surge',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.637,
    size: 2.71,
    color: ink('#f39e46'),
    sizeOverLifetime: out,
    render: flat('ring_hard', 1),
  }),
  ...[-1, 1].map((s) =>
    cel({
      id: 'snap_' + (s + 1),
      phase: 'proc',
      anchor: 'source',
      map: 'coil_bolt',
      frames: 24,
      size: 1.56,
      rotation: 51 * s,
      lifetime: 0.564,
      sizeOverLifetime: bloom,
      velocity: [0.885 * s, 0.453, 0],
      order: 3,
    }),
  ),
  part({
    id: 'ions',
    phase: 'proc',
    anchor: 'source',
    count: 27,
    shape: sphere(0.31),
    speed: [0.38, 1.271],
    size: [0.05, 0.153],
    lifetime: [0.44, 0.76],
    velocity: [0, 0.547, 0],
    color: bands([0, '#ffffb2'], [0.48, '#38cfcc']),
    sizeOverLifetime: implode,
    render: streak(0.137, 4, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'pickup/battery',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 71,
  duration: 2.08,
  phases: phases(['loop', 2.08], ['proc', 0.85]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
