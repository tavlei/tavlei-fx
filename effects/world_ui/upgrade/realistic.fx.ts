// A pair of gears rolling into alignment over the upgrade wedge.
import { signpost } from '../../../spec/src/signposts';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...signpost('forge_upgrade', 3.2, '#304cbe', '#61f4fa', 'orbit', 2.273, 0.293)];
export default defineEffect({
  id: 'world_ui/upgrade',
  style: 'realistic',
  taxonomy: {
    role: 'world_ui',
    attach: ['unit', 'point', 'area'],
    lifecycle: 'loop',
    intensity: 'idle',
    perf: 'pc',
  },
  seed: 102,
  duration: 3.88,
  phases: phases(['intro', 0.2], ['loop', 3.4], ['outro', 3.88]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
