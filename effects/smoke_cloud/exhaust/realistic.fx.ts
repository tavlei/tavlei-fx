// A short stutter of dense exhaust leaves an uneven trail. Each successive puff rises a little higher.
import { dustRoll } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, gradient, fade, streak, phases, part, at, ring, colors } from '../../../spec/src/layers';
const soot = gradient(
  [0, '#3d4147', 0.98],
  [0.219, '#74757b', 0.871],
  [0.64, '#968e8a', 0.531],
  [1, '#baafa3', 0],
);
const emitters: Emitter[] = [
  ...ring(5, (a, i) =>
    dustRoll(
      'idle_' + i,
      [-0.652, 0.659 + 0.033 * Math.cos(a), 0],
      [1.353 + 0.139 * (i % 3), 0.571 + 0.124 * i, 0.137 * Math.sin(a)],
      0.887 + 0.082 * i,
      1.067 + 0.056 * (i % 3),
      { time: 0.114 * i, kind: i % 2 ? 'smoke_billow' : 'smoke_wisp', tilt: -57, dye: soot },
    ),
  ),
  ...at(
    [-0.652, 0.67, -0.022],
    part({
      id: 'soot',
      phase: 'anticipation',
      count: 39,
      lifetime: [0.391, 0.923],
      size: [0.019, 0.049],
      shape: sphere(0.099),
      velocity: [1.712, 0.618, 0.13],
      speed: [0.122, 0.549],
      gravity: 1.091,
      noise: drift(0.347),
      color: fade('#574c41', '#7e7f7e'),
      render: streak(0.047, 2, 1.151),
    }),
  ),
  ...dustRoll('finish', [-0.662, 0.673, 0.031], [0.868, 0.683, 0.067], 0.686, 0.801, {
    phase: 'release',
    kind: 'smoke_plume',
    dye: soot,
    tilt: -33,
  }),
];
export default defineEffect({
  id: 'smoke_cloud/exhaust',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 1.793,
  phases: phases(['anticipation', 0.483], ['release', 0.756], ['dissipation', 1.793]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
