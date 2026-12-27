// A moonlit ridge ripples in an oval looking glass. Frost falls off the rim when the portal closes.
import { inks, nib } from '../../../spec/src/channel';
import { cycling, dustRoll } from '../../../spec/src/momentum';
import { figure } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  drift,
  gradient,
  fade,
  swell,
  solid,
  paint,
  glow,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const silver = swell('#c8f8ff', '#74c4ff'),
  night = gradient([0, '#b8edff', 1], [0.51, '#9fdcff', 1], [1, '#b8edff', 1]);
const emitters: Emitter[] = [
  part({
    id: 'frame',
    phase: 'loop',
    lifetime: 2.015,
    rotation3d: [0, 0, 0],
    size: 1.163,
    color: solid('#e2f4ff'),
    render: figure('looking_glass', 3, 1.172),
  }),
  part({
    id: 'reflection',
    phase: 'loop',
    lifetime: 2.023,
    size: 2.564,
    color: night,
    textureSheet: cycling(8),
    render: { ...paint(sprite('gate_silver'), 1, 1.27), mode: 'mesh', mesh: { procedural: 'quad' }, cull: 'none' },
  }),
  part({
    id: 'gleam',
    phase: 'loop',
    lifetime: 2.014,
    size: 2.617,
    color: silver,
    render: glow(1.43, 3, sprite('gate_gleam')),
  }),
  ...[-1, 1].flatMap((s, i) => [
    ...nib('cut_' + i, [0.939 * s, 0, 0.076], 0.649, 0.966, silver, {
      phase: 'loop',
      time: i * 0.917,
      texture: sprite('pit_star'),
    }),
    ...dustRoll('breath_' + i, [0.51 * s, -0.996, 0.151], [0.182 * s, 0.271, 0.036], 1.221, 1.787, {
      phase: 'loop',
      time: 0.18 * i,
      kind: 'smoke_wisp',
      dye: swell('#96d3e7', '#67a1d9', 0.664),
    }),
    ...at(
      [s * 0.717, 0.34, 0.027],
      part({
        id: 'frost_' + i,
        phase: 'outro',
        anchor: 'source',
        shape: sphere(0.154),
        velocity: [0, -0.819, 0],
        speed: [0.363, 0.972],
        gravity: 4.491,
        count: 23,
        size: [0.059, 0.146],
        lifetime: [0.264, 0.71],
        textureSheet: chips,
        color: fade('#d3ffff', '#7db9fc'),
        render: paint(sprite('facet_chips'), 2, 1.216),
      }),
    ),
  ]),
  part({
    id: 'dust',
    phase: 'loop',
    count: 11,
    rate: 14,
    lifetime: [0.64, 1.16],
    shape: sphere(0.786),
    velocity: [0.004, 0.305, 0],
    noise: drift(0.193),
    size: [0.013, 0.049],
    color: silver,
    render: glow(1.57, 3),
  }),
];
export default defineEffect({
  id: 'portal/mirror',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 82,
  duration: 2.867,
  phases: phases(['loop', 2], ['outro', 2.867]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice', {
    water: inks(emitters, {
      reflection: gradient([0, '#56dadd', 1], [0.51, '#b7ffe1', 1], [1, '#56dadd', 1]),
      gleam: swell('#83ffd4', '#41afe6'),
      cut: fade('#c6ffee', '#2abdd7'),
      frost: fade('#ace4ff', '#63ebcf'),
      breath: swell('#75d3c8', '#337b96', 0.743),
      dust: fade('#f0ffff', '#4fe4d9'),
    }),
  }),
  emitters,
});
