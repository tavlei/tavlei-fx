// Two coiling flames meet at the blue stone on a small forest familiar. The fox springs up and lands on a scorched circle.
import { thread, inks, nib, haze } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { stage, dais, vortexTrail, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  bounce,
  drift,
  fade,
  swell,
  solid,
  streak,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const gold = fade('#fff0a9', '#ff8816'),
  coal = swell('#ff830f', '#b32012');
const emitters: Emitter[] = [
  ...dais(2.409, 2.459, coal, 'gate_silt'),
  ...haze('soot', [0, 0.74, -0.14], 2.394, 1.846, { tint: '#6a3e32', time: 0.089 }),
  ...ring(2, (a, i) =>
    vortexTrail('curl_' + i, 'anticipation', i * 0.5, 1.187, 0.153, 0.87, 0.706, 0.695, 0.529, gold, {
      width: 0.122,
      steps: 21,
    }),
  ),
  ...ring(14, (a, i) =>
    thread('mote_' + i, radial(a, 1.192, 0.174), [0, 0.546, 0.138], 0.052, 0.367, gold, {
      time: i * 0.041,
      rise: 0.236,
      spread: 0.117,
      count: 5,
      stretch: 0.079,
    }),
  ),
  ...stage('leap', 'emberkit', [0, 0.051, 0.034], 0, 0.658, 1.273, {
    phase: 'release',
    velocity: [0, 1.913, 0],
    gravity: 5.864,
    spin: [0, -12, 0],
    gain: 1.034,
    hue: solid('#fff5e3'),
    curve: [
      [0, 0.02],
      [0.317, 1.062],
      [0.713, 1],
      [1, 1],
    ],
  }),
  ...stage('kit', 'emberkit', [0, 0.058, 0.034], 0.65, 1.166, 1.273, {
    phase: 'release',
    spin: [0, -12, 0],
    gain: 1.034,
    hue: vanishCoat('#fff5e3', 0.727),
    curve: [
      [0, 1],
      [0.074, 0.955],
      [0.192, 1],
      [1, 1.039],
    ],
  }),
  ...nib('collar', [-0.067, 0.612, 0.447], 0.498, 0.561, gold, {
    phase: 'release',
    time: 0.692,
    intensity: 1.42,
    texture: sprite('pit_star'),
  }),
  ...at(
    [0, 0.611, -0.194],
    part({
      id: 'burst',
      phase: 'release',
      count: 59,
      size: [0.024, 0.076],
      speed: [0.414, 1.929],
      shape: sphere(0.226),
      velocity: [0.014, 0.74, 0],
      noise: drift(0.366),
      gravity: 2.52,
      collision: bounce,
      lifetime: [0.341, 1.042],
      color: gold,
      render: streak(0.052, 2, 1.451),
    }),
  ),
  ...dustRoll('settle', [0, 0.081, 0.054], [0.082, 0.19, 0.117], 1.382, 0.788, {
    phase: 'release',
    time: 0.639,
    dye: fade('#bf6532', '#754039', 0.921),
  }),
];
export default defineEffect({
  id: 'summon/familiar',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 82,
  duration: 2.691,
  phases: phases(['anticipation', 0.782], ['release', 1.763], ['dissipation', 2.691]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    nature: inks(emitters, {
      support: swell('#aaf249', '#417d31'),
      curl: fade('#e7ffc1', '#7ecf57'),
      mote: fade('#f6ffb0', '#5ffc98'),
      collar: fade('#eeffcc', '#6cf379'),
      burst: fade('#fbffbd', '#60d949'),
      settle: fade('#91b256', '#547a42', 0.746),
    }),
  }),
  emitters,
});
