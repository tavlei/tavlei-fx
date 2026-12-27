// A hexagonal relay synchronizes six lamps with a rushing honeycomb of optical signals.
import { nib } from '../../../spec/src/channel';
import { motePath } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, phases, ring, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#ff661f',
  fire = '#fff491';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('swarm', period, ink, fire, 1.192, 0.14),
  ...ring(6, (a, i) =>
    nib('relay_' + i, [1.18 * Math.cos(a), 0.14 + 1.18 * Math.sin(a), 0.244], 0.717, 0.589, light, {
      phase: 'loop',
      time: i * 0.4,
      texture: sprite('pit_star'),
    }),
  ),
  ...motePath(
    'packet',
    period,
    28,
    (a) => [0.497 * Math.cos(a * 2), 0.14 + 0.363 * Math.sin(3 * a), 0.262],
    light,
    0.174,
    0.367,
  ),
];
export default defineEffect({
  id: 'portal/hive_relay',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.189,
  phases: phases(['loop', 2.4], ['outro', 3.189]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
