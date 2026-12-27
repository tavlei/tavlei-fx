// A short gold pointer drops onto a move order. Two cyan rings run out from its point of contact.
import { bindPoint } from '../../../spec/src/channel';
import { stage, solidify, vanishCoat } from '../../../spec/src/summoning';
import { decal, echoAt, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { bounce, fade, swell, flat, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...stage('pointer', 'sextant', [0, 1.472, 0], 0, 0.389, 1.064, {
      spin: [0, -9, 0],
      velocity: [0, -1.96, 0],
      gravity: 3.302,
      hue: solidify('#fffce8', 0.081, 0.956),
    }),
    ...stage('bounce', 'sextant', [0, 0.493, 0], 0, 0.797, 1.064, {
      phase: 'impact',
      spin: [0, -9, 0],
      velocity: [0, 0.815, 0],
      gravity: 2.12,
      hue: vanishCoat('#ffffee', 0.558),
      curve: [
        [0, 0.862],
        [0.134, 1.087],
        [0.361, 1],
        [0.683, 1],
        [1, 0.163],
      ],
    }),
    part({
      id: 'landing',
      phase: 'anticipation',
      lifetime: 1.349,
      size: 1.923,
      color: swell('#205259', '#173f67', 0.872),
      render: flat('soft_circle', -3),
    }),
    decal('pin', 'anticipation', 'sign_zone', 1.743, 1.151, swell('#4ce9ed', '#286ccc'), -1, { gain: 1.554 }),
    ...echoAt('first', [0, 0.026, 0], 2.961, 0.821, fade('#ffffef', '#46f3ff'), 'impact'),
    ...echoAt('second', [0, 0.032, 0], 2.316, 0.797, fade('#6cbdfd', '#396ee3'), 'impact', 0.148),
    ...targetSpark('hit', [0, 0.119, 0.035], 18, 0.187, 0.882, 0.489, fade('#d6ffff', '#4deaf9')),
  ]),
];
export default defineEffect({
  id: 'world_ui/move_order',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 1.539,
  phases: phases(['anticipation', 0.386], ['impact', 0.689], ['linger', 1.108], ['dissipation', 1.539]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
