// Three crooked lightning channels reach down from a bank of thunderclouds.
import { pulseTone } from '../../../spec/src/conditions';
import { lamplight } from '../../../spec/src/machinery';
import { horizon } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...horizon('cloud', 'cloud', [0, 0.808, -0.213], 3.278, period, 2, '#4f548b', 0.918, -5, 0, 1.243),
  ...horizon('rumble', 'cloud', [0.352, 0.912, -0.158], 2.749, period, 1, '#898aba', 0.813, -3, 0, 1.243),
  ...horizon('edge0', 'bolt', [-0.84, 0.059, 0.078], 1.793, period, 3, '#362695', 0.91, 0, 17, 1.243),
  ...horizon('arc0', 'bolt', [-0.84, 0.059, 0.086], 1.789, period, 3, '#8aeaff', 0.883, 2, 17, 1.578),
  ...horizon('edge1', 'bolt', [0, 0.059, 0.078], 2.288, period, 3, '#362695', 0.91, 0, 0, 1.243),
  ...horizon('arc1', 'bolt', [0, 0.059, 0.086], 2.281, period, 3, '#8aeaff', 0.883, 2, 0, 1.578),
  ...horizon('edge2', 'bolt', [0.84, 0.059, 0.078], 1.793, period, 3, '#362695', 0.91, 0, -17, 1.243),
  ...horizon('arc2', 'bolt', [0.84, 0.059, 0.086], 1.789, period, 3, '#8aeaff', 0.883, 2, -17, 1.578),
  ...lamplight('peak', [0, 0.549, 0.088], period, 1.56, pulseTone('#5f5ec7', '#b9efff', 0.391, 0.83), -1),
];
export default defineEffect({
  id: 'weather/forked_storm',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
