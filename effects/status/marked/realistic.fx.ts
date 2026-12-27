// A watchful red mark hangs above the target while a dim vertical glimmer marks the body. The outer reticle snaps shut when the mark is refreshed.
import { mantle } from '../../../spec/src/remedies';
import { answer, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, glow, phases, part, at, colors } from '../../../spec/src/layers';
const period = 2.256;
const emitters: Emitter[] = [
  skin('body', period, 1.766, pulseTone('#53303b', '#834448', 0.361, 0.564)),
  ...at(
    [0, 0.807, 0],
    part({
      id: 'back',
      phase: 'loop',
      lifetime: period,
      size: 1.379,
      color: solid('#2d1d2c', 0.947),
      render: paint(sprite('scribe_halo'), -1),
    }),
  ),
  ...at(
    [0, 0.807, 0.024],
    part({
      id: 'scope',
      phase: 'loop',
      lifetime: period,
      size: 1.267,
      color: pulseTone('#fa4b38', '#ff794d', 0.933, 1),
      render: paint(sprite('condition_eye'), 2, 1.376),
    }),
  ),
  ...at(
    [0, 0.807, 0.075],
    part({
      id: 'laser',
      phase: 'loop',
      lifetime: period,
      size: 0.814,
      color: pulseTone('#ff4721', '#fff5cd', 0.364, 0.991),
      render: glow(1.594, 4, sprite('spring_glint')),
    }),
  ),
  ...mantle('chaff', 13, 0.874, 0.07, 0.446, [0, 0.426, 0], swell('#fd866d', '#cf3b22'), glow(1.116), {
    curl: 0.108,
  }),
  ...at(
    [0, 0.807, 0.081],
    part({
      id: 'lock',
      phase: 'proc',
      anchor: 'source',
      lifetime: 0.478,
      size: 1.331,
      color: fade('#fff6c4', '#e93923'),
      sizeOverLifetime: [
        [0, 1.726],
        [0.431, 0.913],
        [0.613, 1.073],
        [1, 1],
      ],
      render: glow(1.553, 5, sprite('condition_eye')),
    }),
  ),
  ...answer('twitch', [0, 0.813, 0.147], 1.659, 0.371, '#fffce4', '#ff4817', 'optic_lens', 0.181),
];
export default defineEffect({
  id: 'status/marked',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.256,
  phases: phases(['loop', 2.256], ['proc', 0.708]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
