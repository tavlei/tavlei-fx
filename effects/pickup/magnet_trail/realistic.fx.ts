// Loose doubloons arc inward at different speeds. A tiny glint marks each arrival at the centre.
import { descent } from '../../../spec/src/skyfall';
import { thread, nib, haze } from '../../../spec/src/channel';
import { reward, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, solid, phases, part, at, stable, radial, ring, colors } from '../../../spec/src/layers';
const core: Vec3 = [0, 0.971, 0.198],
  sun = fade('#fff6b4', '#ffac26');
const emitters: Emitter[] = [
  ...ring(9, (a, i) => {
    const from = radial(a, 1.465, 0.25 + Math.abs(Math.sin(2 * a)) * 0.439);
    const t = i * 0.11,
      life = 0.553 + 0.079 * (i % 3),
      g = 12.38;
    const v = descent(from, core, life, g);
    return [
      ...at(
        from,
        part({
          id: 'coin_' + i,
          phase: 'anticipation',
          rotation3d: [i * 17 - 41, -39 + i * 11, i * 39],
          lifetime: life,
          velocity: v,
          gravity: g,
          size: 0.29 + 0.021 * (i % 4),
          color: solid('#ffedd4'),
          render: reward('crown_coin', 2),
        }),
        t,
      ),
      ...thread('tail_' + i, from, core, 0.049, life, sun, {
        time: t,
        tail: 0.51,
        stretch: 0.047,
        rise: (g * life * life) / 8,
      }),
      ...nib('hit_' + i, core, 0.467, 0.269, sun, {
        time: stable((t + life - 0.04) % 1.176),
        phase: t + life - 0.04 > 1.176 ? 'release' : 'anticipation',
        texture: sprite('pit_star'),
      }),
    ];
  }),
  ...haze('heat', core, 1.565, 1.362, { time: 0.381, tint: '#483024' }),
  ...nib('arrival', core, 1.631, 0.643, sun, { phase: 'release', time: 0.21 }),
  ...foil('spray', 'release', core, 0.491, 0.178, 0.705, 35, sun, 0.139),
];
export default defineEffect({
  id: 'pickup/magnet_trail',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 80,
  duration: 2.119,
  phases: phases(['anticipation', 1.176], ['release', 1.777], ['dissipation', 2.119]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
