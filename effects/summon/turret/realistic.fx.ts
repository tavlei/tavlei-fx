// A pedestal drops onto the pad, then an optical head slots into the socket and comes online.
import { descent } from '../../../spec/src/skyfall';
import { inks, nib } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { dustRoll, gritKick } from '../../../spec/src/momentum';
import { stage, solidify, dais, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, flat, phases, part, at, colors } from '../../../spec/src/layers';
const spark = fade('#fffae3', '#faaf52'),
  beam = fade('#70f7ff', '#397fc9');
const emitters: Emitter[] = [
  ...dais(2.41, 2.59, fade('#a3957e', '#744c2b'), 'ground_crack_b'),
  ...stage('landing', 'sentry_base', [0, 1.822, 0], 0, 0.618, 1.43, {
    hue: solidify('#ffeacb', 0.127, 0.941),
    gravity: 8.317,
    velocity: descent([0, 1.822, 0], [0, 0.013, 0], 0.618, 8.317),
    spin: [0, -29, 0],
  }),
  ...stage('base', 'sentry_base', [0, 0.021, 0], 0.602, 1.996, 1.43, {
    spin: [0, -29, 0],
    hue: vanishCoat('#ffeacb', 0.839),
  }),
  ...stage('turret', 'sentry_eye', [0, 1.211, 0.018], 0, 1.913, 1.41, {
    phase: 'release',
    spin: [6, -29, 0],
    hue: solidify('#fffafa', 0.117, 0.869),
    curve: [
      [0, 0.048],
      [0.211, 1.05],
      [0.31, 1],
      [1, 1],
    ],
  }),
  ...dustRoll('dust', [0, 0.066, 0], [0.115, 0.269, 0.055], 1.871, 1.091, { phase: 'release' }),
  ...gritKick('grit', [0, 0.09, 0], [0, 1.134, 0.161], { phase: 'release', amount: 42, speed: 1.786 }),
  ...nib('lamp', [-0.276, 1.154, 0.559], 1.067, 1.164, beam, { phase: 'release', time: 0.337 }),
  ...foil('check', 'release', [0.057, 0.439, 0], 0.69, 0.121, 0.777, 21, spark),
  ...at(
    [0, 0.423, 0],
    part({
      id: 'pad',
      phase: 'release',
      size: 1.836,
      lifetime: 1.168,
      sizeOverLifetime: [
        [0, 0.139],
        [0.484, 1],
        [1, 1.25],
      ],
      color: spark,
      render: flat(sprite('pressure_lip'), 2, 1.147),
    }),
  ),
];
export default defineEffect({
  id: 'summon/turret',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 82,
  duration: 2.742,
  phases: phases(['anticipation', 0.707], ['release', 1.493], ['dissipation', 2.742]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    lightning: inks(emitters, {
      support: fade('#569de9', '#3162ac'),
      check: fade('#a4fcff', '#4081ff'),
      lamp: fade('#f0fcff', '#585eff'),
      pad: fade('#78fcff', '#2785ff'),
    }),
  }),
  emitters,
});
