// A standing silhouette unravels into ascending foam. Bubbles pop from the head down and leave a sinking pool behind.
import { bands, bloom, implode, ink } from '../../../spec/src/cels';
import { foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  drift,
  fade,
  paint,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    Array.from({ length: 10 }, (_, i) => {
      const limb = i < 5;
      const x = limb ? 0.193 - i * 0.026 : 0.247 + (i - 5) * 0.069;
      const y = limb ? 0.093 + i * 0.142 : 1.329 - (i - 5) * 0.092;
      return at(
        [x * s, y, 0],
        part({
          id: 'limb_' + (s + 1) + '_' + i,
          phase: 'impact',
          count: 6,
          shape: sphere(0.081),
          size: [0.093, 0.153],
          lifetime: limb ? 1.262 - i * 0.073 : 0.742 + i * 0.051,
          speed: 0.125,
          velocity: [s * 0.063, 0.251, 0],
          noise: drift(0.169),
          sizeOverLifetime: implode,
          color: bands([0, '#145197'], [0.311, '#2ccdd8'], [0.713, '#dbffff']),
          render: paint('disc', 1),
        }),
      );
    }).flat(),
  ),
  ...Array.from({ length: 6 }, (_, i) =>
    at(
      [0, 0.69 + i * 0.169 + (i === 5 ? 0.143 : 0), 0],
      part({
        id: 'outline_' + i,
        phase: 'impact',
        count: 9,
        shape: sphere(i === 5 ? 0.177 : i === 4 ? 0.094 : 0.149),
        size: [0.153, 0.226],
        lifetime: 0.981 - 0.089 * i,
        speed: 0.169,
        velocity: [0, 0.315, 0],
        noise: drift(0.139),
        sizeOverLifetime: implode,
        color: bands([0, '#1c64a5'], [0.261, '#35cbd2'], [0.763, '#e8ffff']),
        render: paint('disc', 1),
      }),
    ),
  ).flat(),
  ...ring(12, (a, i) =>
    at(
      radial(a, 0.379, 0.124 + i * 0.125),
      part({
        id: 'bubble_' + i,
        phase: 'linger',
        size: 0.435 - (i % 3) * 0.059,
        lifetime: 0.882,
        velocity: radial(a, 0.488, 0.822),
        sizeOverLifetime: bloom,
        color: ink('#3dacc5'),
        render: paint('ring_hard', 2),
      }),
      (11 - i) * 0.054,
    ),
  ),
  foamRing({ id: 'last', phase: 'linger', size: 2.817, lifetime: 1.409 }),
  part({
    id: 'pool',
    phase: 'impact',
    size: 2.151,
    lifetime: 1.998,
    color: fade('#166495', '#097a9d'),
    sizeOverLifetime: implode,
    render: flat('disc', -3),
  }),
];
export default defineEffect({
  id: 'death/sea_foam',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 72,
  duration: 2.117,
  phases: phases(['impact', 0.378], ['linger', 1.173], ['dissipation', 2.117]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
