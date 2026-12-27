// A charged capacitor rotates above its shadow as a discharge slips between its metal terminals. Picking it up vents a shower of sparks.
import { streamers, filings, aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  clip,
  sheet,
  gradient,
  fade,
  swell,
  solid,
  glow,
  flat,
  taper,
  phases,
  part,
  at,
  stroke,
  radial,
  tau,
  colors,
} from '../../../spec/src/layers';
const metal = { file: 'textures/toon/solid.png' };
const shell = [-1, 1].flatMap((s, i) =>
  at(
    [0, 0.386 * s, 0],
    part({
      id: 'cap_' + i,
      phase: 'loop',
      size: 1,
      lifetime: 2.4,
      color: solid('#536477'),
      rotation3d: [0, 0, 0],
      render: taper(0.221, 0.237, 0.139, metal, 1, 12),
    }),
  ),
);
const twirl = Array.from({ length: 24 }, (_, i) => {
  const p = radial((i * tau) / 24, 0.237, 0);
  return stroke(
    'filament_' + i,
    'loop',
    [p[0] + 0.05, -0.34, p[2]],
    [p[0] - 0.05, 0.34, p[2]],
    0.039,
    0.122,
    solid(p[2] > 0.01 ? '#f2ffff' : '#3d76a2'),
    { time: i * 0.1, anchor: 'source', order: p[2] > 0.01 ? 2 : -1 },
  );
}).flat();
const emitters: Emitter[] = [
  ...shell,
  ...twirl,
  part({
    id: 'charge',
    phase: 'loop',
    size: 1,
    lifetime: 2.4,
    color: solid('#6ebfec'),
    render: { ...taper(0.208, 0.208, 0.71, metal, 0, 32), material: 'glass' },
  }),
  part({
    id: 'charge_light',
    phase: 'loop',
    size: 0.94,
    lifetime: 2.4,
    color: gradient([0, '#238cee', 0.39], [0.5, '#87dfff', 0.79], [1, '#238cee', 0.39]),
    render: glow(1, -1),
  }),
  ...streamers('wick', 'loop', [-0.12, -0.33, 0.08], [0.13, 0.32, 0.05], 0.22, 0.37, 0.57, 'source'),
  ...streamers('wick_back', 'loop', [-0.1, 0.33, 0.09], [0.06, -0.33, 0.03], 1.17, 0.38, 0.59, 'source', 1),
  ...at(
    [0, -0.72, 0],
    part({
      id: 'shadow',
      phase: 'loop',
      size: 1.14,
      lifetime: 2.4,
      color: solid('#131c27', 0.84),
      render: flat('soft_circle', -4),
    }),
  ),
  ...at(
    [0, -0.4, 0],
    part({
      id: 'rings',
      phase: 'loop',
      size: 0.85,
      lifetime: 1.93,
      velocity: [0, 0.44, 0],
      textureSheet: sheet,
      color: swell('#f4ffff', '#66d9ff'),
      render: flat(clip('ring_glow_r5_s702'), 2, 1.29),
    }),
    0.14,
  ),
  aperture('flash', 'proc', 0, 2.22, 0.36, fade('#efffff', '#3f94d5'), 'source'),
  filings('spray', 'proc', 36, 1.66, [0.1, 2.21, 0], 0.93, 'source'),
];
export default defineEffect({
  id: 'pickup/powerup',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 75,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 0.98]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: {
      charge: solid('#b09e67'),
      charge_light: solid('#d9aa62', 0.56),
      flash: fade('#fff9d2', '#d5a85d'),
      rings: swell('#e9d8a2', '#bbb093'),
    },
  }),
  emitters,
  materials: {
    glass: {
      nodes: [
        { node: 'noise', scale: 6.7, scroll: [0.51, -0.61], octaves: 3, seed: 71 },
        { node: 'fresnel', power: 1.36, bias: 0.63 },
      ],
    },
  },
});
