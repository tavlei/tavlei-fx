// Separate gusts cross the view at varying heights. Paper-thin highlights break up in the turbulence as dry leaves tumble past.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, puffs, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  drift,
  swell,
  paint,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const period = 4.283;
const emitters: Emitter[] = [
  ...Array.from({ length: 15 }, (_, i) => {
    const p: Vec3 = [-1.184, 1.072 * Math.sin(i * 7.41), -0.321 + 0.371 * Math.cos(i * 22.9)];
    const t = (period * i) / 15;
    return at(
      p,
      part({
        id: 'gust_' + i,
        phase: 'loop',
        lifetime: 1.26,
        size: [0.068, 0.211],
        count: 3,
        velocity: [1.867, 0.176 * Math.cos(i * 6.425), 0],
        shape: sphere(0.217),
        color: swell('#b9c6c6', '#92cbd6'),
        noise: drift(0.073),
        render: streak(0.263, 2, 1.372, sprite('pace_slip')),
      }),
      t,
    );
  }).flat(),
  ...curtain(
    'draft',
    [0.056, -0.119, -0.159],
    3.229,
    period,
    pulseTone('#334f5d', '#45656c', 0.701, 0.923),
    'sky_air',
    { cycles: 1, turn: 4, order: -3 },
  ),
  ...puffs(
    'drafts',
    [-0.723, -0.138, -0.148],
    0.611,
    period,
    1.226,
    [0.947, 0.063, 0.042],
    [0.461, 0.793],
    swell('#556c77', '#465663', 0.793),
    paint(sprite('scribe_halo'), -2),
    { rate: 28, count: 2, turn: [-10, 14], noise: 0.167, speed: [0.029, 0.121] },
  ),
  ...puffs(
    'leaves',
    [-1.014, 0, 0],
    0.629,
    period,
    1.458,
    [1.297, -0.114, 0],
    [0.146, 0.313],
    swell('#ba9951', '#65936c'),
    paint(sprite('leaf_tumble_a'), 3, 1.197),
    { rate: 19, count: 2, sheet, turn: [-151, 169], noise: 0.184, speed: [0.043, 0.124] },
  ),
  ...puffs(
    'cloud',
    [-0.923, -0.24, -0.083],
    0.539,
    period,
    1.603,
    [1.091, 0.069, 0],
    [0.641, 1.018],
    swell('#717672', '#55727d', 0.619),
    paint(sprite('smoke_wisp'), -1),
    { rate: 18, sheet, noise: 0.116, turn: [-118, -64] },
  ),
  ...airborne(
    'chaff',
    48,
    0.773,
    1.072,
    [0.691, 0.121, 0],
    [0.041, 0.103],
    swell('#f0e2ca', '#92b4c6'),
    streak(0.147, 1, 1.117),
    { noise: 0.123 },
  ),
];
export default defineEffect({
  id: 'weather/wind_streaks',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 4.283,
  phases: phases(['loop', 4.283]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
