// A torn twin flex with a crooked jacket and exposed copper. A short bridges the two ends irregularly, scattering hot particles under gravity.
import { streamers, filings, conductor, aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, solid, glow, paint, taper, phases, part, at, stroke, colors } from '../../../spec/src/layers';
const tip: Vec3 = [-0.084, 0.08, 0],
  other: Vec3 = [0.247, 0.23, 0.071];
const shorts = [0.08, 0.47, 0.56, 1.11, 1.76, 1.88, 2.29].flatMap((time, i) => {
  const full = i === 0 || i === 3 || i === 5;
  return [
    ...streamers('spark_' + i, 'loop', tip, other, time, 0.36, full ? 0.198 : 0.088, 'source', i),
    ...at(
      tip,
      filings(
        'rain_' + i,
        'loop',
        full ? 20 : 7,
        full ? 1.42 : 0.93,
        [0.27, 0.55, 0],
        full ? 0.78 : 0.56,
        'source',
      ),
      time,
    ),
    ...at(
      tip,
      aperture('flash_' + i, 'loop', 0, full ? 1.36 : 0.67, 0.152, fade('#cff8ff', '#4f9fcf'), 'source'),
      time,
    ),
    ...at(
      other,
      part({
        id: 'bridge_' + i,
        phase: 'loop',
        lifetime: 0.17,
        size: full ? 0.97 : 0.56,
        color: fade('#42a1e0', '#325492'),
        render: paint('soft_circle', 1, 1.13),
      }),
      time,
    ),
  ];
});
const emitters: Emitter[] = [
  ...[1.23, 1.35, 1.47].flatMap((y, i) =>
    at(
      [-0.181, y, 0],
      part({
        id: 'clamp_' + i,
        phase: 'loop',
        size: 1,
        lifetime: 3.2,
        color: solid(i === 1 ? '#81868a' : '#424952'),
        render: taper(0.17, 0.176, 0.13, { file: 'textures/toon/solid.png' }, 0, 12),
      }),
    ),
  ),
  ...at(
    [-0.129, 0.244, 0],
    part({
      id: 'boot',
      phase: 'loop',
      size: 1,
      lifetime: 3.2,
      color: solid('#9d592d'),
      render: taper(0.081, 0.066, 0.146, { file: 'textures/toon/solid.png' }, 0, 12),
    }),
  ),

  ...conductor('riser', [-0.24, 1.47, -0.07], [-0.19, 0.69, 0], 0.126, 3.2),
  ...conductor('jacket', [-0.19, 0.69, 0], [-0.123, 0.19, 0.014], 0.118, 3.2),
  ...conductor('split', [-0.15, 1.46, 0.05], [0.08, 0.91, 0.047], 0.105, 3.2),
  ...conductor('loose', [0.08, 0.91, 0.047], [0.26, 0.32, 0.071], 0.105, 3.2),
  ...stroke('copper', 'loop', [-0.123, 0.19, 0.014], tip, 0.055, 3.2, solid('#d28a54'), {
    anchor: 'source',
    texture: 'disc',
  }),
  ...stroke('contacts', 'loop', [0.26, 0.32, 0.071], other, 0.04, 3.2, solid('#c48152'), {
    anchor: 'source',
    texture: 'disc',
  }),
  ...at(
    tip,
    part({
      id: 'hot',
      phase: 'loop',
      lifetime: 3.2,
      size: 0.24,
      color: solid('#ec7f41', 0.67),
      render: glow(1.04),
    }),
  ),
  ...shorts,
];
export default defineEffect({
  id: 'environment_loop/broken_wire',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 75,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  lights: [
    {
      id: 'flicker',
      anchor: 'source',
      phase: 'loop',
      range: 1.42,
      color: '#c9ebff',
      intensity: [
        [0, 0.08],
        [0.04, 1.84],
        [0.11, 0.08],
        [0.19, 1.28],
        [0.23, 0.08],
        [0.36, 1.7],
        [0.4, 0.08],
        [0.58, 1.71],
        [0.66, 0.08],
        [0.73, 0.88],
        [0.8, 0.08],
        [1, 0.08],
      ],
    },
  ],
});
