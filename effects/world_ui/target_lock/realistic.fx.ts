// Four square corners narrow over a bullseye. The sight flashes when the jaws meet and holds its new radius until release.
import { nib, haze, bindPoint } from '../../../spec/src/channel';
import { decal, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, fade, phases, at, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...haze('shadow', [0, 0.976, -0.137], 2.144, 1.379, { tint: '#542632', gain: 0.784 }),
    ...at(
      [0, 0.97, 0],
      decal(
        'corners',
        'anticipation',
        'sign_lock',
        1.436,
        1.472,
        gradient(
          [0, '#ffb497', 0],
          [0.191, '#ff643c', 1],
          [0.326, '#ffedb1', 1],
          [0.457, '#ff6b41', 1],
          [0.793, '#f44426', 1],
          [1, '#ec3e21', 0],
        ),
        2,
        {
          bill: true,
          scale: [
            [0, 2.057],
            [0.161, 1.571],
            [0.322, 0.924],
            [0.412, 1.05],
            [0.482, 1],
            [0.819, 1],
            [1, 1.17],
          ],
          gain: 1.652,
        },
      ),
    ),
    ...at(
      [0, 0.97, 0.029],
      decal('target', 'impact', 'condition_eye', 0.861, 0.909, fade('#fff3b2', '#ff4222'), 3, {
        bill: true,
        gain: 1.529,
      }),
    ),
    ...nib('shutter', [0, 0.969, 0.042], 1.816, 0.349, fade('#fffedc', '#ff5615'), {
      time: 0.446,
      intensity: 1.248,
    }),
    ...ring(4, (a, i) =>
      targetSpark(
        'clip_' + i,
        [0.61 * Math.cos(a + 0.785), 0.966 + 0.61 * Math.sin(a + 0.785), 0.053],
        6,
        0.083,
        0.593,
        0.333,
        fade('#fff6c4', '#ff7b2c'),
        0,
      ),
    ),
  ]),
];
export default defineEffect({
  id: 'world_ui/target_lock',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 1.648,
  phases: phases(['anticipation', 0.525], ['impact', 0.921], ['hold', 1.189], ['dissipation', 1.648]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
