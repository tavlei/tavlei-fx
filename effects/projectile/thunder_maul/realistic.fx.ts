// A turning maul with brass studs calls down a jagged discharge and a spray of sparks.
import { streamers, filings } from '../../../spec/src/voltage';
import { plume } from '../../../spec/src/debris';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#6597ff',
  fire = '#c9fbff',
  flight = 0.95;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.356, ink, fire),
  ...shot('gavel', flight, 0.647, (u) => [33, 6, 69 - 495 * u]),
  ...contrail(flight, ink, fire, 0.175),
  ...[-1, 1].flatMap((s, i) =>
    streamers(
      'fork_' + i,
      'impact',
      [0.393 * s, 1.411, 0.121],
      [0, -0.217, 0.133],
      0.113 * i,
      0.327,
      0.395,
      'target',
      i,
    ),
  ),
  filings('spray', 'impact', 34, 1.938, [-0.437, 1.51, 0.129], 0.748),
  plume('cloud', 'smoke_billow', swell(fire, ink), 1.457, 0.833, 0.069, [0.021, 0.2, 0.093]),
];
export default defineEffect({
  id: 'projectile/thunder_maul',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.586,
  phases: phases(['anticipation', 0.356], ['travel', 1.306], ['impact', 1.622], ['dissipation', 2.586]),
  motion: { kind: 'arc', height: 0.787 },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
