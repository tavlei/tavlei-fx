// A broad bearded axe turns end over end and sticks at an angle in a cloud of splinters.
import { plume, spray } from '../../../spec/src/debris';
import { figure } from '../../../spec/src/summoning';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { chips, gradient, fade, swell, phases, part, colors } from '../../../spec/src/layers';
const ink = '#db9b59',
  fire = '#fff7b9',
  flight = 1;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.286, ink, fire),
  ...shot('hatchet', flight, 0.667, (u) => [-14, 7, -601 * u + 155]),
  ...contrail(flight, ink, fire, 0.088),
  part({
    id: 'stuck',
    phase: 'impact',
    aim: true,
    lifetime: 0.98,
    size: 0.623,
    rotation3d: [-14, 7, -50],
    color: gradient([0, '#ffffff', 1], [0.62, '#ffffff', 1], [1, '#ffffff', 0]),
    render: figure('shot_hatchet', 2, 1.32),
  }),
  spray('chips', [-1.266, 1.22, 0], 1.889, 28, light, [0.271, 0.62], [0.03, 0.082]),
  plume('cut', 'debris_burst', swell('#ffaa68', '#4a2b39'), 1.751, 0.81, 0.026),
];
export default defineEffect({
  id: 'projectile/bearded_axe',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.566,
  phases: phases(['anticipation', 0.286], ['travel', 1.286], ['impact', 1.602], ['dissipation', 2.566]),
  motion: { kind: 'arc', height: 0.614 },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
