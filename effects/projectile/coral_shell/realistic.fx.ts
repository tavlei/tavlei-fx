// A pink horned conch flips over its lip and breaks into a tide of multicolored bubbles.
import { spray } from '../../../spec/src/debris';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, drift, fade, swell, paint, phases, part, tau, colors } from '../../../spec/src/layers';
const ink = '#00bcd2',
  fire = '#faffec',
  flight = 1.05;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.194, ink, fire),
  ...shot('conch', flight, 0.571, (u) => [11, 12 * Math.sin(tau * u), -579 * u]),
  ...contrail(flight, ink, fire, 0.183),
  part({
    id: 'froth',
    phase: 'impact',
    count: 38,
    size: [0.053, 0.377],
    shape: sphere(0.093),
    speed: [0.177, 1.119],
    velocity: [-0.111, 0.446, 0.02],
    noise: drift(0.313),
    color: swell(fire, ink),
    render: paint(sprite('zone_bubble'), 2, 1.72),
    lifetime: [0.531, 1.029],
  }),
  detonate('wave', 1.668, 0.442, '#e72d6c', '#ffdec2', { mask: 'spring_glint' }),
  spray('tide', [0.012, 0.873, 0.07], 1.293, 22, light, [0.323, 0.61], [0.037, 0.083]),
];
export default defineEffect({
  id: 'projectile/coral_shell',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.524,
  phases: phases(['anticipation', 0.194], ['travel', 1.244], ['impact', 1.56], ['dissipation', 2.524]),
  motion: { kind: 'arc', height: 0.809 },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
