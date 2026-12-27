// A golden eye opens between two eclipsing discs. The pupil tracks the horizon and snaps shut in a brief streak of magenta.
import { cel, bloom, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, solid, paint, phases, part, at, stroke, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 0.914, 0.684, 0],
      part({
        id: 'shade_' + (s + 1),
        phase: 'anticipation',
        lifetime: 1.187,
        size: 1.129,
        sizeOverLifetime: bloom,
        velocity: [-s * 0.742, 0, 0],
        color: solid('#2b1f48'),
        render: paint('disc', -2),
      }),
    ),
  ),
  ...at(
    [0, 0.684, 0],
    cel({
      id: 'eye',
      phase: 'anticipation',
      map: 'dusk_eye',
      frames: 24,
      lifetime: 1.112,
      size: 2.259,
      sizeOverLifetime: [
        [0, 0.11],
        [0.24, 1],
        [0.78, 0.994],
        [1, 0.199],
      ],
      order: 2,
    }),
  ),
  ...stroke('wink', 'release', [-1.329, 0.684, 0], [1.329, 0.684, 0], 0.128, 0.271, ink('#f83992'), {
    anchor: 'source',
    order: 2,
    texture: 'disc',
  }),
  ...at(
    [0, 0.694, 0],
    part({
      id: 'dots',
      phase: 'release',
      shape: sphere(0.273),
      count: 18,
      lifetime: 0.56,
      speed: [0.717, 1.638],
      size: [0.083, 0.211],
      sizeOverLifetime: glint,
      color: solid('#ffd869'),
      render: paint('star', 3),
    }),
  ),
];
export default defineEffect({
  id: 'cast/eclipsed_eye',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 74,
  duration: 1.73,
  phases: phases(['anticipation', 1.045], ['release', 1.307], ['dissipation', 1.73]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
