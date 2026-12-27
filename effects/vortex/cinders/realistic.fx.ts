// Low whirl of twisted braziers and cinders burning at three different heights.
import { puffs } from '../../../spec/src/habitat';
import { lamplight } from '../../../spec/src/machinery';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, solid, paint, phases, colors } from '../../../spec/src/layers';
const period = 1.8,
  ink = '#a72a16',
  fire = '#ffb033';
const emitters: Emitter[] = [
  ...eddy('cinders', period, ink, fire, -6, 4, -1, 1.105, 0.032, 0.036),
  ...driftRing(period, 24, 0.683, 0.168, 0.704, 0.47, ink, fire, -2, true),
  ...puffs(
    'mist',
    [0, -0.427, 0],
    0.507,
    period,
    1.036,
    [0.027, 0.984, 0.043],
    [0.45592, 1.112],
    swell('#ff7a2c', ink, 0.832),
    paint(sprite('smoke_wisp'), -1, 1.177),
    { rate: 14, sheet, turn: [-93, 103], noise: 0.135 },
  ),
  ...lamplight('centre', [0, -0.231, 0.017], period, 1.036, solid(fire, 0.64), 0),
];
export default defineEffect({
  id: 'vortex/cinders',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 2.78,
  phases: phases(['intro', 0.3], ['loop', 2.1], ['outro', 2.78]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
