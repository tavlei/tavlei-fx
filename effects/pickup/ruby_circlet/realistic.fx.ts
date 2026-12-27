// A gold circlet spins into a halo. Three red stones catch fire on collection and throw angular glints upwards.
import { nib } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#eb5a36',
  fire = '#fff188';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('crown', period, ink, fire, { spins: 1, pan: 0, lean: 17, pitch: 4, scale: 1.24 }),
  ...collect('crystals', ink, fire, 9, 0.332),
  ...rays('reign', 'loop', [0, 0.19, -0.496], 9, 1.451, 0.171, period, swell(fire, ink, 0.816), 0.01, 0.213),
  ...[-1, 0, 1].flatMap((s, i) =>
    nib('ruby_' + i, [s * 0.479, 0.474, 0.312], 0.661, 0.426, light, { time: 0.17 * i, phase: 'proc' }),
  ),
];
export default defineEffect({
  id: 'pickup/ruby_circlet',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 4,
  phases: phases(['loop', 4], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
