// A swaying brass bell rings three times, each sound wave wider and softer than the previous one.
import { plume } from '../../../spec/src/debris';
import { ringSpray } from '../../../spec/src/rupture';
import { shot, contrail, drawBow, detonate } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, tau, colors } from '../../../spec/src/layers';
const ink = '#6feafb',
  fire = '#fff2aa',
  flight = 1.1;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.332, ink, fire),
  ...shot('bell', flight, 0.719, (u) => [-8, 17, 41 * Math.sin(1.5 * tau * u)]),
  ...contrail(flight, ink, fire, 0.123),
  ...Array.from({ length: 3 }, (_, i) =>
    detonate('peal_' + i, 1.62 + 0.32 * i, 0.691, ink, fire, {
      mask: 'gate_gleam',
      delay: i * 0.217,
      turn: i * 57,
    }),
  ),
  ...ringSpray('echo', 7, 0.367, 1.542, light),
  plume('dust', 'dust_kick', swell(fire, ink, 0.416), 1.21, 0.877, 0.244),
];
export default defineEffect({
  id: 'projectile/flying_bell',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.712,
  phases: phases(['anticipation', 0.332], ['travel', 1.432], ['impact', 1.748], ['dissipation', 2.712]),
  motion: { kind: 'arc', height: 0.491 },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
