// A pale wolf bounds out of a cobalt mark. Cold breath spills from its muzzle and three shards of frost sweep past its paws.
import { thread, haze } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { companion, calling, pawprint, plumeFan } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const ink = '#3c78fe',
  fire = '#76faff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'sign_range', 2.641, 0.51),

  ...plumeFan(15, light, 0.51, 1.25),
  ...companion('wolf', 'frost_hound', (u, a) => ({
    p: [
      -0.676 + 1.012 * Math.min(u * 2, 1),
      0.041 + 0.663 * Math.max(0, Math.sin(a)),
      -0.873 + 1.102 * Math.min(1, 2 * u),
    ],
    rot: [5 * Math.sin(2 * a), 35 - 69 * Math.min(u * 1.391, 1), -0.43],
  })),
  ...pawprint('snow', [0.212, 0.047, 0.481], 0.829, ink),
  ...dustRoll('cold', [-0.093, 0.941, 1.044], [-0.849, 0.179, 0.351], 0.849, 0.662, {
    phase: 'release',
    time: 0.997,
    dye: swell('#a2feff', '#6f9bd8'),
  }),
  ...ring(3, (_, i) =>
    thread('blade_' + i, [1.245, 0.124, 0.223 * i], [-1.471, 0.187, 0.18 * i], 0.096, 0.543, light, {
      phase: 'release',
      time: 0.619 + i * 0.126,
      rise: 0.066,
      count: 6,
      spread: 0.064,
      stretch: 0.139,
    }),
  ),
  ...haze('shadow', [0, 1.12, -0.332], 3.427, 1.486, {
    tint: '#323467',
    time: 0.127,
    phase: 'release',
    gain: 0.947,
    order: -3,
  }),
];
export default defineEffect({
  id: 'summon/frost_hound',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.436,
  phases: phases(['anticipation', 0.51], ['release', 2.214], ['dissipation', 2.436]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
