// A flock of dark birds bursts through a narrow band of violet vapour.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('raven_stream', 2.21, ['#e9dfff', '#9672e9', '#362255'], {
    core: 'smoke',
    detail: 'season_bat',
    angle: 19,
    lift: 0.377,
    life: 1.265,
    gravity: -0.566,
    lanes: 5,
    width: 0.943,
    particle: 0.414,
    shape: 'fork',
  }),
];
export default defineEffect({
  id: 'cone/raven_stream',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 714,
  duration: 2.21,
  phases: phases(['loop', 2.21]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
