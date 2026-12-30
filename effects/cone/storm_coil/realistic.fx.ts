// A rotating current of electrical forks stirs the air around a spinning conductor.
import { breath } from '../../../spec/src/breath';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...breath('storm_coil', 1.69, ['#ecffff', '#739aff', '#352689'], {
    core: 'thread',
    detail: 'season_bolt',
    angle: 12,
    lift: 0.274,
    life: 0.781,
    gravity: 0.38,
    lanes: 6,
    width: 0.748,
    particle: 0.543,
    shape: 'drill',
    payload: 'shot_bolas',
  }),
];
export default defineEffect({
  id: 'cone/storm_coil',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 717,
  duration: 1.69,
  phases: phases(['loop', 1.69]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
