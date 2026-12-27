// A trip hammer falls twice on a bar of hot metal. Hammer blows throw sparks past the anvil while smoke rises from the stone chimney.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue, lamplight, weld } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...plot('forge_shop', period, 3.038),
  ...clockwork('hammer', 'tilt_hammer', period, 60, (u) => ({
    p: [0.459, -0.197, 0.014],
    spin: [-59 * Math.max(0, Math.min(1, (u % 0.5) / 0.32, (0.455 - (u % 0.5)) / 0.137)), 0, 0],
  })),
  ...puffs(
    'stove',
    [-0.317, -0.443, 0.461],
    0.06,
    period,
    0.539,
    [0.34, 0.493, 0.053],
    [0.111, 0.28],
    swell('#ef3a12', '#ea6f13'),
    glow(1.571, 3),
    { rate: 13, noise: 0.209 },
  ),
  ...weld('first', [0.452, -0.389, 0.766], 1.351, 27),
  ...weld('second', [0.452, -0.389, 0.766], 2.851, 29),
  ...flue('flue', [-0.554, 1.044, 0.071], period, 1.031, -0.278, true),
  ...lamplight('forge', [-0.555, -0.476, 0.551], period, 1.423, pulseTone('#ef2811', '#ff9611', 0.526, 0.823)),
  ...puffs(
    'kindling',
    [-0.548, -0.453, 0.59],
    0.073,
    period,
    0.681,
    [0.169, 0.658, 0.093],
    [0.021, 0.07],
    swell('#ffe878', '#ff5415'),
    glow(2.061, 3),
    { rate: 12, count: 3, speed: [0.068, 0.439] },
  ),
];
export default defineEffect({
  id: 'environment_loop/smithy',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
