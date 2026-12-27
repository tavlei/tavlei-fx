// A slow hiss swells into a fountain of spray. The highest drops overtake the column and return to a steaming mineral rim.
import { echoAt } from '../../../spec/src/wayfinding';
import { fixture, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  fade,
  swell,
  paint,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const period = 3.697;
const emitters: Emitter[] = [
  ...foot('base', period, 2.516, -0.943, '#564840', sprite('gate_silt')),
  ...fixture('tufa', period, 1.387),
  ...puffs(
    'hiss',
    [0, -0.474, 0],
    0.154,
    period,
    1.334,
    [0.151, 0.623, 0],
    [0.681, 1.195],
    swell('#b3d9d7', '#91afba', 0.739),
    paint(sprite('smoke_wisp'), 1, 1.317),
    { rate: 17, sheet, noise: 0.184 },
  ),
  ...Array.from({ length: 13 }, (_, i) => {
    const t = 1.126 + i * 0.066,
      strength = 0.411 + 0.589 * Math.sin((Math.PI * i) / 12);
    return at(
      [0, -0.468, 0],
      part({
        id: 'jet_' + i,
        phase: 'loop',
        count: 12,
        lifetime: [0.652, 1.078],
        shape: sphere(0.086),
        velocity: [0, 3.993 * strength, 0],
        speed: [0.214, 0.614],
        size: [0.065, 0.184],
        gravity: 5.087,
        color: fade('#e0ffff', '#5ccef7'),
        render: streak(0.112, 3, 1.381),
      }),
      t,
    );
  }).flat(),
  ...at(
    [0, 0.291, 0.037],
    part({
      id: 'bloom',
      phase: 'loop',
      size: 2.114,
      lifetime: 1.436,
      textureSheet: sheet,
      color: fade('#ffffff'),
      render: paint(clip('water_splash_r6_s802'), 2, 1.217),
    }),
    1.361,
  ),
  ...at(
    [0, 0.378, -0.089],
    part({
      id: 'mist',
      phase: 'loop',
      size: 1.636,
      lifetime: 1.55,
      count: 3,
      textureSheet: sheet,
      rotation: [-30, 26],
      velocity: [0.231, 0.392, 0],
      color: swell('#92bed8', '#9ab8ca', 0.87),
      render: paint(sprite('smoke_billow'), 1, 1.33),
    }),
    1.551,
  ),
  ...echoAt('return', [0, -0.779, 0], 2.717, 1.081, fade('#b5e6ff', '#4b7cbd'), 'loop', 2.289),
];
export default defineEffect({
  id: 'environment_loop/geyser',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.697,
  phases: phases(['loop', 3.697]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
