// A lion cub appears under a disk of copper rays. Its mane flashes, its forepaws land and a circle of sparks rolls outward.
import { thread } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { vortexTrail } from '../../../spec/src/summoning';
import { companion, calling, pawprint } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const ink = '#fb5a0d',
  fire = '#ffe482';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'scribe_circle', 2.883, 0.581),

  ...ring(2, (_, i) =>
    vortexTrail('summon_' + i, 'anticipation', 0.5 * i, 1.287, 0.163, 1.163, 1.151, 0.559, 0.676, light, {
      steps: 22,
      width: 0.086,
    }),
  ),
  ...companion('lion', 'sun_lion', (u, a) => ({
    p: [0.093 * Math.sin(a), 0.031 + 0.399 * Math.max(0, Math.sin(1.541 * a)), -0.382 + 0.669 * u],
    rot: [-6 * Math.sin(1.574 * a), -17 + 25 * Math.sin(a), 0],
  })),
  ...rays('sun', 'release', [0, 1.237, -0.387], 21, 1.461, 0.073, 1.194, swell(fire, ink), 0.187),
  ...pawprint('clap', [0, 0.042, 0.281], 0.581, ink),
  ...ring(14, (a, i) =>
    thread('ember_' + i, radial(a, 0.541, 0.27), radial(a, 1.592, 0.131), 0.063, 0.614, light, {
      phase: 'release',
      time: 0.681 + i * 0.017,
      stretch: 0.097,
      rise: 0.471,
      count: 3,
      spread: 0.044,
    }),
  ),
];
export default defineEffect({
  id: 'summon/sun_lion',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.507,
  phases: phases(['anticipation', 0.581], ['release', 2.285], ['dissipation', 2.507]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
