// A narrow cone of granular sand collapses back over a dimple. Wind catches the low skirt and carries only its finest grains to one side.
import { stamp, plume, grains, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('pit', 'pit_silt', 1.69, fade('#d7b67f', '#866547'), 2.08),
  skirt('base', swell('#f5d7a2', '#bda177', 0.76), 0.95, 0.87, 1.26),
  plume('wind', 'dust_kick', swell('#ffdaa1', '#a27a54'), 2.54, 1.54, 0, [0.33, 0.174, 0], 0.91),
  grains('column', 117, 0.036, 1.03, 2.83, 9.12, [0.52, 0.84], [0.014, 0.043], fade('#f6d9a6', '#b9804f'), 0.024),
  grains('ejecta', 64, 0.084, 2.12, 1.47, 8.63, [0.39, 0.87], [0.021, 0.05], fade('#d2a168', '#9b703f'), 0.038),
  part({
    id: 'float',
    phase: 'impact',
    time: 0.168,
    count: 29,
    lifetime: [0.63, 1.5],
    shape: sphere(0.13),
    speed: [0.15, 0.53],
    velocity: [0.55, 0.78, 0],
    gravity: 1.15,
    size: [0.013, 0.026],
    noise: drift(0.14),
    color: swell('#f2d194', '#bf975e'),
    render: paint('soft_circle', 1, 1.28),
  }),
];
export default defineEffect({
  id: 'impact_surface/sand',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
