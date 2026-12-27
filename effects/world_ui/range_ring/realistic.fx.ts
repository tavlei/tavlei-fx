// Twin survey rings define the exact casting radius. Eight bright ticks and a rotating pin keep the middle clear.
import { nib } from '../../../spec/src/channel';
import { figure } from '../../../spec/src/summoning';
import { pulseTone } from '../../../spec/src/conditions';
import { decal } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const period = 2.776;
const emitters: Emitter[] = [
  ...at([0, -0.955, 0], decal('dark', 'loop', 'sign_range', 3.383, period, solid('#133056'), -2)),
  ...at(
    [0, -0.934, 0],
    decal('guide', 'loop', 'sign_range', 3.291, period, pulseTone('#38b9ed', '#67e7ee', 0.91, 1), 1, {
      gain: 1.632,
    }),
  ),
  ...ring(16, (a, i) =>
    nib('tick_' + i, radial(a, 1.483, -0.922), 0.498, 0.491, swell('#feffff', '#56e9fb'), {
      phase: 'loop',
      time: (period * i) / 16,
      texture: sprite('spring_glint'),
    }),
  ),
  ...ring(8, (a, i) =>
    at(
      radial(a, 1.29, -0.921),
      part({
        id: 'index_' + i,
        phase: 'loop',
        lifetime: period,
        size: 0.177,
        rotation3d: [0, (-a * 180) / Math.PI, 0],
        color: solid('#bbfaff'),
        render: figure('astrolith', 1, 1.441),
      }),
    ),
  ),
];
export default defineEffect({
  id: 'world_ui/range_ring',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.776,
  phases: phases(['loop', 2.776]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
