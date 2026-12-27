// A faceted bud cracks under pressure and throws out staggered splinters. The first shards slide while a slower cloud of chips drops behind them.
import { fracture, stamp, skirt } from '../../../spec/src/debris';
import { front, shunt, tongues } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, taper, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'bud',
    phase: 'telegraph',
    lifetime: 0.42,
    size: 1.33,
    color: swell('#8ddfff', '#baf5ff'),
    sizeOverLifetime: [
      [0, 0.11],
      [0.76, 0.61],
      [1, 1],
    ],
    render: taper(0.381, 0.012, 0.76, sprite('rock_facets'), 0, 5),
  }),
  stamp('split', 'pit_star', 2.15, fade('#8fbbce', '#46719a'), 1.79),
  front('pulse', 3.48, 0.68, fade('#aaddf7', '#5596b6', 0.76)),
  ...shunt('slivers', 15, 2.76, 1.04, fade('#c4eeff', '#5196bc'), 'ice'),
  fracture('fragments', 27, 2.02, 1.57, [0.096, 0.274], fade('#d7f7ff', '#79a3be'), 'facet_chips', {
    time: 0.06,
    gravity: 6.91,
  }),
  ...tongues('rays', 9, 2.27, 0.1, 0.49, fade('#cceef9', '#5e9ebd'), 0.08),
  skirt('dust', swell('#b9dcea', '#7092b4', 0.81), 0.93, 0.94, 1.03),
];
export default defineEffect({
  id: 'nova/shard',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.47,
  phases: phases(['telegraph', 0.29], ['impact', 1.06], ['linger', 1.64], ['dissipation', 2.47]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice', {
    earth: {
      bud: swell('#dacaa1', '#988768'),
      pulse: fade('#d6b585', '#807367'),
      split: fade('#9d7e5d', '#624635'),
      dust: swell('#c69b7b', '#8a7761'),
      fragments: fade('#cdb384', '#73644e'),
    },
  }),
  emitters,
  rigView: 'elevated',
});
