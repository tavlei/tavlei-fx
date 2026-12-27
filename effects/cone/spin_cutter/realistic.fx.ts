// A spray of steel teeth follows three spinning cutting wheels.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('spin_cutter', 2.08, ['#e6ffff', '#a1bcd4', '#474159'], {
    core: 'thread',
    detail: 'rock_grit',
    angle: 14,
    lift: 0.357,
    life: 0.853,
    gravity: 1.527,
    lanes: 3,
    width: 0.473,
    particle: 0.167,
    shape: 'wave',
    payload: 'cutting_disc',
  }),
];
export default defineEffect({
  id: 'cone/spin_cutter',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 720,
  duration: 2.08,
  phases: phases(['loop', 2.08]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
