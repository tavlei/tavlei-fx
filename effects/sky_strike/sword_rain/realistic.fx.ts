// Five long blades punch through the air in a spiral. The last lands upright in the centre as sparks rake the facets of the four outer hilts.
import { filings, aperture } from '../../../spec/src/voltage';
import { stamp, skirt } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { plunge, shadeBelow } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, flat, phases, part, at, radial, tau, colors } from '../../../spec/src/layers';
const volley = Array.from({ length: 5 }, (_, i) => {
  const a = (i * tau) / 4 + 0.48,
    foot = radial(a, i === 4 ? 0 : 0.876, 0.037),
    tilt = i === 4 ? 0 : -14 * Math.cos(a);
  const delay = 0.183 * i,
    size = i === 4 ? 1.067 : 0.713;
  const top: Vec3 = [foot[0] * 1.27, i === 4 ? 1.328 : 1.51, foot[2] * 1.127];
  return [
    ...plunge({
      id: 'steel_' + i,
      model: 'watch_blade',
      foot,
      top,
      turn: [i === 4 ? 7 : 9 * Math.sin(a), i * 31, tilt],
      size,
      lead: 0.557,
      delay,
      flight: i === 4 ? 0.251 : 0.312,
      hang: 2.75 - delay,
      glow: fade('#cddcff', '#5687c2', 0.78),
    }),
    ...at(
      foot,
      part({
        id: 'spill_' + i,
        phase: 'impact',
        size: i === 4 ? 1.29 : 0.79,
        lifetime: 0.468,
        color: fade('#fff0bd', '#c6924d'),
        render: paint(sprite('contact_burst'), 2, 1.4),
      }),
      delay,
    ),
    ...at(foot, filings('sparks_' + i, 'impact', 15, 1.14, radial(a, 0.42, 1.37), 0.71), delay),
    ...at(
      foot,
      part({
        id: 'cut_' + i,
        phase: 'impact',
        lifetime: 2.61 - delay,
        size: 0.86,
        color: fade('#73644b', '#403725'),
        render: flat(sprite('pit_star'), -2),
      }),
      delay,
    ),
  ];
}).flat();
const emitters: Emitter[] = [
  shadeBelow(2.74, 0.557),
  ...volley,
  stamp('seam', 'ground_crack_b', 3.18, fade('#9e9785', '#62564a'), 1.99, 0.73),
  front('surge', 3.73, 0.79, fade('#c4c9cf', '#898477'), 0.763),
  ...at([0, 1.136, 0.014], aperture('flash', 'impact', 0, 1.91, 0.48, fade('#fff8e7', '#cca164')), 0.819),
  skirt('dust', swell('#9e9081', '#877865', 0.63), 0.84, 0.83, 1.34, 0.65),
];
export default defineEffect({
  id: 'sky_strike/sword_rain',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  seed: 78,
  duration: 3.48,
  phases: phases(['telegraph', 0.557], ['impact', 1.75], ['linger', 2.61], ['dissipation', 3.48]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    lightning: {
      seam: fade('#79b4f7', '#264767'),
      flash: fade('#e8ffff', '#4b84ee'),
      ...Object.fromEntries(
        Array.from({ length: 5 }, (_, i) => ['steel_' + i + '_trail', fade('#99f4ff', '#1a6ce3')]),
      ),
      ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => ['spill_' + i, fade('#c4e8ff', '#5794eb')])),
    },
  }),
  emitters,
});
