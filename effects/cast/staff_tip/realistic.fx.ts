// Three inward sweeps trace the open fork of a crozier. The crystal ignites at the top of the shaft.
import { prop } from '../../../spec/src/skyfall';
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  gradient,
  fade,
  swell,
  glow,
  streak,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const cusp: Vec3 = [0, 1.874, 0.062],
  filament = fade('#ffec9b', '#ff5109');
const ember = swell('#ff7410', '#ff3512');
const emitters: Emitter[] = [
  ...haze('vapor', cusp, 2.352, 1.84, { tint: '#4b3036', time: 0.149, gain: 0.876 }),
  part({
    id: 'staff',
    phase: 'anticipation',
    size: 1.12,
    lifetime: 2.01,
    rotation3d: [0, -11, 0],
    color: gradient([0, '#d9c7c1', 0.41], [0.12, '#fcf3e3', 1], [0.79, '#fffbf7', 1], [1, '#e1b683', 0]),
    render: prop('crozier', 1, 1.37),
  }),
  part({
    id: 'cinder_circle',
    phase: 'anticipation',
    size: 1.64,
    lifetime: 1.92,
    color: swell('#ff9423', '#ff5821', 0.69),
    render: flat(sprite('scribe_circle'), -1, 1.58),
  }),
  ...ring(3, (angle, k) => {
    const path = Array.from({ length: 14 }, (_, i) => {
      const t = i / 13;
      return radial(
        angle + t * 3.47,
        0.91 * (1 - t) ** 0.81,
        1.21 + 0.66 * t - 0.14 * Math.sin(4 * t + angle) * (1 - t),
      );
    });
    return inscription('flow_' + k, path, 0.038, 0.82, 0.53, filament, {
      time: k * 0.113,
      taper: 0.49,
      intensity: 1.71,
    });
  }),
  ...ring(19, (a, i) =>
    thread(
      'seeds_' + i,
      radial(a, 0.87 + 0.15 * Math.sin(2 * a), 1.64 + 0.5 * Math.cos(a * 3)),
      cusp,
      0.041,
      0.44 + (0.21 * (i % 3)) / 2,
      filament,
      { time: 0.036 * i, count: 3, spread: 0.063, stretch: 0.055 },
    ),
  ),
  ...at(
    cusp,
    part({
      id: 'aureole',
      phase: 'anticipation',
      size: 1.91,
      sizeOverLifetime: [
        [0, 0.16],
        [0.63, 0.89],
        [0.73, 1.09],
        [1, 0.36],
      ],
      lifetime: 1.65,
      color: ember,
      render: glow(0.97, 3),
    }),
  ),
  ...nib('diamond', cusp, 0.94, 1.18, filament, { time: 0.27, intensity: 1.74 }),
  ...at(
    cusp,
    part({
      id: 'charge',
      phase: 'release',
      count: 49,
      lifetime: [0.34, 0.68],
      gravity: 3.29,
      shape: sphere(0.08),
      speed: [0.47, 2.16],
      size: [0.02, 0.053],
      color: filament,
      render: streak(0.088, 3, 1.6),
    }),
  ),
  ...nib('bloom', cusp, 2.437, 0.47, filament, { phase: 'release', texture: sprite('pit_star') }),
];
export default defineEffect({
  id: 'cast/staff_tip',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.08,
  phases: phases(['anticipation', 1.18], ['release', 1.46], ['dissipation', 2.08]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    ice: inks(emitters, {
      cinder: fade('#d6feff', '#66adef'),
      flow: fade('#cffeff', '#3297f9'),
      seeds: fade('#ecfdff', '#3cdaff'),
      aureole: swell('#47bcff', '#7268ff'),
      diamond: fade('#dfefff', '#07ddff'),
      charge: fade('#e2ffff', '#60adfa'),
      bloom: fade('#defcff', '#5df2ff'),
    }),
    lightning: inks(emitters, {
      cinder: swell('#bc89fc', '#753eff'),
      flow: fade('#fcfbff', '#8b64ff'),
      seeds: fade('#fbf1ff', '#814cff'),
      aureole: swell('#8a37ff', '#6202ef'),
      diamond: fade('#fcefff', '#8863fd'),
      charge: fade('#f5deff', '#b471ff'),
      bloom: fade('#fff5ff', '#9457ff'),
    }),
  }),
  emitters,
});
