// A pale segmented dial fills clockwise beneath the caster. A tiny comet runs ahead of the remaining arc, then a flash marks the end of the cooldown.
import { nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { meter24, decal } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, solid, phases, at, radial, ring, colors } from '../../../spec/src/layers';
const period = 3.124;
const emitters: Emitter[] = [
  ...at(
    [0, -0.953, 0],
    decal('shadow', 'loop', 'sign_range', 2.794, period, solid('#163251'), -3, { gain: 0.748 }),
  ),
  ...at(
    [0, -0.938, 0],
    decal('rim', 'loop', 'sign_range', 2.716, period, pulseTone('#295583', '#54a8e3', 0.71, 0.94), -1),
  ),
  ...at(
    [0, -0.922, 0],
    decal('dial', 'loop', 'sign_sector', 2.634, period, solid('#66e9ff'), 2, { sheet: meter24(), gain: 1.498 }),
  ),
  ...ring(24, (a, i) =>
    nib('pin_' + i, radial(a - Math.PI * 0.5, 1.037, -0.866), 0.462, 0.264, fade('#fdffff', '#3189ff'), {
      time: (period * i) / 24,
      phase: 'loop',
      texture: sprite('spring_glint'),
    }),
  ),
  ...nib('ready', [0, -0.858, -0.969], 1.192, 0.379, swell('#d8ffff', '#45f6df'), {
    time: period - 0.354,
    phase: 'loop',
  }),
];
export default defineEffect({
  id: 'world_ui/cooldown_ring',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['unit'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 3.124,
  phases: phases(['loop', 3.124]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
