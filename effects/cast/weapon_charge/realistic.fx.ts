// A point of heat climbs the fuller from the grip. Both sharpened edges stay bright for a beat.
import { prop } from '../../../spec/src/skyfall';
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  gradient,
  fade,
  swell,
  glow,
  streak,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const hilt = 0.643,
  tip = 2.069;
const hot = fade('#ffedaf', '#ff710b'),
  metal = gradient([0, '#b09786', 0], [0.12, '#e8ddcc', 1], [0.753, '#fffefa', 1], [1, '#de895c', 0]);
const emitters: Emitter[] = [
  ...haze('aura', [0, 1.331, -0.093], 2.371, 1.718, { gain: 0.81, time: 0.093, tint: '#553240' }),
  ...at(
    [0, tip, 0],
    part({
      id: 'sword',
      phase: 'anticipation',
      size: 1.24,
      lifetime: 1.81,
      color: metal,
      rotation3d: [0, 0, 180],
      render: prop('watch_blade', 1, 1.17),
    }),
  ),
  ...nib('guard', [0, hilt, 0.081], 0.93, 0.52, hot),
  ...[-1, 1].flatMap((side) =>
    inscription(
      'edge_' + (side + 1),
      [
        [side * 0.13, hilt + 0.097, 0.052],
        [side * 0.105, 1.77, 0.051],
        [0, tip, 0.035],
      ],
      0.038,
      0.83,
      0.97,
      hot,
      { time: 0.23, intensity: 1.74 },
    ),
  ),
  ...thread('bright', [0, hilt, 0.067], [0, tip, 0.067], 0.153, 0.81, hot, {
    time: 0.21,
    stretch: 0.27,
    tail: 0.81,
    intensity: 1.94,
  }),
  ...ring(12, (a, i) => {
    const t = i / 11,
      x = (1 - t * 0.59) * 0.123 * (i % 2 ? 1 : -1),
      h = hilt + t * (tip - hilt);
    return at(
      [x, h, 0.082],
      part({
        id: 'fleck_' + i,
        phase: 'anticipation',
        size: [0.018, 0.055],
        lifetime: [0.22, 0.58],
        count: 8,
        speed: [0.13, 1.22],
        gravity: 3.22,
        velocity: [x * 4, 0.49, 0],
        shape: sphere(0.038),
        color: hot,
        render: streak(0.06, 3, 1.73),
      }),
      0.153 + t * 0.847,
    );
  }),
  ...at(
    [0, 1.331, 0],
    part({
      id: 'corona',
      phase: 'anticipation',
      lifetime: 1.41,
      time: 0,
      size: 1.82,
      color: swell('#ff670f', '#ff3811', 0.68),
      render: glow(1.12, 0),
    }),
    0.15,
  ),
  ...nib('star', [0, tip, 0.087], 2.217, 0.64, hot, { phase: 'release' }),
  ...inscription(
    'flash',
    [
      [0, hilt, 0.09],
      [0, tip, 0.067],
    ],
    0.274,
    0,
    0.514,
    hot,
    { texture: sprite('scribe_fiber'), phase: 'release', intensity: 1.64 },
  ),
];
export default defineEffect({
  id: 'cast/weapon_charge',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 1.94,
  phases: phases(['anticipation', 1.07], ['release', 1.3], ['dissipation', 1.94]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    physical: inks(emitters, {
      guard: fade('#fffdf4', '#ecb171'),
      edge: fade('#fffcec', '#ffdb84'),
      bright: fade('#fffbff', '#d8ecff'),
      fleck: fade('#fffad2', '#e8b675'),
      corona: swell('#bfdbff', '#e69d64', 0.54),
      star: fade('#fffbef', '#f9b773'),
      flash: fade('#ffffff', '#ffc671'),
    }),
    lightning: inks(emitters, {
      guard: fade('#f8feff', '#63b4ff'),
      edge: fade('#d1feff', '#5494ff'),
      bright: fade('#ffffff', '#2ae2ff'),
      fleck: fade('#e2ffff', '#7a65ff'),
      corona: swell('#4688ff', '#4421cf', 0.72),
      star: fade('#eeffff', '#467dff'),
      flash: fade('#dfffef', '#398cff'),
    }),
  }),
  emitters,
});
