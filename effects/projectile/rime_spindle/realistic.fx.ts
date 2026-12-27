// A spinning spindle of frost shatters into flat ice shards. A snow crystal hangs for a moment.
import { fracture } from '../../../spec/src/debris';
import { cycling } from '../../../spec/src/momentum';
import { shot, contrail, drawBow } from '../../../spec/src/artillery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, paint, glow, phases, part, tau, colors } from '../../../spec/src/layers';
const ink = '#4786f5',
  fire = '#d4ffff',
  flight = 0.65;
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...drawBow(0.192, ink, fire),
  ...shot('needle', flight, 0.697, (u) => [360 * u, 3, 4 * Math.cos(tau * u)]),
  ...contrail(flight, ink, fire, 0.149),
  fracture('shards', 39, 2.28, 1.77, [0.058, 0.264], light, 'facet_chips', { bias: [-0.569, 0.175, 0.024] }),
  part({
    id: 'crystal',
    phase: 'impact',
    size: 1.142,
    lifetime: 0.679,
    rotation: 29,
    textureSheet: cycling(20),
    velocity: [0, 0.313, 0.049],
    sizeOverLifetime: [
      [0, 0.123],
      [0.467, 1],
      [1, 1.17],
    ],
    color: fade('#24447d', '#25235e'),
    render: paint(sprite('seal_rime'), 1, 1.171),
  }),
  part({
    id: 'flurry',
    phase: 'impact',
    size: 1.112,
    lifetime: 0.649,
    rotation: 29,
    textureSheet: cycling(20),
    velocity: [0, 0.313, 0.049],
    sizeOverLifetime: [
      [0, 0.123],
      [0.467, 1],
      [1, 1.17],
    ],
    color: light,
    render: glow(1.214, 2, sprite('seal_rime')),
  }),
];
export default defineEffect({
  id: 'projectile/rime_spindle',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 96,
  duration: 2.122,
  phases: phases(['anticipation', 0.192], ['travel', 0.842], ['impact', 1.158], ['dissipation', 2.122]),
  motion: { kind: 'straight' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
