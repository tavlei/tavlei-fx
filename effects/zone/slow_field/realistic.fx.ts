// A suspended hourglass casts a cool dome. Suspended specks creep around it and light bends across the surface.
import { inks } from '../../../spec/src/channel';
import { figure } from '../../../spec/src/summoning';
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, foot, puffs, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, glow, phases, part, colors } from '../../../spec/src/layers';
const period = 3.806;
const emitters: Emitter[] = [
  ...foot('frost', period, 3.364, -0.969, '#305276', sprite('zone_puddle_pool')),
  ...foot('rim', period, 3.071, -0.933, '#87d7f5', sprite('scribe_circle'), -2),
  ...curtain(
    'veil',
    [0, -0.138, 0],
    2.618,
    period,
    pulseTone('#619df6', '#b1ecff', 0.719, 0.961),
    'spring_sheen',
    { gain: 1.193, order: 1, material: 'crest' },
  ),
  ...curtain('bend', [0, -0.157, 0.122], 2.218, period, solid('#f6ffff', 0.453), 'scribe_halo', {
    order: 3,
    material: 'glass',
    gain: 1.036,
  }),
  ...curtain(
    'shade',
    [0, -0.157, -0.112],
    2.566,
    period,
    pulseTone('#254377', '#4962b3', 0.723, 0.886),
    'scribe_halo',
    { order: -2 },
  ),
  part({
    id: 'time',
    phase: 'loop',
    lifetime: period,
    space: 'local',
    size: 1.081,
    rotation3d: [0, 12, 11],
    velocity: [0, 0.153, 0],
    gravity: 0.306 / period,
    color: solid('#efffff'),
    render: figure('hour_vessel', 2, 1.114),
  }),
  ...airborne(
    'grain',
    15,
    2.565,
    0.986,
    [0.038, 0.107, 0.011],
    [0.044, 0.131],
    swell('#eafaff', '#74deff'),
    glow(1.341, 4),
    { noise: 0.058, speed: [0.003, 0.018] },
  ),
  ...puffs(
    'sand',
    [0, 0.114, 0.124],
    0.037,
    period,
    0.687,
    [0, -0.443, 0],
    [0.028, 0.055],
    swell('#fae38d', '#ffe4bd'),
    glow(1.557, 3),
    { rate: 25 },
  ),
];
export default defineEffect({
  id: 'zone/slow_field',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 87,
  duration: 3.806,
  phases: phases(['loop', 3.806]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice', {
    wind: inks(emitters, {
      frost: solid('#267869', 0.843),
      rim: solid('#c6ffd5', 0.927),
      veil: pulseTone('#67dace', '#bffbce', 0.694, 0.927),
      shade: pulseTone('#326e65', '#5cae8e', 0.724, 0.884),
      grain: swell('#e3fff7', '#99db94'),
    }),
  }),
  emitters,
  rigView: 'elevated',
  materials: {
    crest: { nodes: [{ node: 'distortion', strength: 0.051, scale: 1.084, scroll: [0.05, 0.09] }] },
    glass: {
      nodes: [{ node: 'refraction', strength: 0.033, scale: 1.019, scroll: [0.036, 0.079], source: 'radial' }],
    },
  },
});
