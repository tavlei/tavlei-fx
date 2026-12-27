// A short barrel discharge with a forward plasma filament, a capacitive corona and a dry electrical afterimage.
import { streamers, aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  clip,
  sheet,
  fade,
  paint,
  glow,
  streak,
  phases,
  part,
  stroke,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'sheath',
    phase: 'impact',
    anchor: 'source',
    size: 1.21,
    lifetime: 0.233,
    color: fade('#234b94', '#244b79', 0.93),
    render: paint('soft_circle', -1),
  }),
  part({
    id: 'corona',
    phase: 'impact',
    anchor: 'source',
    lifetime: 0.23,
    size: 1.32,
    rotation: 14,
    color: fade('#ffffff', '#859cd4'),
    textureSheet: sheet,
    render: paint(clip('electric_arc_c_s702'), 0, 1.32),
  }),
  part({
    id: 'chamber',
    phase: 'impact',
    anchor: 'source',
    lifetime: 0.15,
    size: 0.63,
    color: fade('#d6f6ff', '#468af9'),
    render: glow(1.38),
  }),
  aperture('aperture', 'impact', 0, 1.32, 0.12, fade('#edfaff', '#6ccdf6'), 'source'),
  ...stroke('plume', 'impact', [0, 0, 0], [0.91, 0.012, 0], 0.26, 0.14, fade('#e9faff', '#156dce'), {
    anchor: 'source',
    aim: true,
    order: 1,
  }),
  ...stroke('needle', 'impact', [0, 0, 0], [0.86, 0.012, 0], 0.077, 0.16, fade('#ffffff', '#97eaff'), {
    anchor: 'source',
    aim: true,
    order: 2,
    intensity: 1.55,
  }),
  part({
    id: 'spit',
    phase: 'impact',
    anchor: 'source',
    aim: true,
    count: 19,
    lifetime: [0.13, 0.36],
    size: [0.018, 0.034],
    speed: [0.5, 1.32],
    velocity: [2.05, 0.09, 0],
    shape: sphere(0.036),
    color: fade('#ebfeff', '#55a1e1'),
    render: streak(0.077, 3, 1.4),
  }),
  ...streamers('fork', 'impact', [0, -0.04, 0.04], [0.61, 0.23, -0.08], 0.017, 0.34, 0.14, 'source'),
  ...streamers('tail', 'impact', [0.15, 0.02, 0], [0.78, -0.12, 0.16], 0.048, 0.24, 0.098, 'source', 1),
];
export default defineEffect({
  id: 'muzzle/plasma',
  style: 'realistic',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 75,
  duration: 0.43,
  phases: phases(['impact', 0.095], ['dissipation', 0.43]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  lights: [
    {
      id: 'muzzle',
      anchor: 'source',
      phase: 'impact',
      color: '#9cdeff',
      range: 1.9,
      intensity: [
        [0, 2.7],
        [0.35, 1],
        [1, 0],
      ],
    },
  ],
});
