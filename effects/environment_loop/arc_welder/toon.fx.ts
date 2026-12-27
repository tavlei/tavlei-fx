// An intermittent arc jumps between opposed welding heads, showering the joint in bouncing orange sparks.
import { cel, bands, implode, white } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, streak, taper, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) => [
    ...at(
      [s * 0.85, -0.411, 0],
      part({
        id: 'terminal_' + (s + 1),
        phase: 'loop',
        lifetime: 2.72,
        size: 0.742,
        color: white,
        rotation3d: [0, 45, 14 * s],
        render: taper(0.335, 0.247, 1.01, { file: 'textures/toon/coil_block.png' }, 0, 6),
      }),
    ),
    ...at(
      [s * 0.683, 0.23, 0],
      cel({
        id: 'cap_' + (s + 1),
        phase: 'loop',
        map: 'coil_plate',
        frames: 1,
        lifetime: 2.72,
        size: 0.49,
        order: 2,
      }),
    ),
  ]),
  ...at(
    [0, 0.208, 0],
    cel({
      id: 'arc',
      phase: 'loop',
      map: 'coil_bolt',
      frames: 24,
      size: 1.421,
      lifetime: 2.72,
      cycles: 5,
      color: bands([0, '#ffffff'], [0.39, '#8650f8', 0.46], [0.48, '#ffffff'], [0.78, '#ffffff', 0.1]),
      order: 1,
    }),
  ),
  ...[0.11, 0.318, 0.58, 1.376, 1.648, 1.874].flatMap((time, i) =>
    at(
      [0.643 * (i % 2 ? 1 : -1), 0.212, 0],
      part({
        id: 'pool_' + i,
        phase: 'loop',
        count: 13,
        size: [0.057, 0.142],
        lifetime: [0.54, 0.973],
        velocity: [i % 2 ? -0.483 : 0.483, 0.968, 0],
        shape: sphere(0.097),
        speed: [0.476, 1.237],
        gravity: 4.52,
        collision: bounce,
        color: bands([0, '#fff3a3'], [0.32, '#ffb344'], [0.66, '#eb592f']),
        sizeOverLifetime: implode,
        render: streak(0.15, 3, 1, 'streak'),
      }),
      time,
    ),
  ),
];
export default defineEffect({
  id: 'environment_loop/arc_welder',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 71,
  duration: 2.72,
  phases: phases(['loop', 2.72]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
