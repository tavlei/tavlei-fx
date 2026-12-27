// Twin boundaries compress a hazard band while the centre stays safe. A short wall of sparks rises over the band at contact.
import { decal, warning, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  fade,
  solid,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const delay = 1.873;
const emitters: Emitter[] = [
  ...warning('sign_donut', 3.369, delay),
  decal('edge', 'telegraph', 'sign_range', 3.392, delay, solid('#ffc977'), 1),
  decal('safe', 'telegraph', 'sign_range', 1.391, delay, solid('#ffdfad'), 2),
  ...ring(16, (a, i) =>
    targetSpark(
      'rise_' + i,
      radial(a, 1.121, 0.151),
      6,
      0.124,
      0.349,
      0.576,
      fade('#fff1a3', '#f74427'),
      0.03 + 0.069 * Math.sin(2 * a) ** 2,
    ),
  ),
  ...ring(10, (a, i) =>
    at(
      radial(a, 1.042, 0.063),
      part({
        id: 'flare_' + i,
        phase: 'impact',
        size: 0.473,
        lifetime: 0.467,
        textureSheet: sheet,
        color: fade('#ff9343', '#b62b19'),
        velocity: [0, 0.386, 0],
        render: paint(sprite('smoke_wisp'), 1, 1.632),
      }),
    ),
  ),
];
export default defineEffect({
  id: 'telegraph/donut',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.685,
  phases: phases(['telegraph', 1.873], ['impact', 2.161], ['dissipation', 2.685]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
