// A star-tipped compass marker bobs above its destination. Three guide chevrons point toward the waypoint.
import { cel, out } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, solid, flat, phases, part, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.25, 0],
    cel({
      id: 'pin',
      phase: 'loop',
      map: 'astro_beacon',
      frames: 24,
      size: 0.91,
      lifetime: 2.4,
      order: 3,
      sizeOverLifetime: [
        [0, 0.92],
        [0.24, 1.05],
        [0.5, 0.92],
        [0.74, 1.05],
        [1, 0.92],
      ],
    }),
  ),
  ...Array.from({ length: 3 }, (_, i) =>
    [-1, 1].flatMap((s) =>
      stroke(
        'chevron_' + i + '_' + (s + 1),
        'loop',
        [s * 0.175, -0.18 - i * 0.16, 0],
        [0, -0.279 - i * 0.16, 0],
        0.046,
        1.47,
        gradient([0, '#f6b044', 0.2], [0.28, '#fff5c0', 1], [1, '#ffb434', 0.18]),
        { order: 1, anchor: 'source', time: i * 0.24, texture: 'disc' },
      ),
    ),
  ).flat(),
  part({
    id: 'base',
    phase: 'loop',
    lifetime: 2.4,
    size: 0.89,
    color: solid('#3ad6d1'),
    render: flat('ring_hard', 0),
  }),
  part({
    id: 'echo',
    phase: 'loop',
    lifetime: 2.4,
    size: 1.43,
    sizeOverLifetime: out,
    color: gradient([0, '#8bd8df', 0], [0.18, '#92fff3', 0.81], [1, '#6ec5db', 0]),
    render: flat('ring_hard', -1),
  }),
];
export default defineEffect({
  id: 'world_ui/north_star',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point', 'unit'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 68,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
