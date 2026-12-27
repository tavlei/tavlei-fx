// A pointed star floods outwards from its centre.
import { decal } from '../../../spec/src/wayfinding';
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sheet, gradient, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('radiant_star', 3.513, 1.725, '#7b3a16', '#ef9333', '#fff3b3', 22, 'flare'),
  decal(
    'cinder_print',
    'impact',
    'danger_radiant_star',
    3.513,
    0.782,
    gradient([0, '#381c33', 0.974], [0.871, '#652344', 0.943], [1, '#3b1626', 0]),
    -4,
    { sheet: { cols: 6, rows: 4, mode: 'fps', fps: 0.001, startFrame: 23 }, gain: 0.681 },
  ),
];
export default defineEffect({
  id: 'telegraph/radiant_star',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.665,
  phases: phases(['telegraph', 1.725], ['impact', 2.106], ['dissipation', 2.665]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
