// A ring of dolmens climbing from low rubble to a tall trilithon.
import { plume } from '../../../spec/src/debris';
import { shunt } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, fade, swell, glow, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';
const ink = '#415549',
  fire = '#82ffc2',
  delay = 0.645,
  life = 1.89;
const emitters: Emitter[] = [
  ...burstCore('standing', 'astral', 'silt', ink, fire, delay, life, 6, 0.917, 0.322),
  ...bindPoint('target', [
    ...ring(
      6,
      (a, i) =>
        at(
          radial(a, 0.901, 0.145),
          part({
            id: 'draft_' + i,
            phase: 'impact',
            lifetime: 0.813,
            size: [0.065, 0.21],
            color: swell(fire, ink),
            count: 5,
            velocity: [0, 1.144, 0],
            shape: sphere(0.083),
            speed: [0.12, 0.289],
            render: glow(1.354),
          }),
          0.038 + i * 0.113,
        ),
      0.512,
    ),
    ...shunt('shale', 8, 1.318, 1.973, fade('#f7e0bb', '#594947')),
    plume('fog', 'smoke_billow', swell('#cbead7', ink), 2.311, 0.993, 0.08, [0, 0.096, 0.11], 0.652),
  ]),
];
export default defineEffect({
  id: 'aoe/dolmen',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 2.965,
  phases: phases(['telegraph', 0.645], ['impact', 1.465], ['linger', 2.535], ['dissipation', 2.965]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
