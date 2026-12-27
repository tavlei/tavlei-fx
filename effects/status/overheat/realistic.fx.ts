// Twin exhaust stacks pump alternating clouds of steam. The hot grille flashes and both safety valves open on a damage tick.
import { suit, answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  drift,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 2.16;
const emitters: Emitter[] = [
  suit('pressure_vent', period, 1.236, [0, 14, 0]),
  skin('back', period, 2.174, pulseTone('#63301b', '#8c2417', 0.593, 0.953)),
  ...ring(2, (a, i) => {
    const x = i ? 0.366 : -0.366;
    return Array.from({ length: 6 }, (_, k) =>
      at(
        [x, 0.67, 0.028],
        part({
          id: 'steam_' + i + '_' + k,
          phase: 'loop',
          lifetime: 0.831,
          count: 2,
          shape: sphere(0.073),
          velocity: [i ? 0.241 : -0.267, 0.887, 0],
          noise: drift(0.091),
          size: [0.44, 0.716],
          textureSheet: sheet,
          rotation: [-8, 12],
          color: swell('#ffdcac', '#d7d4d1', 0.92),
          render: paint(sprite('smoke_column_b'), 3),
        }),
        k * 0.36 + i * 0.092,
      ),
    ).flat();
  }),
  ...at(
    [0.142, -0.04, 0.311],
    part({
      id: 'grille',
      phase: 'loop',
      lifetime: period,
      size: 1.267,
      color: pulseTone('#ff491e', '#ff7210', 0.29, 0.867),
      render: glow(1.159, 3, sprite('scribe_halo')),
    }),
  ),
  ...ring(2, (a, i) =>
    at(
      [i ? 0.366 : -0.366, 0.652, 0],
      part({
        id: 'vent_' + i,
        phase: 'proc',
        anchor: 'source',
        lifetime: 0.786,
        count: 5,
        shape: sphere(0.05),
        size: [0.553, 0.849],
        velocity: [i ? 0.737 : -0.746, 1.051, 0],
        gravity: 1.263,
        noise: drift(0.111),
        textureSheet: sheet,
        color: fade('#fff9d9', '#afb1bd'),
        render: paint(sprite('smoke_wisp'), 4),
      }),
    ),
  ),
  ...answer('heat', [0, 0.093, 0.28], 1.632, 0.38, '#ffefa2', '#ff480d'),
  eject('fuse', 0.44, 28, 0.675, 0.119, 1.062, [0, 0.684, 0.12], 1.268, fade('#ffd74a', '#ff3c12'), {
    ...streak(0.164, 5, 1.413),
    blend: 'additive',
  }),
];
export default defineEffect({
  id: 'status/overheat',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.16,
  phases: phases(['loop', 2.16], ['proc', 0.932]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
