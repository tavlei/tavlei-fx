// A low collapse of ash races over the ground in lobes. A red core lights the inside of the cloud and cools into grey smoke.
import { cel, bands, bloom, glint } from '../../../spec/src/cels';
import { blast, plume } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, drift, paint, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'melt',
    phase: 'impact',
    map: 'forge_caldera',
    frames: 24,
    ground: true,
    size: 2.89,
    lifetime: 1.957,
    order: -3,
    sizeOverLifetime: bloom,
  }),
  ...ring(9, (a, i) =>
    at(
      radial(a, 0.243, 0.094),
      cel({
        id: 'roll_' + i,
        phase: 'impact',
        map: 'forge_cloud',
        frames: 24,
        size: 1.16 + (i % 3) * 0.284,
        lifetime: 1.64 + (i % 3) * 0.156,
        velocity: radial(a, 0.624, 0.139),
        noise: drift(0.119),
        rotation: i * 40,
        sizeOverLifetime: bloom,
        order: 1,
      }),
      i * 0.056,
    ),
  ),
  ...at([0, 0.356, 0], blast({ id: 'ember', phase: 'impact', size: 1.861, lifetime: 1.119, order: 2 })),
  plume({ id: 'head', phase: 'linger', size: 1.483, lifetime: 1.213, up: 0.818, rate: 7, count: 3, order: 2 }),
  part({
    id: 'dust',
    phase: 'impact',
    shape: circle(1.143),
    size: [0.064, 0.158],
    lifetime: [0.823, 1.857],
    velocity: [0, 0.734, 0],
    noise: drift(0.296),
    count: 47,
    color: bands([0, '#ffa743'], [0.292, '#eb512d'], [0.676, '#705065']),
    sizeOverLifetime: glint,
    render: paint('disc', 3),
  }),
];
export default defineEffect({
  id: 'smoke_cloud/pyroclastic',
  style: 'toon',
  taxonomy: {
    role: 'smoke_cloud',
    attach: ['point', 'area'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 73,
  duration: 2.625,
  phases: phases(['impact', 0.578], ['linger', 1.583], ['dissipation', 2.625]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
