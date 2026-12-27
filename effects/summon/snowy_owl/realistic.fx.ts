// A snowy owl lifts through blue frost with three beats of its wings. Falling ice crystals trace the tips as it turns to face the caster.
import { shimmer } from '../../../spec/src/remedies';
import { flight, calling, shore, plumeFan } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#339bf2',
  fire = '#bdefff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'scribe_circle', 2.553, 0.547),

  ...plumeFan(13, light, 0.547, 1.121),
  ...flight('owl', 3, (t, a) => [
    0.227 * Math.cos(0.762 * a),
    0.049 + Math.min(t * 3, 1) * 0.679 + 0.111 * Math.cos(3 * a),
    0.038 + 0.128 * Math.sin(a * 0.73),
  ]),
  ...ring(6, (_, i) =>
    shimmer(
      'ice_' + i,
      'release',
      [i % 2 ? 1.119 : -0.937, 1.443, 0.099],
      0.221,
      13,
      0.671,
      0.154,
      swell(fire, ink),
      0.16 + i * 0.203,
      -0.422,
      'snow_flake',
    ),
  ),
  ...shore('takeoff', [0, 0.048, 0], light, 0.147),
];
export default defineEffect({
  id: 'summon/snowy_owl',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.473,
  phases: phases(['anticipation', 0.547], ['release', 2.251], ['dissipation', 2.473]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
