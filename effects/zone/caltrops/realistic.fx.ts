// An uneven patch of iron caltrops stays planted in the soil. Reflections crawl across the tallest points in staggered pairs.
import { aperture } from '../../../spec/src/voltage';
import { prop } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, gradient, swell, solid, flat, phases, part, at, radial, colors } from '../../../spec/src/layers';
const spikes = Array.from({ length: 9 }, (_, i) => {
  const a = i * 2.4,
    p = radial(a, 0.18 + 0.124 * i, -0.036),
    size = 0.74 + (i % 3) * 0.18;
  return [
    ...at(
      p,
      part({
        id: 'spur_' + i,
        phase: 'loop',
        size,
        lifetime: 2.4,
        rotation3d: [0, i * 37, 0],
        color: solid('#d4e2ee'),
        render: prop('spur'),
      }),
    ),
    ...at(
      p,
      part({
        id: 'shadow_' + i,
        phase: 'loop',
        size: 0.619,
        lifetime: 2.4,
        color: solid('#221f25', 0.93),
        render: flat('soft_circle', -1),
      }),
    ),
    ...at(
      [p[0], 0.448 * size - 0.04, p[2]],
      aperture('cold_' + i, 'loop', 0, 0.56, 0.343, swell('#fff7c9', '#b0c6d7'), 'source'),
      0.197 * i + 0.043,
    ),
  ];
}).flat();
const emitters: Emitter[] = [
  part({
    id: 'grit',
    phase: 'loop',
    size: 3.48,
    lifetime: 2.4,
    color: solid('#967959', 0.62),
    render: flat(sprite('pit_silt'), -3),
  }),
  part({
    id: 'edge',
    phase: 'loop',
    lifetime: 2.4,
    size: 3.44,
    color: gradient([0, '#9e8060', 0.43], [0.57, '#c59567', 0.84], [1, '#9e8060', 0.43]),
    render: flat(sprite('pressure_scour'), -2),
  }),
  ...spikes,
];
export default defineEffect({
  id: 'zone/caltrops',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 78,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
