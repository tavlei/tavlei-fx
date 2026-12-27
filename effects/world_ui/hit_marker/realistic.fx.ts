// Four copper ticks punch in, recoil and shrink. A brief glint crosses the centre and sparks leap diagonally from all four gaps.
import { thread, nib, haze } from '../../../spec/src/channel';
import { decal } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Curve } from '../../../spec/src/fxir';
import { fade, phases, at, ring, colors } from '../../../spec/src/layers';
const curve: Curve = [
  [0, 1.481],
  [0.186, 0.832],
  [0.497, 1],
  [0.746, 0.87],
  [1, 0.266],
];
const emitters: Emitter[] = [
  ...haze('under', [0, 1, -0.134], 1.776, 0.496, { tint: '#471b26', gain: 0.88 }),
  ...at(
    [0, 1, 0],
    decal('rim', 'anticipation', 'sign_tick', 1.636, 0.507, fade('#672c2b', '#390d21'), 0, {
      bill: true,
      scale: curve,
      gain: 0.853,
    }),
  ),
  ...at(
    [0, 1, 0.023],
    decal('cross', 'anticipation', 'sign_tick', 1.547, 0.467, fade('#fffcee', '#ff6941'), 2, {
      bill: true,
      scale: curve,
      gain: 1.257,
    }),
  ),
  ...nib('hit', [0, 1, 0.074], 1.116, 0.218, fade('#fffae0', '#f8ad58'), { time: 0.053 }),
  ...ring(4, (a, i) => {
    const t = a + Math.PI / 4;
    return thread(
      'ticks_' + i,
      [0.296 * Math.cos(t), 1 + 0.296 * Math.sin(t), 0],
      [0.964 * Math.cos(t), 1 + 0.964 * Math.sin(t), 0.147],
      0.053,
      0.247,
      fade('#fff8b6', '#ff8351'),
      { count: 3, spread: 0.075, stretch: 0.074, time: 0.126 },
    );
  }),
];
export default defineEffect({
  id: 'world_ui/hit_marker',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 0.651,
  phases: phases(['anticipation', 0.181], ['impact', 0.386], ['dissipation', 0.651]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
