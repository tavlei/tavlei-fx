// A gold outline follows the pointed ears and whiskers of a cat. The eyes flash turquoise and drift apart into the night.
import { nib, haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.301, 0];
const outline: Vec3[] = [
  [-1.038, 1.893, 0],
  [-1.104, 2.579, 0],
  [-0.462, 2.097, 0],
  [0, 2.141, 0],
  [0.462, 2.097, 0],
  [1.104, 2.579, 0],
  [1.038, 1.893, 0],
  [1.178, 1.462, 0],
  [1.107, 0.928, 0],
  [0.732, 0.593, 0],
  [0, 0.446, 0],
  [-0.732, 0.593, 0],
  [-1.107, 0.928, 0],
  [-1.178, 1.462, 0],
];
const points: Vec3[] = [
  ...outline,
  [-0.446, 1.513, 0.064],
  [0.446, 1.513, 0.064],
  [0, 1.171, 0.21],
  [-0.136, 0.948, 0.141],
  [0.136, 0.948, 0.141],
];
outline.forEach(([x, y], i) => {
  const end = outline[(i + 1) % outline.length]!;
  for (const f of [0.343, 0.686]) points.push([x + (end[0] - x) * f, y + (end[1] - y) * f, -0.021]);
});
for (const s of [-1, 1])
  for (const a of [-1, 1])
    for (const j of [0, 1, 2, 3]) points.push([s * (0.719 + j * 0.283), 1.153 + a * (0.064 + j * 0.063), 0.141]);
const emitters: Emitter[] = [
  ...haze('powder', [0, 1.467, -0.38], 3.691, 1.862, {
    phase: 'impact',
    tint: '#31365a',
    gain: 0.914,
    order: -3,
    turn: 6.1,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.42),

  ...salute('mew', apex, 0, '#ff8a29', 0.87),
  ...points.flatMap((p, i) => {
    const eyes = i >= outline.length && i < outline.length + 2,
      nose = i === outline.length + 2;
    const color = eyes ? '#5ef6ff' : nose ? '#ff5398' : '#ffd53f';
    return [
      ...sparkPath('trace_' + i, apex, p, 0.763, swell('#fff2a4', color, 0.93), {
        rise: 0.065,
        size: 0.04,
        tail: 0.276,
      }),
      ...glimmer('spark_' + i, p, 0.702, 1.089, eyes ? 0.347 : 0.226, fade(color, color), eyes ? 8 : 4, 0.029),
      ...nib('glint_' + i, p, eyes ? 0.26 : 0.132, 0.992, swell(color, color), {
        phase: 'impact',
        time: 0.699,
        texture: 'disc',
      }),
    ];
  }),
  ...glimmer('mist', apex, 1.24, 0.537, 0.17, swell('#fdeab1', '#9ebaff'), 51, 0.792),
];
export default defineEffect({
  id: 'celebration/lucky_cat',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.36,
  phases: phases(['anticipation', 0.42], ['impact', 1.513], ['dissipation', 2.36]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
