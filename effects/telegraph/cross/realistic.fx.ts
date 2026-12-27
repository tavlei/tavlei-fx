// The four arms fill in step. Flashes start at the crossing, then chase one another toward the four tips.
import { thread, bindPoint } from '../../../spec/src/channel';
import { decal, warning, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, solid, glow, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const delay = 1.581;
const emitters: Emitter[] = [
  ...bindPoint('target', [
    ...warning('sign_cross', 3.303, delay, 0),
    decal('axis', 'telegraph', 'sign_zone', 0.852, delay, solid('#ffda84'), 1),
    ...ring(4, (a, i) => [
      ...thread('surge_' + i, [0, 0.062, 0], radial(a, 1.344, 0.083), 0.09, 0.311, fade('#ffef83', '#f7541e'), {
        time: i * 0.033,
        phase: 'impact',
        count: 7,
        spread: 0.106,
        stretch: 0.097,
      }),
      ...targetSpark(
        'tip_' + i,
        radial(a, 1.347, 0.081),
        8,
        0.156,
        0.633,
        0.346,
        fade('#fffac7', '#df3b19'),
        0.231 + i * 0.028,
        'impact',
      ),
    ]),
    ...at(
      [0, 0.277, 0],
      part({
        id: 'lance',
        phase: 'impact',
        lifetime: 0.372,
        size: 1.483,
        color: fade('#ffcd85', '#ff3428'),
        render: glow(1.431, 3, sprite('spring_glint')),
      }),
    ),
  ]),
];
export default defineEffect({
  id: 'telegraph/cross',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.393,
  phases: phases(['telegraph', 1.581], ['impact', 1.942], ['dissipation', 2.393]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
