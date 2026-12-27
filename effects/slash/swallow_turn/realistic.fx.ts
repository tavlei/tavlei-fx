// A rising wing whips up at the far end of its arc and cuts back past the wrist. White feathers drift after it.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, fade, paint, phases, part, colors } from '../../../spec/src/layers';
const life = 0.693,
  ink = '#31bdd0',
  edge = '#ecfffd';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.25, -0.357, 0], 0.1337, ink, edge),
    ...sweep('trace', 'swallow', life, ink, edge, { turn: 2, size: 3.279, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0.952, 1.214, 0.108], 0.2425, 153, ink, edge),
    ...nick('snap_1', [-0.459, 0.429, 0.108], 0.3645, 197, ink, edge),
    part({
      id: 'feathers',
      phase: 'impact',
      time: 0.26,
      velocity: [-0.662, 0.614, 0.011],
      speed: [0.217, 1.361],
      count: 19,
      shape: sphere(0.114),
      lifetime: 0.621,
      gravity: 2.97,
      rotation: [-188, 142],
      size: [0.08, 0.19],
      color: fade(edge, ink),
      render: paint(sprite('leaf_torn'), 3, 1.473),
    }),
  ]),
];
export default defineEffect({
  id: 'slash/swallow_turn',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.332,
  phases: phases(['anticipation', 0.1337], ['impact', 0.695], ['dissipation', 1.332]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
