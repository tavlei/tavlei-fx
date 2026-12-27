// Two shifting triangles counterrotate under a floating potion. Green bubbles spill into the three corners and dissolve into vapour.
import { thread } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { clockwork } from '../../../spec/src/machinery';
import { sealFace } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#608715',
  fire = '#c4ff29';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('braid', period, ink, fire, { size: 3.473 }),

  ...clockwork(
    'elixir',
    'elixir',
    period,
    40,
    (_, a) => ({
      p: [0, -0.53 + 0.082 * Math.cos(a * 2), 0],
      spin: [0, 180 * Math.sin(a * 0.5), -18 * Math.sin(2 * a)],
      size: 0.911,
    }),
    { gain: 1.179, smooth: true },
  ),
  ...ring(3, (a, i) =>
    thread('pour_' + i, [0, -0.03, 0.034], radial(a, 1.191, -0.709), 0.112, 1.031, light, {
      phase: 'loop',
      time: i * 1.231,
      rise: 0.413,
      spread: 0.076,
      count: 13,
    }),
  ),
  ...puffs(
    'fumes',
    [0, -0.321, 0],
    0.414,
    period,
    1.193,
    [0.093, 0.617, 0.038],
    [0.081, 0.243],
    swell('#f7ff8a', '#83de21'),
    paint(sprite('poison_bubble'), 2, 1.367),
    { count: 2, rate: 19, noise: 0.139, speed: [0.084, 0.32] },
  ),
];
export default defineEffect({
  id: 'magic_circle/alchemist_braid',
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
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'elevated',
});
