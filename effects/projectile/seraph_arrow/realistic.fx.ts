// Twin winglets flash on a sun arrow. Three crossed shafts of light climb out of its impact.
import { spray } from '../../../spec/src/debris';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, tau, colors } from '../../../spec/src/layers';
const ink = '#ff8b41',
  fire = '#fff7cf',
  flight = 0.8;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.263, ink, fire),
  ...shot('seraph', flight, 0.667, (u) => [8 * Math.sin(tau * u), -12, 16 - 32 * u]),
  ...contrail(flight, ink, fire, 0.097),
  ...[-1, 0, 1].map((s, i) =>
    detonate('sun_' + i, 1.81, 0.643, ink, fire, {
      delay: 0.083 * i,
      turn: s * 27,
      mask: 'optic_lens',
      rise: [0.3 * s, 0.884, 0],
    }),
  ),
  spray('glints', [-0.647, 1.12, 0], 1.338, 37, light, [0.256, 0.698], [0.05, 0.104]),
];
export default defineEffect({
  id: 'projectile/seraph_arrow',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.343,
  phases: phases(['anticipation', 0.263], ['travel', 1.063], ['impact', 1.379], ['dissipation', 2.343]),
  motion: { kind: 'arc', height: 0.284 },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
