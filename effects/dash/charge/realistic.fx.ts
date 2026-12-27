// A pressure front wraps around a rushing shoulder. Loose sparks and two low curtains of dust mark the footfalls.
import { inks } from '../../../spec/src/channel';
import { cycling, dustRoll, gritKick, slip } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  bounce,
  gradient,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  ring,
  colors,
} from '../../../spec/src/layers';
const heat = fade('#ffe19a', '#f15714');
const rear = { phase: 'travel', aim: true, anchor: 'source' } as const;
const emitters: Emitter[] = [
  ...dustRoll('lift', [0.121, -0.774, 0], [-0.241, 0.218, 0], 0.921, 0.673, { aim: true }),
  ...gritKick('toe', [0, -0.862, 0], [-0.343, 0.613, 0], { aim: true }),
  part({
    id: 'compression',
    phase: 'travel',
    space: 'local',
    aim: true,
    lifetime: 0.647,
    size: 1.82,
    color: fade('#4f4451', '#3d3b4b', 0.79),
    render: paint(sprite('scribe_halo'), -2),
  }),
  part({
    id: 'face',
    phase: 'travel',
    space: 'local',
    aim: true,
    lifetime: 0.603,
    size: 1.679,
    color: gradient([0, '#932c17', 0.39], [0.17, '#fb7823', 1], [0.72, '#ffd599', 0.937], [1, '#cc2b19', 0]),
    textureSheet: cycling(27),
    render: paint(sprite('pace_pressure'), 2, 1.476),
  }),
  part({
    id: 'core',
    phase: 'travel',
    space: 'local',
    lifetime: 0.566,
    size: 1.38,
    textureSheet: cycling(31, 7),
    color: heat,
    render: glow(1.379, 3, sprite('pace_pressure')),
  }),
  ...ring(6, (a, i) =>
    slip('wake_' + i, 'travel', a, 0.491, 0.38, heat, {
      time: i * 0.052,
      anchor: 'projectile',
      width: 0.054,
      speed: 1.361,
    }),
  ),
  ...ring(4, (a, i) =>
    dustRoll(
      'dust_' + i,
      [i * 0.471, -0.837, 0.177 * Math.sin(a)],
      [0.338, 0.271, 0.128 * Math.cos(a)],
      0.828,
      0.708,
      { ...rear, time: i * 0.118 },
    ),
  ),
  part({
    id: 'sparks',
    phase: 'travel',
    rate: 66,
    shape: sphere(0.297),
    speed: [0.17, 0.644],
    aim: true,
    velocity: [-0.494, 0.23, 0.01],
    gravity: 5.83,
    collision: bounce,
    size: [0.015, 0.047],
    lifetime: [0.207, 0.573],
    color: heat,
    render: streak(0.091, 2, 1.29),
  }),
  ...dustRoll('check', [0.089, -0.734, 0], [0.249, 0.29, -0.086], 1.121, 0.788, {
    phase: 'impact',
    anchor: 'target',
  }),
  ...gritKick('gravel', [0.027, -0.819, 0], [0.54, 0.724, 0.082], { anchor: 'target', phase: 'impact' }),
];
export default defineEffect({
  id: 'dash/charge',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.7,
  phases: phases(['anticipation', 0.19], ['travel', 0.71], ['impact', 0.86], ['dissipation', 1.7]),
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: colors('fire', {
    physical: inks(emitters, {
      face: swell('#968571', '#c8deee'),
      core: fade('#d9eeff', '#ab8565', 0.73),
      wake: fade('#efefde', '#c5ad8e'),
      sparks: fade('#fff5cd', '#aa7741'),
    }),
  }),
  emitters,
});
