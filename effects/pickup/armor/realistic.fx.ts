// A steel cuirass turns slowly, with a narrow glint on the collar. Collect it to raise a shield of light.
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { floatItem, pickupLight, rays, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { gradient, fade, phases, colors } from '../../../spec/src/layers';
const ringlight = gradient([0, '#ddb580', 0.68], [0.52, '#ffeab5', 1], [1, '#ddb580', 0.68]);
const metal = fade('#ffffff', '#9ec9ff');
const emitters: Emitter[] = [
  ...floatItem('cuirass', 1.29, 2.4, { steps: 36, turns: 1, bob: 0.061, tilt: [4, -14, 0] }),
  ...pickupLight(2.4, 1.741, ringlight),
  ...haze('hollow', [0, 0, -0.09], 1.93, 2.437, { phase: 'loop', tint: '#192e48' }),
  ...nib('shine', [0.203, 0.571, 0.139], 0.934, 0.754, metal, { phase: 'loop', time: 0.174 }),
  ...thread('glint', [-0.491, 0.44, 0.299], [0.417, 0.24, 0.316], 0.049, 0.41, metal, {
    phase: 'loop',
    time: 1.579,
    stretch: 0.087,
  }),
  ...inscription(
    'plate',
    [
      [0, 0.86, 0.24],
      [0.772, 0.589, 0.24],
      [0.66, -0.181, 0.243],
      [0.38, -0.608, 0.238],
      [0, -0.82, 0.193],
      [-0.38, -0.608, 0.238],
      [-0.66, -0.181, 0.243],
      [-0.772, 0.589, 0.24],
      [0, 0.86, 0.24],
    ],
    0.056,
    0.218,
    0.633,
    metal,
    { phase: 'proc', intensity: 1.92 },
  ),
  ...rays('shineout', 'proc', [0, 0, 0], 10, 1.39, 0.14, 0.547, metal),
  ...foil('embers', 'proc', [0, 0.132, 0], 0.71, 0.142, 0.867, 37, metal),
];
export default defineEffect({
  id: 'pickup/armor',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 80,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.06]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    neutral: inks(emitters, {
      shine: fade('#fff7c9', '#e4b986'),
      glint: fade('#fff8f1', '#e7a771'),
      plate: fade('#ffe8ac', '#cd7e29'),
      shineout: fade('#ffe19e', '#c7741a'),
      embers: fade('#fff7dc', '#f9ce7e'),
    }),
  }),
  emitters,
});
