// A heavy forge hammer drops headfirst into a spinning sigil. Hot cracks race toward the edges as the impact sprays sparks.
import { cel, implode, ink } from '../../../spec/src/cels';
import { slag, blast } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'wheel',
    phase: 'telegraph',
    map: 'forge_scythe',
    frames: 24,
    size: 2.653,
    lifetime: 1.145,
    ground: true,
    sizeOverLifetime: implode,
    order: -2,
  }),
  ...at(
    [0, 2.901, 0],
    cel({
      id: 'hammer',
      phase: 'travel',
      anchor: 'target',
      map: 'forge_hammer',
      frames: 1,
      size: 1.469,
      lifetime: 0.456,
      rotation: 180,
      velocity: [0, -3.239, 0],
      gravity: 9.711,
      order: 3,
    }),
  ),
  ...at(
    [0, 0.573, 0],
    cel({
      id: 'land',
      phase: 'impact',
      map: 'forge_hammer',
      frames: 1,
      size: 1.469,
      lifetime: 0.657,
      rotation: 180,
      sizeOverLifetime: implode,
      order: 2,
    }),
  ),
  cel({
    id: 'rupture',
    phase: 'impact',
    map: 'forge_rift',
    size: 3.092,
    ground: true,
    lifetime: 1.124,
    color: ink('#ffffff'),
    order: -2,
  }),
  blast({ id: 'hit', phase: 'impact', size: 2.526, lifetime: 0.559, order: 4 }),
  slag({ id: 'anvil', phase: 'impact', speed: 1.537, count: 43, size: 0.16, height: 0.972, lifetime: 1.033 }),
];
export default defineEffect({
  id: 'sky_strike/forge_hammer',
  style: 'toon',
  taxonomy: {
    role: 'sky_strike',
    attach: ['point', 'area'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 73,
  duration: 2.259,
  phases: phases(['telegraph', 0.638], ['travel', 1.087], ['impact', 1.437], ['dissipation', 2.259]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
