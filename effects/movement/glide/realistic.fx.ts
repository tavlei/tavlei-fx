// Two wake filaments trail the tips of a delta wing. Short streaks crossing its keel show the airspeed.
import { prop } from '../../../spec/src/skyfall';
import { thread, nib, inscription } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, phases, part, ring, colors } from '../../../spec/src/layers';
const air = fade('#e9f7ef', '#7399c0', 0.856),
  quiet = swell('#b3e4f5', '#6699b2', 0.732);
const emitters: Emitter[] = [
  part({
    id: 'canvas',
    phase: 'loop',
    size: 0.937,
    lifetime: 2.016,
    rotation3d: [12, -8, -9],
    color: solid('#fffaf1'),
    render: prop('canopy', 2, 1.138),
  }),
  ...[-1, 1].flatMap((s, j) => {
    const tip: Vec3 = [s * 1.319, -0.206 * s + 0.069, -0.43 + s * 0.169];
    const end: Vec3 = [s * 1.56, 0.057 - s * 0.217, -2.331];
    return [
      ...nib('tip_' + j, tip, 0.468, 1.82, quiet, { phase: 'loop', texture: sprite('pit_star') }),
      ...inscription(
        'vortex_' + j,
        [tip, [s * 1.338, 0.061 - s * 0.181, -1.179], end],
        0.192,
        0.33,
        1.714,
        quiet,
        { phase: 'loop', texture: sprite('pace_slip'), taper: 0.417 },
      ),
      ...Array.from({ length: 5 }, (_, i) =>
        thread('drift_' + j + '_' + i, tip, end, 0.042, 0.711, air, {
          phase: 'loop',
          count: 3,
          spread: 0.071,
          time: i * 0.393,
          tail: 0.312,
          wander: 0.162,
        }),
      ).flat(),
    ];
  }),
  ...ring(13, (a, i) => {
    const x = 1.349 * Math.cos(a),
      h = 0.369 * Math.sin(a);
    return thread('stream_' + i, [x, h, 1.416], [x + 0.029, h * 0.619, -1.838], 0.024, 0.774, air, {
      phase: 'loop',
      time: i * 0.139,
      count: 3,
      spread: 0.128,
      stretch: 0.217,
      intensity: 1.168,
    });
  }),
  ...foil('exit', 'outro', [0, 0, 0], 0.691, 0.124, 0.643, 16, air),
];
export default defineEffect({
  id: 'movement/glide',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 2.987,
  phases: phases(['intro', 0.237], ['loop', 2.237], ['outro', 2.987]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
