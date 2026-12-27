// A heavy swing leaves billows of smoke tucked under the arc. Hot flecks separate and float down.
import { aperture } from '../../../spec/src/voltage';
import { inks, haze } from '../../../spec/src/channel';
import { swing, dustRoll } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  drift,
  gradient,
  fade,
  paint,
  glow,
  streak,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const arc = 0.719;
const tip = fade('#ffcf69', '#e75f1b');
const emitters: Emitter[] = [
  ...swing(arc),
  ...haze('grip', [0.01, -0.109, -0.082], 0.836, 0.627, { tint: '#43303a' }),
  part({
    id: 'soot',
    phase: 'travel',
    count: 4,
    rate: 41,
    shape: sphere(0.068),
    size: [0.462, 0.843],
    velocity: [-0.116, 0.35, -0.03],
    noise: drift(0.347, 1.8),
    rotation: [-29, 35],
    textureSheet: sheet,
    lifetime: [0.697, 1.129],
    color: gradient([0, '#85482a', 0.78], [0.079, '#9e6247', 0.916], [0.293, '#775b54', 0.849], [1, '#61545a', 0]),
    render: paint(sprite('smoke_wisp'), -1, 1.24),
  }),
  part({
    id: 'trail',
    phase: 'travel',
    count: 3,
    rate: 72,
    shape: sphere(0.089),
    velocity: [-0.147, 0.107, 0],
    size: [0.029, 0.071],
    noise: drift(0.16),
    speed: [0.07, 0.376],
    lifetime: [0.271, 0.63],
    gravity: 2.864,
    color: tip,
    render: streak(0.046, 3, 1.592),
  }),
  part({
    id: 'flame',
    phase: 'travel',
    rate: 33,
    lifetime: 0.227,
    size: 0.381,
    shape: sphere(0.056),
    color: fade('#f3921c', '#cd300b', 0.74),
    render: glow(1.11, 0),
  }),
  aperture('whip', 'impact', 0.007, 0.817, 0.24, tip),
  ...dustRoll('tip', [0, 0.036, 0], [0.207, 0.202, 0], 1.065, 1.19, {
    kind: 'smoke_plume',
    anchor: 'target',
    phase: 'impact',
    dye: fade('#a98067', '#585461', 0.883),
  }),
];
export default defineEffect({
  id: 'weapon_trail/smoke_trail',
  style: 'realistic',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 2.148,
  phases: phases(['anticipation', 0.087], ['travel', 0.806], ['impact', 0.927], ['dissipation', 2.148]),
  motion: { kind: 'arc', height: 0.89 },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      soot: fade('#aba399', '#756d6b', 0.79),
      trail: fade('#ffdf9e', '#bb9f72'),
      flame: fade('#ffd8a2', '#cc7a61', 0.42),
      whip: fade('#edeeee', '#ad8471'),
      tip: fade('#85899b', '#485164', 0.89),
    }),
  }),
  emitters,
});
