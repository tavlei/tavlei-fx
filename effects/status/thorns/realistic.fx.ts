// Bramble canes curve in opposite directions across the wearer. Gold thorns shoot back with each hit and a shower of leaves follows.
import { figure } from '../../../spec/src/summoning';
import { mantle } from '../../../spec/src/remedies';
import { suit, answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  sheet,
  fade,
  swell,
  solid,
  paint,
  glow,
  streak,
  phases,
  part,
  colors,
} from '../../../spec/src/layers';
const period = 2.614;
const emitters: Emitter[] = [
  suit('briar', period, 1.073, [5, 0, 0]),
  part({
    id: 'briar_inner',
    phase: 'loop',
    lifetime: period,
    size: 0.874,
    space: 'local',
    rotation3d: [-9, 176, 17],
    color: solid('#cae6be'),
    render: figure('briar', 1, 1.238),
  }),
  skin('bark', period, 2.366, pulseTone('#123930', '#1f6133', 0.598, 0.893)),
  ...mantle('flecks', 12, 1.114, 0.119, 0.786, [0, 0.114, 0], swell('#f6ed94', '#9ced70'), glow(1.384), {
    curl: 0.219,
  }),
  ...mantle(
    'buds',
    4,
    1.437,
    0.181,
    0.596,
    [-0.059, -0.237, 0],
    swell('#88cc45', '#496619'),
    paint(sprite('leaf_tumble_b'), 2),
    { sheet, curl: 0.19, gravity: 0.256 },
  ),
  eject(
    'counter',
    0.461,
    19,
    0.446,
    0.193,
    2.037,
    [0, 0.142, 0.06],
    0.158,
    fade('#ffe28b', '#de9328'),
    streak(0.138, 3, 1.347, sprite('pressure_thorn')),
  ),
  eject(
    'leaves',
    0.339,
    14,
    0.862,
    0.311,
    1.12,
    [0, 0.428, 0.127],
    1.821,
    fade('#d6df3e', '#298d46'),
    paint(sprite('leaf_tumble_a'), 4),
    { sheet, curl: 0.233 },
  ),
  ...answer('thornring', [0, 0, 0], 2.137, 0.414, '#fff19e', '#a8dc47', 'pace_pressure'),
];
export default defineEffect({
  id: 'status/thorns',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.614,
  phases: phases(['loop', 2.614], ['proc', 0.913]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
