// A white hare makes two uneven hops over a snow seal. Each landing puffs out loose powder before its ears settle.
import { haze } from '../../../spec/src/channel';
import { shimmer } from '../../../spec/src/remedies';
import { companion, calling, pawprint, plumeFan } from '../../../spec/src/bestiary';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const ink = '#36b8ea',
  fire = '#defdff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...calling(ink, fire, 'gate_silver', 2.299, 0.488),

  ...plumeFan(9, light, 0.488, 0.897),
  ...companion(
    'hop',
    'hare',
    (t) => {
      const h =
        t < 0.47
          ? Math.sin((Math.PI * t) / 0.47) * 0.765
          : t < 0.8
            ? 0.377 * Math.sin((Math.PI * (t - 0.47)) / 0.33)
            : 0;
      return {
        p: [-0.687 + 1.131 * Math.min(t / 0.81, 1), 0.039 + h, 0.171 * t],
        rot: [h * 14, 33 - 42 * t, -9 * h],
        size: 0.807 + 0.024 * Math.sin(t * 15),
      };
    },
    { gain: 0.981 },
  ),
  ...pawprint('step_one', [-0.062, 0.036, 0.173], 0.794, ink),
  ...pawprint('step_two', [0.434, 0.036, 0.145], 1.338, '#93ebfd'),
  ...shimmer(
    'flake',
    'release',
    [0, 1.539, 0],
    0.669,
    51,
    1.587,
    0.201,
    swell(fire, ink),
    0.063,
    -0.409,
    'snow_flake',
  ),
  ...haze('shadow', [0, 1.12, -0.332], 3.427, 1.486, {
    tint: '#293759',
    time: 0.127,
    phase: 'release',
    gain: 0.947,
    order: -3,
  }),
];
export default defineEffect({
  id: 'summon/snow_hare',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 92,
  duration: 2.414,
  phases: phases(['anticipation', 0.488], ['release', 2.192], ['dissipation', 2.414]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
