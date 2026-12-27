// A sixfold crystal grows from its core, sheds the tips of each branch and shatters into a ring of icy splinters.
import { cel, implode, glint, out, white, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, drift, paint, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.89, 0],
    cel({
      id: 'snowflake',
      phase: 'anticipation',
      anchor: 'target',
      map: 'rime_dendrite',
      size: 2.74,
      lifetime: 0.799,
      order: 1,
    }),
  ),
  ...at(
    [0, 0.89, 0],
    part({
      id: 'shatter',
      phase: 'impact',
      size: 1.69,
      lifetime: 0.199,
      sizeOverLifetime: glint,
      color: white,
      render: paint('flash', 4),
    }),
  ),
  ...ring(
    6,
    (a, i) =>
      at(
        [0, 0.89, 0],
        cel({
          id: 'tip_' + i,
          phase: 'impact',
          map: 'rime_spire',
          frames: 1,
          size: 0.765,
          lifetime: 0.67,
          velocity: [stable(Math.cos(a) * 2.56), stable(Math.sin(a) * 2.56 + 0.36), 0],
          rotation: stable((a * 180) / Math.PI - 90),
          gravity: 0.93,
          sizeOverLifetime: implode,
          order: 2,
        }),
      ),
    0.017,
  ),
  ...at(
    [0, 0.89, 0],
    cel({
      id: 'flurry',
      phase: 'impact',
      map: 'rime_chip',
      frames: 1,
      count: 39,
      shape: sphere(0.32),
      speed: [0.77, 1.69],
      size: [0.1, 0.292],
      rotation: [-170, 174],
      lifetime: [0.42, 1.04],
      velocity: [0, 0.43, 0],
      gravity: 1.33,
      noise: drift(0.43),
      sizeOverLifetime: implode,
      order: 3,
    }),
  ),
  ...at(
    [0, 0.89, 0],
    part({
      id: 'wave',
      phase: 'impact',
      size: 2.38,
      lifetime: 0.53,
      color: ink('#487ed5'),
      sizeOverLifetime: out,
      render: paint('ring_hard', -1),
    }),
  ),
];
export default defineEffect({
  id: 'nova/snowflake',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 70,
  duration: 1.81,
  phases: phases(['anticipation', 0.66], ['impact', 0.979], ['dissipation', 1.81]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
