// A falling gyre makes three shrinking loops and hits the ground with a small twist of dust.
import { plume } from '../../../spec/src/debris';
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, at, colors } from '../../../spec/src/layers';
const life = 0.896,
  ink = '#44b99c',
  edge = '#dcffe8';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([1.15, 1.32, 0], 0.1729, ink, edge),
    ...sweep('trace', 'tornado', life, ink, edge, { turn: 0, size: 2.901, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0.284, -0.747, 0.108], 0.4659, 116, ink, edge),
    ...at(
      [0, -0.688, 0],
      plume('ground', 'dust_kick', swell('#c3ead0', '#6c7768'), 1.407, 0.714, 0, [0.171, 0.221, 0.062]),
      0.552,
    ),
  ]),
];
export default defineEffect({
  id: 'slash/coil_cutter',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.5357,
  phases: phases(['anticipation', 0.1729], ['impact', 0.8987], ['dissipation', 1.5357]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
