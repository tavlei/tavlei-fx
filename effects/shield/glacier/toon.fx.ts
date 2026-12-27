// A ring of tilted glacier teeth closes around the bearer. A hit shakes off a spray of tiny splinters.
import { cel, implode, glint, out, white, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  solid,
  paint,
  flat,
  taper,
  phases,
  part,
  at,
  stable,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'plate',
    phase: 'loop',
    map: 'rime_flake',
    ground: true,
    frames: 24,
    lifetime: 3.21,
    size: 2.49,
    order: -1,
  }),
  ...ring(10, (a, i) =>
    at(
      radial(a, 0.929, -0.105),
      part({
        id: 'bastion_' + i,
        phase: 'loop',
        size: i % 2 ? 0.99 : 1.36,
        lifetime: 3.21,
        rotation3d: [stable(14 * Math.sin(a)), i * 36, stable(-14 * Math.cos(a))],
        color: white,
        render: taper(0.243, 0.006, 1, { file: 'textures/toon/rime_facets.png' }, 1, 6),
      }),
    ),
  ),
  ...ring(10, (a, i) =>
    at(
      radial(a, 0.941, 0.841),
      part({
        id: 'glint_' + i,
        phase: 'loop',
        size: 0.34,
        lifetime: 0.673,
        sizeOverLifetime: glint,
        color: solid('#fffbea'),
        render: paint('star', 2),
      }),
      i * 0.287,
    ),
  ),
  part({
    id: 'parry',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.55,
    size: 2.57,
    sizeOverLifetime: out,
    color: ink('#75d8ff'),
    render: flat('ring_hard', 2),
  }),
  ...ring(15, (a, i) =>
    at(
      radial(a, 0.86, 0.53),
      cel({
        id: 'fracture_' + i,
        phase: 'proc',
        anchor: 'source',
        map: 'rime_chip',
        frames: 1,
        lifetime: 0.751,
        size: 0.21 + (i % 3) * 0.073,
        velocity: radial(a, 0.694, 1.15 + (i % 4) * 0.26),
        gravity: 6.33,
        rotation: i * 37,
        order: 3,
        sizeOverLifetime: implode,
      }),
    ),
  ),
];
export default defineEffect({
  id: 'shield/glacier',
  style: 'toon',
  taxonomy: {
    role: 'shield',
    attach: ['unit', 'caster', 'point'],
    lifecycle: 'compound',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 70,
  duration: 3.21,
  phases: phases(['loop', 3.21], ['proc', 0.89]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
