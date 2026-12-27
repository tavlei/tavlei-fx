// Two signals precede a bed of iron spikes. The points burst through nine recessed sockets, pause at full height, then slide back.
import { stage, solidify } from '../../../spec/src/summoning';
import { plot } from '../../../spec/src/machinery';
import { beats, grit, hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#ef651c'),

  ...plot('trap_slab', period, 2.981, 0.972, 0, -0.963, 0.973),
  ...Array.from({ length: 9 }, (_, i) => {
    const x = ((i % 3) - 1) * 0.664,
      z = (Math.floor(i / 3) - 1) * 0.664;
    return stage(
      'needle_' + i,
      'iron_teeth',
      [x, -0.659, z],
      0.871 + 0.033 * (i % 3),
      1.712,
      i === 4 ? 1.278 : 0.954,
      {
        phase: 'loop',
        order: 2,
        spin: [0, 17 * i, 0],
        hue: solidify('#eef7ff', 0.083, 0.844),
        gain: 1.181,
        curve: [
          [0, 0.011],
          [0.163, 1.092],
          [0.257, 1],
          [0.654, 1],
          [1, 0.023],
        ],
      },
    );
  }).flat(),
  ...ring(
    4,
    (a, i) => beats('alarm_' + i, radial(a, 1.241, -0.593), period, 2, swell('#fff3a9', '#f64813'), 0.741, 0.098),
    0.125,
  ),
  ...grit('shock', [0, -0.639, 0.28], 0.924, 0.754),
  ...grit('click', [0.146, -0.63, -0.338], 2.29, 0.533),
];
export default defineEffect({
  id: 'zone/spike_plate',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
