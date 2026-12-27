// Eight smaller warning circles appear in an irregular shower. Each counts down to its own short, sharp eruption.
import { meter24, decal, targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, sheet, fade, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const delay = 1.751;
const marks: Vec3[] = [
  [-1.13, -0.601, 0.927],
  [0.185, 0.046, 0.914],
  [0.982, -0.84, 0.697],
  [-0.519, 0.748, 0.829],
  [1.143, 0.539, 0.804],
  [-0.296, -1.127, 0.812],
  [-1.308, 0.26, 0.533],
  [0.424, 0.968, 0.684],
];
const emitters: Emitter[] = [
  ...marks.flatMap(([x, z, wide], i) => {
    const t = 0.086 * i,
      life = delay - 0.396 - t * 0.456,
      pos: Vec3 = [x, 0.031, z];
    return [
      ...at(pos, decal('base_' + i, 'telegraph', 'sign_zone', wide * 1.092, life, solid('#6b1f24'), -2), t),
      ...at(
        pos,
        decal('ring_' + i, 'telegraph', 'sign_zone', wide, life, solid('#ff8148'), 0, { gain: 1.527 }),
        t,
      ),
      ...at(
        pos,
        decal('dial_' + i, 'telegraph', 'sign_sector', wide, life, solid('#ffd66b'), 1, {
          sheet: meter24(),
          gain: 1.434,
        }),
        t,
      ),
      ...at(
        pos,
        part({
          id: 'ash_' + i,
          phase: 'telegraph',
          lifetime: 0.553,
          size: wide * 1.135,
          color: fade('#ff823e', '#7f352c'),
          velocity: [0, 0.817, 0],
          textureSheet: sheet,
          render: paint(sprite('smoke_billow'), 2, 1.712),
        }),
        t + life - 0.017,
      ),
      ...targetSpark(
        'crown_' + i,
        [x, 0.126, z],
        9,
        0.119,
        0.691,
        0.451,
        fade('#fff198', '#ff6e32'),
        t + life - 0.036,
        'telegraph',
      ),
    ];
  }),
];
export default defineEffect({
  id: 'telegraph/scatter',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.563,
  phases: phases(['telegraph', 1.751], ['impact', 2.0389999999999997], ['dissipation', 2.563]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
});
