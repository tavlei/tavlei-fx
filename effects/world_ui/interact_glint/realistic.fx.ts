// A key floats within reach. A travelling highlight traces the teeth, pauses on the grip and glances off the green stone.
import { thread, nib } from '../../../spec/src/channel';
import { mantle } from '../../../spec/src/remedies';
import { suit, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.635;
const emitters: Emitter[] = [
  suit('gate_key', period, 1.308, [4, -18, -26], '#fffbe6', 1.041),
  skin('burnish', period, 1.862, pulseTone('#613822', '#96692a', 0.529, 0.619)),
  ...thread('glance', [-0.343, -0.637, 0.117], [0.269, 0.584, 0.156], 0.079, 0.722, swell('#fff8b3', '#eeb234'), {
    phase: 'loop',
    time: 0.453,
    count: 3,
    spread: 0.062,
    stretch: 0.116,
  }),
  ...nib('cross', [0.199, 0.342, 0.191], 1.486, 0.72, swell('#fffdea', '#bbffc8'), {
    phase: 'loop',
    time: 1.024,
    texture: sprite('spring_glint'),
    intensity: 1.862,
  }),
  ...nib('bit', [-0.221, -0.687, 0.148], 0.782, 0.41, fade('#fff8ea', '#ffd081'), { phase: 'loop', time: 0.342 }),
  ...mantle(
    'idle',
    4,
    0.891,
    0.181,
    0.531,
    [0, 0.124, 0],
    swell('#fff0ca', '#ffb573'),
    glow(1.281, 3, sprite('spring_glint')),
  ),
];
export default defineEffect({
  id: 'world_ui/interact_glint',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.635,
  phases: phases(['loop', 2.635]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
