// A fingertip draws a short rising hook. A snap and a loose fan of incandescent dust follow the turn.
import { inks, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  drift,
  fade,
  glow,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const swipe: Vec3[] = [
  [-0.69, 0.76, 0.1],
  [-0.478, 1.115, 0.104],
  [-0.088, 1.29, 0.08],
  [0.34, 1.207, -0.03],
  [0.485, 1.096, 0],
];
const flare = fade('#ffefe1', '#ff9010');
const emitters: Emitter[] = [
  ...haze('ash', [0.448, 1.11, -0.092], 1.93, 0.44, { time: 0.032, gain: 0.84, tint: '#532838' }),
  ...inscription('knife', swipe, 0.179, 0.088, 0.181, flare, {
    texture: sprite('scribe_fiber'),
    intensity: 1.72,
    taper: 0.73,
  }),
  ...inscription('ember', swipe, 0.029, 0.088, 0.213, flare, { intensity: 1.78 }),
  ...nib('spark', [0.479, 1.13, 0], 1.49, 0.227, flare, { phase: 'release', texture: sprite('pit_star') }),
  ...nib('pool', [0.487, 1.113, 0], 1.3, 0.36, fade('#ff6425', '#ff3809', 0.78), {
    phase: 'release',
    texture: 'soft_circle',
    intensity: 0.97,
  }),
  ...at(
    [0.412, 1.17, 0.053],
    part({
      id: 'snap',
      phase: 'release',
      count: 29,
      shape: sphere(0.076),
      speed: [0.561, 2.81],
      velocity: [1.26, 0.14, 0],
      gravity: 4.162,
      size: [0.017, 0.042],
      lifetime: [0.128, 0.345],
      color: flare,
      render: streak(0.093, 4, 2.02),
    }),
  ),
  ...at(
    [-0.19, 1.184, 0],
    part({
      id: 'trail',
      phase: 'anticipation',
      count: 19,
      shape: circle(0.294),
      velocity: [0.895, 0.486, 0.08],
      speed: [0.41, 1.28],
      noise: drift(0.22),
      size: [0.012, 0.044],
      lifetime: [0.177, 0.346],
      color: flare,
      render: glow(1.41, 3),
    }),
    0.054,
  ),
];
export default defineEffect({
  id: 'cast/instant',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 0.587,
  phases: phases(['anticipation', 0.118], ['release', 0.214], ['dissipation', 0.587]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    lightning: inks(emitters, {
      knife: fade('#e2ffff', '#168cf7'),
      ember: fade('#ebfaff', '#7887ff'),
      spark: fade('#fff8fc', '#40e7ff'),
      pool: fade('#3378fc', '#540cca', 0.81),
      snap: fade('#f9f2ff', '#6971ff'),
      trail: fade('#86fdff', '#6655ed'),
    }),
  }),
  emitters,
});
