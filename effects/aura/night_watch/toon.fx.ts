// Three pale sentinels watch the left, right and upper approaches. Their eyes open in sequence as a violet mark rotates below.
import { cel, bands, bloom, glint } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, drift, streak, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'seal',
    phase: 'loop',
    map: 'dusk_glyph',
    frames: 24,
    ground: true,
    size: 2.84,
    lifetime: 3.12,
    order: -1,
  }),
  ...[-1, 0, 1].flatMap((s) =>
    at(
      [s * 0.931, s === 0 ? 0.995 : 0.346, 0],
      cel({
        id: 'watch_' + (s + 1),
        phase: 'loop',
        map: 'dusk_eye',
        frames: 24,
        size: 1.096,
        lifetime: 2.019,
        sizeOverLifetime: bloom,
        rotation: s * -22,
        order: 1,
      }),
      (s + 1) * 0.991,
    ),
  ),
  ...[-1, 0, 1].flatMap((s) =>
    at(
      [s * 0.931, s === 0 ? 0.995 : 0.346, -0.026],
      cel({
        id: 'iris_' + (s + 1),
        phase: 'loop',
        size: 0.851,
        lifetime: 3.12,
        map: 'dusk_glyph',
        frames: 24,
        order: 0,
        intensity: 0.43,
      }),
    ),
  ),
  part({
    id: 'threads',
    phase: 'loop',
    size: [0.06, 0.143],
    count: 0,
    rate: 17.983,
    lifetime: 1.147,
    shape: circle(0.931),
    velocity: [0, 0.857, 0],
    noise: drift(0.241),
    color: bands([0, '#6851ca'], [0.52, '#ff639f']),
    sizeOverLifetime: glint,
    render: streak(0.087, 1, 1, 'streak'),
  }),
];
export default defineEffect({
  id: 'aura/night_watch',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 74,
  duration: 3.12,
  phases: phases(['loop', 3.12]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
