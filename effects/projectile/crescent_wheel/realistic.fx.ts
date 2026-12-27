// Eight hooked red blades saw through the air. The return stroke tears open a thin red cut.
import { spray } from '../../../spec/src/debris';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#d11f44',
  fire = '#ffba89',
  flight = 0.95;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.21, ink, fire),
  ...shot('wheel', flight, 0.552, (u) => [-12 - 27 * Math.cos(Math.PI * u), 15, -738 * u]),
  ...contrail(flight, ink, fire, 0.213),
  detonate('edge', 2.38, 0.554, ink, fire, { mask: 'optic_lens', turn: 29 }),
  detonate('claw', 1.53, 0.347, ink, fire, { mask: 'optic_lens', turn: 57, delay: 0.177 }),
  spray('cuts', [-0.513, 1.21, 0.083], 2.364, 53, light, [0.257, 0.63], [0.046, 0.104]),
];
export default defineEffect({
  id: 'projectile/crescent_wheel',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.44,
  phases: phases(['anticipation', 0.21], ['travel', 1.16], ['impact', 1.476], ['dissipation', 2.44]),
  motion: { kind: 'homing', height: 0.432 },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
