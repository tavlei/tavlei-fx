// Nine short rays burst from a curved cut and reach the shoulder of its orange rim.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.723,
  ink = '#ff5f1d',
  edge = '#ffdd72';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-0.171, 0.209, 0], 0.1395, ink, edge),
    ...sweep('trace', 'sunburst', life, ink, edge, { turn: 8, size: 3.319 }),
    ...nick('snap_0', [0.213, 0.873, 0.108], 0.1916, 72, ink, edge),
    ...nick('snap_1', [0.031, 0.159, 0.108], 0.2769, 156, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/sun_spikes',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.3621,
  phases: phases(['anticipation', 0.1395], ['impact', 0.7251], ['dissipation', 1.3621]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
