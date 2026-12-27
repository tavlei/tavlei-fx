// A ruby bottle arcs over the target, scatters glass and lights two small tongues of fire.
import { fracture, stamp, plume } from '../../../spec/src/debris';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#e32a21',
  fire = '#ffdd4b',
  flight = 1.15;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.31, ink, fire),
  ...shot('bottle', flight, 0.593, (u) => [6, -17, 355 * u - 47]),
  ...contrail(flight, ink, fire, 0.097),
  fracture('glass', 29, 1.525, 1.66, [0.039, 0.173], fade('#ffeabd', '#f53641'), 'facet_chips'),
  stamp('puddle', 'pit_splash', 1.522, light, 1.233),
  ...[-1, 1].map((s, i) =>
    plume('tongue_' + i, 'smoke_billow', swell(fire, ink), 1.044 + 0.204 * i, 0.887, i * 0.191, [
      s * 0.393,
      0.987,
      0.036,
    ]),
  ),
  detonate('fire', 1.864, 0.37, ink, fire, { mask: 'pit_star' }),
];
export default defineEffect({
  id: 'projectile/volatile_flask',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.74,
  phases: phases(['anticipation', 0.31], ['travel', 1.46], ['impact', 1.776], ['dissipation', 2.74]),
  motion: { kind: 'arc', height: 0.878 },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
