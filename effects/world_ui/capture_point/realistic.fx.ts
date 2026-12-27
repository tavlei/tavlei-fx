// A floating crystal changes sides. The four locks brighten in sequence as a lap of the dial turns amber into blue.
import { figure } from '../../../spec/src/summoning';
import { mantle } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { meter24, decal } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  gradient,
  swell,
  solid,
  glow,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...at([0, -0.948, 0], decal('base', 'loop', 'sign_zone', 2.989, period, solid('#403551', 0.942), -3)),
  ...at(
    [0, -0.943, 0],
    decal('inner', 'loop', 'sign_range', 2.793, period, pulseTone('#d89139', '#4e95e9', 0.751, 0.982), -1),
  ),
  ...at(
    [0, -0.923, 0],
    decal('progress', 'loop', 'sign_sector', 2.811, period, solid('#5ae5fd'), 1, {
      gain: 1.474,
      sheet: meter24(),
    }),
  ),
  part({
    id: 'core',
    phase: 'loop',
    lifetime: period,
    space: 'local',
    size: 1.183,
    rotation3d: [0, 15, 0],
    velocity: [0, 0.353, 0],
    gravity: 0.706 / period,
    color: gradient(
      [0, '#ffdca7', 1],
      [0.285, '#faf9ff', 1],
      [0.783, '#96ddff', 1],
      [0.938, '#def5ff', 1],
      [1, '#ffdca7', 1],
    ),
    render: figure('astrolith'),
  }),
  ...ring(4, (a, i) =>
    at(
      radial(a, 1.087, -0.848),
      part({
        id: 'lock_' + i,
        phase: 'loop',
        lifetime: 0.713,
        size: 0.936,
        color: swell('#ffdb9a', '#50e6fb'),
        render: glow(1.718, 3, sprite('spring_glint')),
      }),
      0.214 + (i * period) / 4,
    ),
  ),
  ...mantle('vapor', 13, 1.129, 0.122, 0.561, [0, 0.433, 0], swell('#ffd991', '#63baf6'), glow(1.49), {
    curl: 0.163,
  }),
];
export default defineEffect({
  id: 'world_ui/capture_point',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
