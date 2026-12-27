// A cork jumps out before the first bubble rises. A curved line of vapour spirals off the rim as the green glass drains.
import { inks, nib, haze } from '../../../spec/src/channel';
import { stage, solidify, dais, vortexTrail, vanishCoat } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  drift,
  fade,
  swell,
  solid,
  paint,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...dais(1.887, 2.124, swell('#8fc564', '#155d36'), 'gate_silt'),
  ...haze('mist', [0, 0.846, -0.116], 2.169, 1.817, { tint: '#1e614e', gain: 0.765 }),
  ...stage('flask', 'elixir', [0, 0.762, 0], 0, 1.909, 1.596, {
    spin: [0, -12, -4],
    gain: 1.026,
    hue: solidify('#f6f9ef', 0.061, 0.76),
    curve: [
      [0, 0.361],
      [0.138, 1.01],
      [0.209, 0.94],
      [0.323, 1.041],
      [0.417, 1],
      [0.704, 1],
      [1, 0.07],
    ],
  }),
  ...stage('plug', 'cork', [0.013, 1.402, 0], 0, 0.432, 1.517, {
    spin: [0, -12, 0],
    gain: 0.947,
    hue: solid('#e9d2bf'),
  }),
  ...stage('pop', 'cork', [0.013, 1.402, 0], 0.426, 0.993, 1.517, {
    spin: [10, 18, 24],
    hue: vanishCoat(),
    velocity: [1.354, 2.613, -0.529],
    gravity: 7.388,
  }),
  ...nib('poplight', [0.013, 1.422, 0.114], 1.189, 0.348, fade('#feffd7', '#e4cd57'), {
    time: 0.403,
    texture: sprite('spring_glint'),
  }),
  ...at(
    [0.022, 1.373, 0],
    part({
      id: 'pearls',
      phase: 'release',
      count: 28,
      shape: sphere(0.146),
      lifetime: [0.541, 1.068],
      velocity: [0, 0.639, 0],
      speed: [0.084, 0.642],
      size: [0.086, 0.344],
      noise: drift(0.165),
      color: swell('#ebffc1', '#78fd89'),
      render: paint(sprite('spring_sheen'), 4, 1.362),
    }),
  ),
  ...vortexTrail('wreath', 'release', 0, 0.227, 0.711, 1.091, 1.041, 0.472, 0.682, swell('#99ec4f', '#cef183'), {
    width: 0.119,
    y: 1.129,
    steps: 24,
  }),
  ...shimmer('twinkle', 'release', [0, 1.139, 0.197], 0.817, 28, 0.946, 0.573, fade('#ffffda', '#59f1b6'), 0.083),
  ...shimmer(
    'seed',
    'release',
    [0, 0.933, 0],
    0.419,
    12,
    0.748,
    0.313,
    swell('#b3f67e', '#4bef76'),
    0.426,
    0.638,
    'spring_bud',
  ),
];
export default defineEffect({
  id: 'heal/potion',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.214,
  phases: phases(['anticipation', 0.46], ['release', 1.147], ['linger', 1.742], ['dissipation', 2.214]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    water: {
      ...inks(emitters, {
        pearls: swell('#d5ffff', '#59aaf7'),
        wreath: swell('#74eafd', '#4b9aec'),
        twinkle: fade('#feffff', '#51dfff'),
        seed: swell('#7ae5fc', '#4d75f2'),
        mist: swell('#315481', '#285994', 0.718),
        support: swell('#4bc6ee', '#2d4f9c'),
      }),
      flask: solidify('#6caafd', 0.061, 0.76),
    },
  }),
  emitters,
});
