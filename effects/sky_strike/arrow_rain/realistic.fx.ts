// A volley of red-fletched arrows arrives along a slanted arc. The shafts stick at their measured contact points while hot specks drift away.
import { plume, grains } from '../../../spec/src/debris';
import { plunge, chaff } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, swell, flat, phases, part, at, radial, colors } from '../../../spec/src/layers';
const rain = Array.from({ length: 8 }, (_, i) => {
  const index = [0, 4, 2, 7, 5, 1, 6, 3][i]!;
  const p = radial(index * 2.4, 0.29 + 0.092 * index, 0.018);
  const delay = 0.125 * i;
  const top: Vec3 = [p[0] - 0.61, 1.74 + (i % 3) * 0.077, p[2] - 0.084];
  return [
    ...plunge({
      id: 'arrow_' + i,
      model: 'fletched_arrow',
      top,
      foot: p,
      turn: [-4, 11 * i, 16],
      size: 1.01 + 0.078 * (i % 3),
      lead: 0.58,
      delay,
      flight: 0.37 + 0.026 * (i % 3),
      gravity: 7.9,
      hang: 2.51 - delay,
      glow: fade('#ffc781', '#e55311', 0.84),
    }),
    ...chaff('spit_' + i, p, delay),
    ...at(
      p,
      part({
        id: 'singe_' + i,
        phase: 'impact',
        size: 0.53,
        lifetime: 2.36 - delay,
        color: fade('#4b3931', '#47312b'),
        render: flat(sprite('pit_metal'), -1),
      }),
      delay,
    ),
  ];
}).flat();
const emitters: Emitter[] = [
  part({
    id: 'mark',
    phase: 'telegraph',
    lifetime: 0.79,
    size: 2.43,
    color: swell('#9e481b', '#e6943c'),
    render: flat(sprite('pressure_scour')),
  }),
  ...rain,
  plume('smoke', 'smoke_wisp', swell('#d8986a', '#8b7c72'), 2.16, 1.94, 0.29, [0.26, 0.32, 0.04], 0.73),
  grains('ashes', 41, 0.65, 0.59, 1.37, 2.69, [0.43, 1.05], [0.013, 0.04], fade('#f9bd46', '#e36719')),
];
export default defineEffect({
  id: 'sky_strike/arrow_rain',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 3.23,
  phases: phases(['telegraph', 0.58], ['impact', 1.95], ['linger', 2.45], ['dissipation', 3.23]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    physical: {
      smoke: swell('#c6b599', '#8f8a82'),
      mark: swell('#aaa096', '#82796d'),
      ashes: fade('#ada688', '#786853'),
      ...Object.fromEntries(
        Array.from({ length: 8 }, (_, i) => ['arrow_' + i + '_trail', fade('#9ea9af', '#8a8b88', 0.52)]),
      ),
    },
  }),
  emitters,
});
