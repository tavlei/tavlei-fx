// A striped ore tumbler rolls above a conveyor between angled steel supports.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.85;
const emitters: Emitter[] = [
  ...plot('post_ore_separator', period, 3.079),
  ...clockwork(
    'joint',
    'post_ore_separator_joint',
    period,
    57,
    (u, a) => ({ p: [0, 1.338 - 0.953, 0], spin: [-360 * u, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.853, 0.494, 0.314], period, 0.399, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/ore_separator',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 626,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
