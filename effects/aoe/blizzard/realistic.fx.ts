// A crown of ice chips forms in a moving wall of snow. Flakes spiral past a low frost cloud while a brittle fracture spreads underfoot.
import { fracture, stamp, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  drift,
  fade,
  swell,
  paint,
  flat,
  taper,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'warn',
    phase: 'telegraph',
    lifetime: 0.56,
    size: 3.56,
    color: swell('#3476af', '#dbeeff'),
    render: flat(sprite('pressure_scour')),
  }),
  stamp('frost', 'pit_star', 3.34, fade('#d2f2ff', '#87bcde'), 2.66),
  stamp('ice', 'pit_silt', 3.25, fade('#507798', '#2f526e'), 2.44, 0.078, -2),
  part({
    id: 'squall',
    phase: 'impact',
    lifetime: 2.64,
    size: 1.27,
    textureSheet: { cols: 64, rows: 1, frames: 63, mode: 'lifetime', cycles: 4 },
    color: swell('#97bfd9', '#6b95bc', 0.9),
    render: taper(0.824, 1.02, 0.97, sprite('vortex_whirlwind_wisps_up'), 1, 42),
  }),
  part({
    id: 'ice_cloud',
    phase: 'impact',
    size: 2.92,
    lifetime: 2.21,
    textureSheet: { ...sheet, cycles: 3 },
    color: swell('#819fb7', '#bfd3df', 0.71),
    render: flat(sprite('swirl_surface_foam'), 0, 1.38),
  }),
  ...ring(12, (a, i) =>
    at(
      radial(a, 0.921, 1.46),
      part({
        id: 'flake_' + i,
        phase: 'impact',
        count: 8,
        lifetime: [0.72, 1.64],
        shape: sphere(0.154),
        speed: [0.15, 0.28],
        size: [0.036, 0.107],
        velocity: radial(a + 2.26, 0.76, -0.746),
        noise: drift(0.22),
        color: swell('#edfbff', '#90bee0'),
        render: paint(sprite('snow_flake_soft'), 2, 1.25),
      }),
      0.087 * i,
    ),
  ),
  fracture('splinters', 32, 2.61, 1.74, [0.123, 0.244], fade('#e6f9ff', '#5592bc'), 'facet_chips', {
    time: 0.38,
    life: [0.71, 1.28],
  }),
  skirt('whiteout', swell('#91aaba', '#6a9cb8', 0.51), 0.72, 0.58, 1.52, 0.42),
];
export default defineEffect({
  id: 'aoe/blizzard',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 3.14,
  phases: phases(['telegraph', 0.4], ['impact', 1.66], ['hold', 2.23], ['dissipation', 3.14]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
