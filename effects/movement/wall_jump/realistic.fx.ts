// A single boot stamps the wall and pushes off. Stone dust stays near the print as chips rebound.
import { thread, inks } from '../../../spec/src/channel';
import { dustRoll, gritKick } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, paint, phases, part, at, colors } from '../../../spec/src/layers';
const foot: Vec3 = [0.314, 1.327, 0],
  rust = fade('#a88568', '#554032');
const emitters: Emitter[] = [
  ...at(
    foot,
    part({
      id: 'heel',
      phase: 'anticipation',
      rotation: -37,
      size: 0.993,
      lifetime: 1.131,
      color: fade('#594237', '#392d32'),
      render: paint(sprite('pace_tread'), 0),
    }),
  ),
  ...at(
    foot,
    part({
      id: 'crack',
      phase: 'anticipation',
      rotation: 49,
      size: 1.773,
      lifetime: 1.103,
      color: rust,
      render: paint(sprite('ground_crack_a'), -1),
    }),
    0.087,
  ),
  ...dustRoll('dust', foot, [-0.571, 0.079, 0.217], 1.41, 0.859, {
    kind: 'smoke_wisp',
    phase: 'release',
    tilt: -14,
  }),
  ...gritKick('loose', foot, [-0.862, 0.361, 0.141], { phase: 'release', speed: 1.341, life: 0.693, amount: 34 }),
  ...thread('toe', foot, [-1.118, 2.011, 0.097], 0.102, 0.278, rust, {
    phase: 'release',
    rise: 0.174,
    stretch: 0.116,
    tail: 0.41,
    intensity: 0.891,
  }),
];
export default defineEffect({
  id: 'movement/wall_jump',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.218,
  phases: phases(['anticipation', 0.177], ['release', 0.481], ['dissipation', 1.218]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    neutral: inks(emitters, {
      heel: fade('#514a4b', '#322f34'),
      crack: fade('#827b74', '#564b48'),
      dust: fade('#b9b0a4', '#787171', 0.76),
      loose: fade('#dbcebd', '#857674'),
      toe: fade('#cfcec5', '#847969'),
    }),
  }),
  emitters,
});
