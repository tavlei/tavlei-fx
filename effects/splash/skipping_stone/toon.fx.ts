// A flat stone hops four times across the pond. Each bounce leaves a progressively smaller crown and a spreading wake.
import { spray, surf, foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1.22, -0.314, 0.469, 1.117].flatMap((x, i) => {
    const time = i * 0.349;
    const p: Vec3 = [x, 0, 0.119 * Math.sin(i)];
    const h = 0.591 - i * 0.139;
    return [
      ...at(
        p,
        part({
          id: 'stone_' + i,
          phase: 'impact',
          size: 0.167,
          lifetime: 0.348,
          velocity: [i === 3 ? 0.303 : [2.59, 2.236, 1.852][i]!, (4 * h) / 0.35, 0],
          gravity: (8 * h) / 0.1225,
          color: solid('#a87a56'),
          render: paint('disc', 4),
        }),
        time,
      ),
      ...at(p, foamRing({ id: 'rings_' + i, phase: 'impact', size: 1.625 - 0.183 * i, lifetime: 1.108 }), time),
      ...at(
        p,
        spray({
          id: 'leap_' + i,
          phase: 'impact',
          height: h,
          count: 13,
          size: 0.139,
          lifetime: 0.57,
          speed: 0.719,
        }),
        time,
      ),
      ...at(
        p,
        surf({ id: 'dent_' + i, phase: 'impact', radius: 0.139, height: 0.226 - i * 0.035, lifetime: 0.319 }),
        time,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'splash/skipping_stone',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 72,
  duration: 2.28,
  phases: phases(['impact', 1.14], ['linger', 1.57], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
