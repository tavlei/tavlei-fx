// The surface of a dark fuel slick moves more slowly than its rim. Petrol colours gather into bands and leave the edges black.
import { cycle16 } from '../../../spec/src/rupture';
import { inks, nib } from '../../../spec/src/channel';
import { foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  swell,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const period = 3.408;
const emitters: Emitter[] = [
  ...foot('edge', period, 3.474, -0.981, '#28191f', sprite('zone_puddle_pool'), -4, 0.957),
  ...at(
    [0, -0.957, 0],
    part({
      id: 'film',
      phase: 'loop',
      lifetime: period,
      size: 3.33,
      textureSheet: cycle16(),
      rotation: 14,
      color: solid('#ffffff'),
      render: flat(sprite('sky_fuel'), -2, 1.54),
    }),
  ),
  ...foot('glare', period, 2.908, -0.923, '#fa872d', sprite('zone_puddle_sheen'), 0, 0.491),
  ...ring(7, (a, i) =>
    nib(
      'fleck_' + i,
      radial(a, 0.783 + 0.419 * Math.sin(3.11 * i), -0.887),
      0.533,
      0.598,
      swell('#fff3b2', '#ffad2e'),
      { time: (period * i) / 7, phase: 'loop', texture: sprite('spring_glint'), intensity: 1.192 },
    ),
  ),
  ...puffs(
    'vapor',
    [0, -0.764, 0],
    0.381,
    period,
    0.989,
    [0.144, 0.343, 0],
    [0.621, 0.998],
    swell('#72462d', '#55282a', 0.616),
    paint(sprite('smoke_wisp'), 1),
    { sheet, noise: 0.11 },
  ),
];
export default defineEffect({
  id: 'zone/oil',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 87,
  duration: 3.408,
  phases: phases(['loop', 3.408]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    physical: inks(emitters, {
      edge: solid('#1b1c24', 0.98),
      glare: solid('#9bb8d6', 0.494),
      fleck: swell('#f4faff', '#aae4ff'),
      vapor: swell('#54545a', '#444648', 0.485),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
