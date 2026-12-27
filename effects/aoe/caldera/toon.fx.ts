// A molten basin boils open. The lip heaves upward before pressure launches a central fire jet and a hail of cooling slag.
import { cel, bloom } from '../../../spec/src/cels';
import { slag, plume, forgeWall, jet } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'bowl',
    phase: 'telegraph',
    map: 'forge_caldera',
    ground: true,
    frames: 24,
    size: 3.072,
    lifetime: 2.289,
    cycles: 2,
    order: -2,
    sizeOverLifetime: bloom,
  }),
  forgeWall({ id: 'slope', phase: 'impact', radius: 1.292, top: 0.621, height: 0.719, lifetime: 1.21 }),
  ...at([0, 1.068, 0], jet({ id: 'core', phase: 'impact', size: 2.514, lifetime: 1.156, cycles: 2 })),
  slag({
    id: 'lava',
    phase: 'impact',
    height: 1.846,
    radius: 0.333,
    count: 57,
    speed: 1.196,
    lifetime: 1.44,
    size: 0.221,
  }),
  ...ring(6, (a, i) =>
    at(
      radial(a, 0.929, 0.234),
      plume({ id: 'fumarole_' + i, phase: 'hold', size: 1.197, lifetime: 1.068, count: 3, up: 0.894, order: 3 }),
      i * 0.046,
    ),
  ),
];
export default defineEffect({
  id: 'aoe/caldera',
  style: 'toon',
  taxonomy: {
    role: 'aoe',
    attach: ['area', 'point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 73,
  duration: 2.439,
  phases: phases(['telegraph', 0.72], ['impact', 1.116], ['hold', 1.671], ['dissipation', 2.439]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
