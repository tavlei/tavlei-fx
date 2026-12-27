// A small race car runs through a start gate below a checkered sign.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('trip_race_pit', period, 3.079),
  ...clockwork(
    'joint',
    'trip_race_pit_joint',
    period,
    69,
    (u, a) => ({ p: [0.809 * Math.sin(2 * a), 0.371 - 0.953, 0.336], spin: [0, 0, 1.013 * Math.cos(4 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.866, -0.163], period, 0.393, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/race_pit',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 798,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
