// A closed granite fist with four stone knuckles breaking through its iron cuff.
import { fracture, plume } from '../../../spec/src/debris';
import { front } from '../../../spec/src/rupture';
import { bindPoint } from '../../../spec/src/channel';
import { burstCore } from '../../../spec/src/upheaval';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const ink = '#80503a',
  fire = '#ffce65',
  delay = 0.339,
  life = 1.23;
const emitters: Emitter[] = [
  ...burstCore('gauntlet', 'bolt', 'chipped', ink, fire, delay, life, -17, 0.966, 0.133),
  ...bindPoint('target', [
    front('sand', 3.258, 0.729, fade(fire, ink), 0.137, true),
    fracture('gravel', 23, 2.486, 1.627, [0.086, 0.173], fade('#ffe2b3', ink)),
    plume('blast', 'dust_kick', fade('#ffeca3', '#9e6049'), 2.371, 0.731, 0.059),
  ]),
];
export default defineEffect({
  id: 'aoe/stone_uppercut',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 100,
  duration: 1.999,
  phases: phases(['telegraph', 0.339], ['impact', 1.159], ['linger', 1.569], ['dissipation', 1.999]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
