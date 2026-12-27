// A square lock of nested crystal plates opens in opposite directions. A blue key rises through the opening and settles as the diamonds align.
import { thread } from '../../../spec/src/channel';
import { clockwork } from '../../../spec/src/machinery';
import { beats } from '../../../spec/src/dungeon';
import { sealFace, motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#146feb',
  fire = '#8ad7ff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('prism', period, ink, fire, { size: 3.345, turn: 22 }),

  ...clockwork(
    'key',
    'gate_key',
    period,
    48,
    (_, a) => ({
      p: [0.062 * Math.sin(a), -0.522 + 0.227 * (1 - Math.cos(a)), 0],
      spin: [0, 26 * Math.sin(a), -19 + 8 * Math.cos(a)],
      size: 0.898,
    }),
    { smooth: true },
  ),
  ...ring(4, (a, i) =>
    thread('chain_' + i, radial(a, 1.434, -0.711), [0, 0.061, 0.079], 0.067, 0.737, light, {
      phase: 'loop',
      time: 0.836 * i,
      rise: 0.176,
      count: 5,
      spread: 0.024,
    }),
  ),
  ...motePath(
    'facet',
    period,
    32,
    (a) => radial(a, 1.08 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))), -0.599),
    light,
    0.236,
    0.631,
  ),
  ...beats('pulse', [0, 0.411, 0.188], period, 2, swell('#edffff', '#45bbff'), 0.844),
];
export default defineEffect({
  id: 'magic_circle/crystal_lock',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
  rigView: 'elevated',
});
