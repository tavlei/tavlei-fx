// A pair of spiral shadows opens into a gold-eyed bat. Its hinged wings beat faster as it swoops across the violet seal.
import { thread, nib } from '../../../spec/src/channel';
import { vortexTrail } from '../../../spec/src/summoning';
import { flight, calling } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#8038eb',
  fire = '#ffadf7';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'gate_silt', 2.469, 0.61),

  ...ring(2, (_, i) =>
    vortexTrail(
      'wind_' + i,
      'anticipation',
      0.32 + i * 0.5,
      1.267,
      0.132,
      0.789,
      0.596,
      0.58,
      0.574,
      swell('#9d4deb', '#7843e0'),
      { width: 0.099, steps: 18 },
    ),
  ),
  ...flight('bat', 5, (u, a) => [
    0.346 * Math.sin(a * 1.021),
    0.568 + 0.463 * Math.sin(0.91 * a) + 0.131 * Math.cos(5 * a),
    -0.347 * Math.cos(a),
  ]),
  ...ring(14, (a, i) =>
    thread(
      'fly_' + i,
      [0.101, 0.662, 0],
      [1.344 * Math.cos(a), 1.188 + 0.673 * Math.sin(a), 0.336 * Math.cos(3 * a)],
      0.069,
      0.534,
      light,
      { phase: 'release', time: 0.671 + i * 0.029, rise: 0.299, count: 2, spread: 0.098, stretch: 0.075 },
    ),
  ),
  ...nib('moon', [-0.731, 1.656, -0.257], 0.972, 1.298, swell('#fff4ab', '#c989ff'), {
    phase: 'release',
    time: 0.209,
    order: -1,
    texture: sprite('scribe_crescent'),
  }),
];
export default defineEffect({
  id: 'summon/moon_bat',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.536,
  phases: phases(['anticipation', 0.61], ['release', 2.314], ['dissipation', 2.536]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
