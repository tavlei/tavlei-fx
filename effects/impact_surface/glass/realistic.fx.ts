// The first puncture sends star cracks through a pane. Transparent facets separate from the centre and spin down past short glints.
import { aperture } from '../../../spec/src/voltage';
import { fracture, stamp } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { circle, bounce, gradient, fade, glow, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('crack', 'pit_star', 2.35, fade('#d6f2fd', '#648697'), 2.24),
  stamp('hole', 'pit_chipped', 0.66, fade('#40606d', '#272d37'), 2.11, 0.012, -2),
  aperture('flash', 'impact', 0, 1.77, 0.23, fade('#f3ffff', '#a8d9ed')),
  fracture('glass', 19, 2.74, 1.69, [0.101, 0.254], fade('#d6f9ff', '#90b5c7', 0.89), 'facet_chips', {
    life: [0.87, 1.26],
  }),
  fracture('bits', 32, 1.91, 2.26, [0.032, 0.112], fade('#bbdde5', '#809ca7'), 'facet_chips', { time: 0.064 }),
  part({
    id: 'pin',
    phase: 'impact',
    count: 10,
    lifetime: [0.33, 0.95],
    size: [0.077, 0.185],
    shape: circle(0.091),
    velocity: [0, 2.39, 0],
    speed: [0.2, 1.64],
    gravity: 7.9,
    collision: bounce,
    rotation: [-40, 50],
    color: gradient(
      [0, '#ecfbff', 0],
      [0.24, '#e8ffff', 1],
      [0.37, '#cee7ff', 0.08],
      [0.68, '#fffdfa', 1],
      [0.84, '#e4ecff', 0.29],
      [1, '#c1e6fc', 0],
    ),
    render: glow(1.8, 3, 'spark'),
  }),
];
export default defineEffect({
  id: 'impact_surface/glass',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
