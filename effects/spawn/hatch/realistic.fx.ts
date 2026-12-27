// A jagged seam lights around a speckled egg. The lid pops to one side and a green hatchling unfurls its wings.
import { inks, nib } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { dustRoll } from '../../../spec/src/momentum';
import { stage, solidify, dais, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  bounce,
  fade,
  solid,
  paint,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const leaf = fade('#ecffa2', '#72c44b');
const emitters: Emitter[] = [
  ...dais(2.379, 2.646, fade('#76b278', '#507047'), 'gate_silt'),
  ...stage('cup', 'eggshell', [0, 0.04, 0], 0, 2.641, 1.206, { spin: [0, -7, 0], gain: 1.032, hue: vanishCoat() }),
  ...stage('crown', 'eggtop', [0, 0.04, 0], 0, 0.746, 1.207, {
    spin: [0, -7, 0],
    gain: 1.038,
    hue: solid('#fffae9'),
  }),
  ...stage('toss', 'eggtop', [0.266, 0.028, 0.018], 0.003, 0.799, 1.177, {
    phase: 'release',
    spin: [0, -7, -18],
    velocity: [0.932, 2.88, 0.122],
    gravity: 9.812,
    hue: vanishCoat('#fffaf3', 0.525),
  }),
  ...stage('bird', 'chick', [0, 0.392, 0.098], 0, 1.981, 1.417, {
    phase: 'release',
    spin: [-2, 9, 0],
    curve: [
      [0, 0.037],
      [0.224, 1.134],
      [0.356, 0.979],
      [0.56, 1],
      [1, 1],
    ],
    gain: 1.108,
  }),
  ...nib('fracture', [0, 0.669, 0.61], 1.686, 0.532, leaf, { time: 0.412 }),
  ...at(
    [0, 0.761, 0.067],
    part({
      id: 'shells',
      phase: 'release',
      size: [0.061, 0.196],
      speed: [0.423, 1.988],
      velocity: [0, 1.964, 0.036],
      gravity: 7.819,
      collision: bounce,
      count: 36,
      shape: sphere(0.384),
      rotation: [-130, 130],
      textureSheet: chips,
      lifetime: [0.566, 1.277],
      color: fade('#fcffdd', '#c4b693'),
      render: paint(sprite('facet_chips'), 2, 1.458),
    }),
  ),
  ...dustRoll('shell_dust', [0, 0.582, 0.248], [0.029, 0.417, 0.089], 1.917, 0.778, {
    phase: 'release',
    kind: 'smoke_billow',
    dye: fade('#d4ddb4', '#a6c368', 0.77),
  }),
  ...foil('fireflies', 'release', [0, 1.191, 0.101], 1.12, 0.132, 1.293, 34, leaf, 0.291),
];
export default defineEffect({
  id: 'spawn/hatch',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 2.821,
  phases: phases(['anticipation', 0.749], ['release', 1.563], ['dissipation', 2.821]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    neutral: inks(emitters, {
      bird: solidify('#fff0c2'),
      fracture: fade('#ffdaa1', '#edaa4b'),
      shell_dust: fade('#fffade', '#b6a090', 0.674),
      support: fade('#c0a479', '#92643a'),
      fireflies: fade('#fff6ed', '#daa05d'),
    }),
  }),
  emitters,
});
