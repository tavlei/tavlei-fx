// Violet bats dive among night-blooming flowers. A trail of tiny amber specks glimmers between the blossoms.
import { cel, bloom, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, drift, paint, flat, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 0, 1].flatMap((s) =>
    at(
      [s * 0.721, -0.382 + Math.abs(s) * 0.128, s * 0.077],
      cel({
        id: 'flower_' + (s + 1),
        phase: 'loop',
        map: 'dusk_orchid',
        frames: 24,
        lifetime: 3.716,
        cycles: s + 2,
        size: s === 0 ? 1.237 : 0.839,
        order: 0,
      }),
    ),
  ),
  ...Array.from({ length: 9 }, (_, i) => {
    const s = i % 2 ? -1 : 1;
    return at(
      [s * 0.836, 0.283 + (i % 3) * 0.124, 0.11],
      cel({
        id: 'fly_' + i,
        phase: 'loop',
        map: 'dusk_bat',
        frames: 24,
        cycles: 4 + (i % 2),
        lifetime: 1.731,
        velocity: [-s * 0.936, 0.996 - (i % 3) * 0.194, 0],
        gravity: 1.013,
        noise: drift(0.23),
        rotation: s * 27,
        size: 0.531 + (i % 3) * 0.115,
        order: 2,
        sizeOverLifetime: bloom,
      }),
      i * 0.389,
    );
  }).flat(),
  part({
    id: 'pollen',
    phase: 'loop',
    count: 0,
    rate: 21.21,
    size: [0.063, 0.146],
    shape: circle(0.97),
    velocity: [0, 0.43, 0],
    noise: drift(0.263),
    lifetime: 1.413,
    color: ink('#ffcb58'),
    sizeOverLifetime: glint,
    render: paint('star', 1),
  }),
];
export default defineEffect({
  id: 'environment_loop/dusk_roost',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 74,
  duration: 3.716,
  phases: phases(['loop', 3.716]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
