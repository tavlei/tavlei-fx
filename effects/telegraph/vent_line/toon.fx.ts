// Three molten vents flare in a fixed order between striped danger rails. The last spark signals which end will erupt first.
import { cel, glint } from '../../../spec/src/cels';
import { jet } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, flat, phases, part, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    stroke('side_' + (s + 1), 'loop', [-1.59, 0, s * 0.615], [1.59, 0, s * 0.615], 0.104, 2.84, solid('#e44d2e'), {
      anchor: 'source',
      texture: 'disc',
      order: -1,
    }),
  ),
  ...Array.from({ length: 3 }, (_, i) => [
    ...at(
      [1.039 * i - 1.039, 0.017, 0],
      cel({
        id: 'vent_' + i,
        phase: 'loop',
        map: 'forge_caldera',
        frames: 24,
        size: 1.124,
        lifetime: 2.84,
        cycles: i + 1,
        ground: true,
      }),
    ),
    ...at(
      [1.039 * i - 1.039, 0.31, 0],
      jet({ id: 'signal_' + i, phase: 'loop', anchor: 'source', size: 1.071, lifetime: 0.981, cycles: 1 }),
      i * 0.83,
    ),
  ]).flat(),
  ...Array.from({ length: 9 }, (_, i) =>
    [-1, 1].flatMap((s) =>
      stroke(
        'stripe_' + (s + 1) + '_' + i,
        'loop',
        [-1.571 + i * 0.364, 0, s * 0.539],
        [-1.431 + i * 0.364, 0, s * 0.712],
        0.092,
        2.84,
        solid('#ffe082'),
        { anchor: 'source', texture: 'disc', order: 2 },
      ),
    ),
  ).flat(),
  ...at(
    [-1.021, 0.164, 0],
    part({
      id: 'warning',
      phase: 'loop',
      size: 0.322,
      lifetime: 0.519,
      color: solid('#ffffb3'),
      sizeOverLifetime: glint,
      velocity: [0, 1.578, 0],
      render: paint('star', 3),
    }),
    2.227,
  ),
];
export default defineEffect({
  id: 'telegraph/vent_line',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 73,
  duration: 2.84,
  phases: phases(['loop', 2.84]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
