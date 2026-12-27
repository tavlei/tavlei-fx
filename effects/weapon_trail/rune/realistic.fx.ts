// An inscribed sword lays down characters in sequence. The last mark blooms and the earlier ones drift up.
import { aperture } from '../../../spec/src/voltage';
import { inks, haze } from '../../../spec/src/channel';
import { swing } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  chips,
  drift,
  fade,
  paint,
  glow,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const arc = 0.77;
const amber = fade('#ffd981', '#e66a12');
const emitters: Emitter[] = [
  ...swing(arc),
  part({
    id: 'rune',
    phase: 'travel',
    rate: 17.2,
    shape: sphere(0.026),
    lifetime: [0.47, 0.92],
    textureSheet: chips,
    rotation: [-39, 32],
    velocity: [0.012, 0.316, -0.049],
    size: [0.289, 0.431],
    color: amber,
    render: paint(sprite('scribe_type'), 4, 1.44),
  }),
  part({
    id: 'dust',
    phase: 'travel',
    count: 8,
    rate: 55,
    lifetime: [0.492, 0.866],
    noise: drift(0.417),
    shape: sphere(0.146),
    size: [0.014, 0.039],
    velocity: [0.231, 0.366, 0.092],
    speed: [0.23, 0.511],
    color: fade('#ffde82', '#b85a31'),
    render: glow(1.371, 3),
  }),
  part({
    id: 'pen',
    phase: 'travel',
    count: 2,
    rate: 34,
    lifetime: 0.389,
    textureSheet: sheet,
    shape: sphere(0.072),
    velocity: [-0.08, 0.116, 0],
    size: [0.263, 0.511],
    rotation: [-33, 49],
    color: fade('#9a5e30', '#58343e', 0.86),
    render: paint(sprite('smoke_wisp'), -2, 1.1),
  }),
  ...haze('cast', [1.903, 0.071, -0.131], 1.82, 0.989, {
    aim: true,
    gain: 0.836,
    tint: '#4e3443',
    phase: 'impact',
    time: 0.006,
  }),
  part({
    id: 'seal',
    phase: 'impact',
    lifetime: 0.839,
    size: 1.484,
    color: amber,
    sizeOverLifetime: [
      [0, 0.169],
      [0.36, 0.82],
      [1, 1.213],
    ],
    render: paint(sprite('scribe_circle'), 3, 1.744),
  }),
  aperture('close', 'impact', 0.061, 1.191, 0.427, amber),
];
export default defineEffect({
  id: 'weapon_trail/rune',
  style: 'realistic',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.981,
  phases: phases(['anticipation', 0.087], ['travel', 0.857], ['impact', 0.978], ['dissipation', 1.981]),
  motion: { kind: 'arc', height: 0.621 },
  defaultElement: 'fire',
  elements: colors('fire', {
    ice: inks(emitters, {
      rune: fade('#96efff', '#4468ed'),
      dust: fade('#d0fffa', '#13d3fa'),
      pen: fade('#3d78ac', '#223469', 0.87),
      seal: fade('#affeef', '#1394ff'),
      close: fade('#ecfbfa', '#3fbdff'),
    }),
  }),
  emitters,
});
