// A purple slash brands the target with a tiny skull. The mark shatters into hooked slivers and a puff of dark smoke.
import { cel, pop, implode, glint, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, at, stroke, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...stroke('brand', 'impact', [-0.723, -0.167, 0], [0.684, 0.83, 0], 0.223, 0.214, ink('#ed4789'), {
    texture: 'disc',
    order: 1,
  }),
  ...at(
    [0, 0.321, 0],
    cel({
      id: 'mask',
      phase: 'impact',
      map: 'dusk_mask',
      frames: 24,
      size: 1.278,
      lifetime: 0.556,
      sizeOverLifetime: pop,
      order: 3,
    }),
  ),
  ...at(
    [0, 0.311, 0],
    cel({
      id: 'fog',
      phase: 'linger',
      map: 'dusk_mist',
      size: 1.477,
      lifetime: 0.724,
      sizeOverLifetime: glint,
      order: 1,
    }),
  ),
  ...ring(7, (a, i) =>
    at(
      [0, 0.349, 0],
      cel({
        id: 'shard_' + i,
        phase: 'dissipation',
        map: 'dusk_scythe',
        frames: 1,
        lifetime: 0.489,
        velocity: [stable(2.184 * Math.cos(a)), stable(1.766 * Math.sin(a) + 0.51), 0],
        size: 0.423,
        gravity: 3.22,
        rotation: i * 51,
        sizeOverLifetime: implode,
        order: 2,
      }),
    ),
  ),
];
export default defineEffect({
  id: 'impact/grim_mark',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 74,
  duration: 1.038,
  phases: phases(['impact', 0.193], ['linger', 0.441], ['dissipation', 1.038]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
