// A splintered fissure spreads under the hit. Hot glass spins across the crack, cools and bounces off the stone.
import { cel, implode, ink } from '../../../spec/src/cels';
import { slag, blast, plume } from '../../../spec/src/forge';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, bounce, phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'crack',
    phase: 'impact',
    map: 'forge_rift',
    size: 2.67,
    ground: true,
    lifetime: 1.317,
    order: -1,
    color: ink('#ffffff'),
  }),
  blast({ id: 'core', phase: 'impact', lifetime: 0.443, size: 1.48 }),
  cel({
    id: 'splinters',
    phase: 'impact',
    map: 'forge_blade',
    frames: 1,
    count: 13,
    size: [0.224, 0.557],
    rotation: [-157, 161],
    lifetime: [0.667, 1.069],
    velocity: [0, 2.319, 0],
    gravity: 6.117,
    speed: [0.841, 1.59],
    shape: sphere(0.216),
    collision: bounce,
    sizeOverLifetime: implode,
    order: 2,
  }),
  slag({ id: 'flare', phase: 'impact', height: 0.476, speed: 1.149, count: 27, lifetime: 0.68, size: 0.142 }),
  plume({ id: 'smoke', phase: 'linger', size: 0.638, count: 2, up: 0.764, lifetime: 1.064 }),
];
export default defineEffect({
  id: 'impact_surface/obsidian_crack',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 73,
  duration: 1.479,
  phases: phases(['impact', 0.26], ['linger', 0.776], ['dissipation', 1.479]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
  rigView: 'elevated',
});
