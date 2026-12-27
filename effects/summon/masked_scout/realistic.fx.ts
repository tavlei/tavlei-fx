// A masked scout peeks out of a blue scan circle. A line of gold markers climbs its striped tail and a small key flickers into view.
import { nib } from '../../../spec/src/channel';
import { stage } from '../../../spec/src/summoning';
import { companion, calling, plumeFan } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#1c9ceb',
  fire = '#ffcc52';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'sign_range', 2.469, 0.512),

  ...plumeFan(12, light, 0.512, 1.055),
  ...companion('scout', 'bandit_kit', (t, a) => ({
    p: [-0.184, 0.046 + 0.097 * Math.sin(2 * a) ** 2, 0.036],
    rot: [0, -15 + 18 * Math.sin(a), 4 * Math.sin(a * 2)],
  })),
  ...stage('key', 'gate_key', [0.864, 0.846, 0.103], 0.686, 1.046, 0.529, {
    phase: 'release',
    spin: [0, 17, -16],
    velocity: [0, 0.32, 0.023],
  }),
  ...ring(7, (_, i) =>
    nib('beacon_' + i, [0.251 + 0.063 * i, 0.179 + 0.147 * i, 0.192], 0.303, 0.314, light, {
      phase: 'release',
      time: 0.273 + i * 0.088,
      texture: sprite('sky_sparkle'),
    }),
  ),
  ...nib('signal', [0.911, 1.217, 0.191], 0.866, 0.577, swell('#fff8ad', '#ff9014'), {
    phase: 'release',
    time: 0.828,
  }),
];
export default defineEffect({
  id: 'summon/masked_scout',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.438,
  phases: phases(['anticipation', 0.512], ['release', 2.216], ['dissipation', 2.438]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
