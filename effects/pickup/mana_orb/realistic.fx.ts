// A bubble rises and sinks inside a pair of ripples. On pickup a second pearl arcs into the player.
import { thread, nib, haze } from '../../../spec/src/channel';
import { pickupLight, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  drift,
  gradient,
  fade,
  swell,
  solid,
  paint,
  glow,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const blue = swell('#72eeff', '#158de2'),
  glitter = fade('#daffff', '#6be8ff');
const emitters: Emitter[] = [
  ...pickupLight(2.4, 1.711, gradient([0, '#79faff', 0.68], [0.52, '#5fdfff', 1], [1, '#79faff', 0.68])),
  ...haze('silt', [0, 0.112, -0.181], 1.933, 2.503, { phase: 'loop', tint: '#163b59' }),
  part({
    id: 'pearl',
    phase: 'loop',
    size: 1.257,
    lifetime: 2.408,
    velocity: [0, 0.344, 0],
    gravity: 0.2866,
    color: solid('#65dbea'),
    render: paint(sprite('scribe_globe'), 1, 1.83),
  }),
  part({
    id: 'film',
    phase: 'loop',
    size: 1.598,
    rotation: 87,
    lifetime: 2.408,
    velocity: [0, 0.344, 0],
    gravity: 0.2866,
    color: blue,
    render: glow(1.291, 2, sprite('scribe_crescent')),
  }),
  part({
    id: 'shoal',
    phase: 'loop',
    count: 26,
    rate: 23,
    shape: sphere(0.723),
    velocity: [0, 0.313, 0],
    noise: drift(0.46),
    size: [0.018, 0.062],
    lifetime: [0.67, 1.244],
    color: glitter,
    render: glow(1.76, 3),
  }),
  ...thread('return', [0, 0.111, 0.19], [0.94, 0.53, 0.414], 0.176, 0.658, glitter, {
    phase: 'proc',
    tail: 0.664,
    stretch: 0.041,
    rise: 0.417,
  }),
  ...nib('splash', [0.94, 0.53, 0.415], 1.057, 0.347, glitter, { phase: 'proc', time: 0.622 }),
  ...foil('foam', 'proc', [0.93, 0.52, 0.391], 0.153, 0.221, 0.317, 13, glitter, 0.604),
];
export default defineEffect({
  id: 'pickup/mana_orb',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 80,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.06]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
