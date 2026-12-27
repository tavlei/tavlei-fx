// Each falling bead raises a ripple where it touches. The first drops germinate water lilies on the wet ground.
import { inks, haze } from '../../../spec/src/channel';
import { dais } from '../../../spec/src/summoning';
import { dew, shimmer } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, radial, tau, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...dais(2.921, 2.236, swell('#54c578', '#1a645f'), 'gate_silt'),
  ...haze('cloud', [0, 1.947, -0.258], 2.337, 1.428, { tint: '#306854', gain: 0.448 }),
  ...ring(22, (a, i) => {
    const step = (i * 7) % 22,
      r = [0.417, 1.113, 0.862, 1.281, 0.924, 0.716][i % 6]!,
      pos = radial((step * tau) / 22, r, 0.045);
    return dew(
      String(i),
      [pos[0] - 0.115, 1.826 + 0.147 * Math.cos(3 * a), pos[2]],
      pos,
      0.482 + 0.048 * Math.sin(a),
      0.046 * i,
      swell('#eff9bb', '#61eba7'),
      fade('#c0ef75', '#3bf8e5'),
      i < 9,
    );
  }),
  ...ring(9, (a, i) =>
    shimmer(
      'pollen_' + i,
      'anticipation',
      radial((((i * 7) % 22) * tau) / 22, [0.417, 1.113, 0.862, 1.281, 0.924, 0.716][i % 6]!, 0.227),
      0.256,
      5,
      0.748,
      0.284,
      fade('#fffac4', '#a2f583'),
      0.546 + i * 0.046,
      0.645,
    ),
  ),
];
export default defineEffect({
  id: 'heal/rain',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['point'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.311,
  phases: phases(['anticipation', 1.159], ['impact', 1.763], ['linger', 2.076], ['dissipation', 2.311]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    water: inks(emitters, {
      fall: swell('#d2feff', '#24b9ec'),
      pools: fade('#86eeff', '#3b6ed4'),
      lilies: fade('#9fe4ff', '#4971ef'),
      support: swell('#3b99e1', '#204baf'),
      pollen: fade('#fffdec', '#48d9ff'),
      cloud: swell('#345983', '#0e418c', 0.485),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
