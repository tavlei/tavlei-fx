// Two channels coil around a thin pressure jet. Fine rolling spray catches both edges of the helix.
import { thread, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sphere, sprite, fade, glow, streak, phases, part, stable, ring, colors } from '../../../spec/src/layers';
const ray = { phase: 'hold', aim: true } as const;
const light = fade('#d7ffff', '#57c6ff'),
  deep = fade('#5ffdeb', '#1681d6');
const emitters: Emitter[] = [
  ...haze('mist', [0.095, 0, -0.067], 1.297, 1.813, { ...ray, tint: '#183449' }),
  ...haze('flow', [1.638, 0, -0.02], 1.48, 1.85, { ...ray, tint: '#193746', turn: 71 }),
  part({
    id: 'gather',
    phase: 'anticipation',
    lifetime: 0.669,
    size: 1.133,
    color: deep,
    render: glow(1.25, 3, sprite('scribe_crescent')),
  }),
  ...inscription(
    'jet',
    [
      [0, 0, 0],
      [2, 0.004, 0],
    ],
    0.174,
    0,
    1.56,
    deep,
    { ...ray, texture: sprite('scribe_fiber'), order: 1 },
  ),
  ...ring(2, (a, j) => {
    const points = Array.from({ length: 34 }, (_, i) => {
      const u = i / 33,
        t = a + u * 12.31,
        r = 0.059 + 0.313 * Math.sin(u * Math.PI) ** 0.66;
      return [stable(u * 2), stable(Math.cos(t) * r), stable(Math.sin(t) * r)] as Vec3;
    });
    return [
      ...inscription('rope_' + j, points, j ? 0.038 : 0.057, 0.421, 1.161, j ? light : deep, {
        ...ray,
        taper: 0.21,
        intensity: 1.49,
      }),
      ...[1, 5, 9, 13, 17, 21, 25, 29].flatMap((i, k) =>
        thread('beads_' + j + '_' + k, points[i]!, points[i + 3]!, 0.035, 0.367, light, {
          ...ray,
          time: k * 0.113 + 0.188 * j,
          count: 7,
          spread: 0.084,
          wander: 0.209,
          stretch: 0.066,
        }),
      ),
    ];
  }),
  ...Array.from({ length: 4 }, (_, i) =>
    thread('push_' + i, [0, 0, 0], [2, 0, 0], 0.037, 0.412, light, {
      ...ray,
      time: 0.269 * i,
      count: 8,
      spread: 0.09,
      stretch: 0.061,
    }),
  ).flat(),
  ...nib('mouth', [0, 0, 0], 1.12, 1.54, deep, ray),
  part({
    id: 'surge',
    phase: 'hold',
    time: 0.367,
    shape: sphere(0.118),
    speed: [0.14, 0.93],
    velocity: [0.36, 0.25, 0],
    gravity: 2.54,
    count: 63,
    size: [0.018, 0.064],
    lifetime: [0.466, 1.011],
    color: light,
    render: streak(0.05, 3, 1.54),
  }),
  part({
    id: 'splash',
    phase: 'dissipation',
    shape: sphere(0.129),
    count: 45,
    size: [0.018, 0.089],
    speed: [0.368, 1.71],
    gravity: 3.76,
    velocity: [0.42, 0.58, 0],
    lifetime: [0.224, 0.53],
    color: deep,
    render: glow(1.41, 2),
  }),
];
export default defineEffect({
  id: 'beam/spiral',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 79,
  duration: 2.32,
  phases: phases(['anticipation', 0.234], ['hold', 1.75], ['dissipation', 2.32]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
