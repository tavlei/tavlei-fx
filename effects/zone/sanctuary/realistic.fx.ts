// Twin buds bend inward over a small altar, sheltering an ivory flower. The circle breathes outward while flecks of gold rise.
import { inks, nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { echoAt } from '../../../spec/src/wayfinding';
import { fixture, curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, glow, phases, ring, colors } from '../../../spec/src/layers';
const period = 3.764;
const emitters: Emitter[] = [
  ...foot('shade', period, 3.443, -0.959, '#1c5548', sprite('zone_puddle_pool')),
  ...foot('seal', period, 3.148, -0.923, '#d4e97c', sprite('scribe_circle'), -2),
  ...fixture('sanctum', period, 1.217, [0, -0.912, 0], -11, 1.098),
  ...curtain(
    'light',
    [0, 0.05, -0.154],
    2.119,
    period,
    pulseTone('#749c3b', '#d8d364', 0.358, 0.666),
    'scribe_halo',
    { order: -1 },
  ),
  ...ring(3, (a, i) =>
    echoAt('praise_' + i, [0, -0.888, 0], 2.917, 1.543, swell('#e2ffa4', '#67ad66'), 'loop', (period * i) / 3),
  ),
  ...puffs(
    'bloom',
    [0, -0.538, 0],
    0.641,
    period,
    1.562,
    [0, 0.617, 0],
    [0.081, 0.224],
    swell('#ffffce', '#fae451'),
    glow(1.552, 4, sprite('spring_bud')),
    { rate: 21, count: 3, noise: 0.139, speed: [0.048, 0.231] },
  ),
  ...nib('heart', [0, 0.244, 0.113], 1.531, 1.346, swell('#fffcd4', '#ffe469'), {
    phase: 'loop',
    time: 1.37,
    texture: sprite('sky_sparkle'),
  }),
];
export default defineEffect({
  id: 'zone/sanctuary',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 87,
  duration: 3.764,
  phases: phases(['loop', 3.764]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    water: inks(emitters, {
      shade: solid('#1c4361', 0.856),
      seal: solid('#5dd4fc', 0.86),
      structure: solid('#c6ecfc'),
      light: pulseTone('#388d9e', '#51abc9', 0.379, 0.717),
      praise: swell('#b4fffc', '#347bcb'),
      bloom: swell('#e3ffff', '#8adfff'),
      heart: swell('#ffffff', '#72cbff'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
