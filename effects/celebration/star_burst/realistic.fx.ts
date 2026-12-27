// A shell bursts into a spray of bevelled stars. Highlights twinkle at the top of their arcs.
import { inks, nib, haze } from '../../../spec/src/channel';
import { reward, rays, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { bounce, gradient, fade, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';
const glitter = fade('#fff7ba', '#ff8112'),
  bloom: Vec3 = [0, 1.088, 0];
const emitters: Emitter[] = [
  ...nib('fuse', bloom, 1.206, 0.402, glitter),
  ...haze('fog', bloom, 2.193, 1.343, { tint: '#47262d', time: 0.083 }),
  ...ring(10, (a, i) => {
    const v: Vec3 = [
      stable(Math.cos(a) * 1.216),
      stable(1.415 + Math.sin(a) * 1.758),
      stable(Math.cos(a * 2) * 0.48),
    ];
    return at(
      bloom,
      part({
        id: 'star_' + i,
        phase: 'release',
        rotation3d: [-28 + i * 7, 17 - i * 5, 11 + i * 28],
        velocity: v,
        gravity: 3.761,
        lifetime: 1.617 + 0.13 * (i % 3),
        size: 0.19 + 0.066 * (i % 4),
        color: gradient([0, '#fff7e4', 0.942], [0.65, '#ffcf99', 1], [1, '#f5792b', 0]),
        collision: bounce,
        render: reward('merit_star', 2, 1.25),
      }),
      0.018 * i,
    );
  }),
  ...rays('rays', 'release', bloom, 12, 1.417, 0.097, 0.531, glitter),
  ...foil('sparks', 'release', [0, 1.577, 0.127], 1.112, 0.311, 1.28, 69, glitter, 0.385),
  ...foil('fall', 'dissipation', [0, 1.292, 0.131], 0.898, 0.133, 1.36, 49, glitter, 0.185),
];
export default defineEffect({
  id: 'celebration/star_burst',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 80,
  duration: 2.686,
  phases: phases(['anticipation', 0.178], ['release', 0.947], ['dissipation', 2.686]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      fuse: fade('#ffe7ad', '#ad846b'),
      rays: fade('#f9f3fe', '#ffdca1'),
      sparks: fade('#fffbce', '#ffd381'),
      fall: fade('#ffffde', '#ecac78'),
    }),
  }),
  emitters,
});
