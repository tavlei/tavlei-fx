// A curved laminated buckler with an exposed wrist brace. A grazing shot ripples across the face in the proc phase.
import { filings, panel, aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  clip,
  sheet,
  gradient,
  fade,
  swell,
  solid,
  paint,
  glow,
  phases,
  part,
  at,
  stroke,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.01, 0.13],
    part({
      id: 'cover',
      phase: 'loop',
      size: 2.09,
      rotation3d: [-5, 15, -6],
      lifetime: 2.4,
      color: gradient([0, '#72c2ec', 0.92], [0.49, '#497cd0', 0.95], [0.71, '#96d2ff', 1], [1, '#72c2ec', 0.92]),
      render: panel('optic_guard', 0, 1.22),
    }),
  ),
  ...stroke('grip', 'loop', [-0.19, -0.34, -0.17], [-0.09, 0.31, -0.17], 0.11, 2.4, solid('#303745'), {
    anchor: 'source',
    order: -2,
    texture: 'disc',
  }),
  ...at(
    [-0.137, 0.019, -0.09],
    part({
      id: 'core',
      phase: 'loop',
      size: 0.35,
      lifetime: 2.4,
      color: solid('#93d5ff', 0.53),
      render: glow(1.25),
    }),
  ),
  ...at(
    [0, -0.59, 0.17],
    part({
      id: 'cut',
      phase: 'loop',
      size: 1.43,
      lifetime: 1.68,
      rotation3d: [-5, 15, -6],
      velocity: [0, 0.72, 0],
      color: swell('#b4fbff', '#5fb8f0'),
      render: panel('optic_sweep', 1, 1.51),
    }),
    0.29,
  ),
  ...at(
    [0.21, 0.19, 0.24],
    part({
      id: 'ripple',
      phase: 'proc',
      anchor: 'source',
      lifetime: 0.61,
      size: 1.79,
      textureSheet: sheet,
      color: fade('#d8f5ff', '#368af4'),
      render: paint(clip('ring_ripple_r5_s702'), 3, 1.4),
    }),
  ),
  ...at([0.21, 0.19, 0.23], filings('deflection', 'proc', 20, 1.65, [-0.52, 1.24, 0.58], 0.68, 'source')),
  ...at([0.21, 0.19, 0.24], aperture('point', 'proc', 0, 1.84, 0.24, fade('#e7ffff', '#8cceff'), 'source')),
];
export default defineEffect({
  id: 'shield/handheld',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  seed: 75,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.81]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: {
      cover: solid('#aabcbe'),
      cut: swell('#e3fff7'),
      ripple: fade('#fffbef', '#b2c3ca'),
      core: solid('#9ea5a9'),
    },
  }),
  emitters,
});
