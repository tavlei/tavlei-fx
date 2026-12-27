// A pin sparks at the centre before a single hot flash. Air scatters the dust radially and the residual smoke folds over itself.
import { filings, aperture } from '../../../spec/src/voltage';
import { plume } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, gradient, fade, swell, paint, glow, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'spark',
    phase: 'telegraph',
    size: 0.32,
    lifetime: 0.26,
    color: swell('#ffe07d', '#ffffff'),
    render: glow(1.33, 2, 'spark'),
  }),
  aperture('horizontal', 'impact', 0, 3.71, 0.337, fade('#fffcf2', '#cfbd9d')),
  part({
    id: 'body',
    phase: 'impact',
    size: 2.47,
    lifetime: 0.32,
    color: gradient([0, '#fff0cb', 0.82], [0.17, '#fffffe', 0.97], [0.42, '#f2dcbd', 0.88], [1, '#a18469', 0]),
    sizeOverLifetime: [
      [0, 0.32],
      [0.23, 1],
      [0.62, 0.63],
      [1, 0.19],
    ],
    render: paint(sprite('contact_burst'), 1, 1.33),
  }),
  front('wave', 4.06, 0.593, fade('#d6c8b7', '#827d77')),
  front('heel', 3.89, 1.13, swell('#aaa190', '#736c66', 0.76), 0.06, true),
  plume('cloud', 'smoke_billow', swell('#dedbd2', '#9c9a97'), 2.34, 2.32, 0.13, [0.06, 0.29, 0]),
  plume('wisp', 'smoke_wisp', swell('#d0c8ba', '#717277'), 2.47, 1.51, 0.09, [-0.3, 0.21, 0.18], 0.88),
  filings('pin', 'impact', 31, 1.72, [0.06, 1.97, 0], 0.73),
];
export default defineEffect({
  id: 'nova/flashbang',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.81,
  phases: phases(['telegraph', 0.21], ['impact', 0.75], ['linger', 1.65], ['dissipation', 2.81]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
  rigView: 'elevated',
  lights: [
    {
      id: 'lamp',
      anchor: 'target',
      phase: 'impact',
      color: '#fff1cf',
      range: 2.33,
      intensity: [
        [0, 3.48],
        [0.28, 1.02],
        [0.69, 0.11],
        [1, 0],
      ],
    },
  ],
});
