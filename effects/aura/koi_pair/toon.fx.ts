// Two koi circle their keeper nose to tail, trailing a paired line of bubbles on a rippling surface.
import { cel, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  solid,
  paint,
  flat,
  phases,
  part,
  at,
  stable,
  radial,
  tau,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'eddy',
    phase: 'loop',
    map: 'tide_lace',
    frames: 24,
    size: 3.17,
    ground: true,
    lifetime: 3.16,
    order: -1,
  }),
  ...ring(12, (a, i) =>
    [0, Math.PI].flatMap((s, j) => {
      const angle = a + s;
      const start = radial(angle, 0.728, 0.134);
      const v = radial(angle + tau / 4 + 0.2618, 1.43, 0);
      return [
        ...at(
          start,
          cel({
            id: 'koi_' + i + '_' + j,
            phase: 'loop',
            ground: true,
            rotation: stable(90 + (angle * 180) / Math.PI + 15),
            map: 'tide_koi',
            frames: 24,
            velocity: v,
            size: 1.22,
            lifetime: 0.272,
            order: 2,
          }),
          i * 0.263,
        ),
        ...at(
          start,
          part({
            id: 'foam_' + i + '_' + j,
            phase: 'loop',
            count: 2,
            shape: sphere(0.087),
            size: [0.079, 0.158],
            lifetime: 0.81,
            velocity: radial(angle, 0.238, 0.207),
            sizeOverLifetime: glint,
            color: ink('#72e3e2'),
            render: paint('ring_hard', 1),
          }),
          i * 0.263,
        ),
      ];
    }),
  ),
  part({
    id: 'core',
    phase: 'loop',
    lifetime: 3.16,
    size: 1.786,
    color: solid('#146794', 0.535),
    render: flat('disc', -2),
  }),
];
export default defineEffect({
  id: 'aura/koi_pair',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 72,
  duration: 3.16,
  phases: phases(['loop', 3.16]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
