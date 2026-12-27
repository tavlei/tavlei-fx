// A folded map, a dotted route and a pulsing destination pin.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('map', 2.2, '#327d33', '#9bfd97', 'scan', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/map_pin',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 2.88,
  phases: phases(['intro', 0.2], ['loop', 2.4], ['outro', 2.88]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
