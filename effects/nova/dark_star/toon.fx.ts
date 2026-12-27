// A star eats its own rays, falls silent for a beat, then fires a fan of glassy black spears along the same axes.
import { cel, bands, pop, implode, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, streak, phases, part, at, stable, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...ring(10, (a, i) =>
    at(
      [stable(Math.cos(a) * 1.471), stable(Math.sin(a) * 1.512 + 0.787), 0],
      part({
        id: 'draw_' + i,
        phase: 'anticipation',
        anchor: 'target',
        velocity: [stable(-Math.cos(a) * 2.348), stable(-Math.sin(a) * 2.418), 0],
        size: 0.131,
        lifetime: 0.631,
        sizeOverLifetime: implode,
        color: bands([0, '#a684fa'], [0.382, '#743bce']),
        render: streak(0.157, 2, 1, 'streak'),
      }),
    ),
  ),
  ...at(
    [0, 0.787, 0],
    part({
      id: 'star',
      phase: 'anticipation',
      anchor: 'target',
      size: 1.353,
      lifetime: 0.747,
      sizeOverLifetime: implode,
      color: solid('#ff53b3'),
      render: paint('star', 1),
    }),
  ),
  ...at(
    [0, 0.787, 0],
    part({
      id: 'heart',
      phase: 'anticipation',
      anchor: 'target',
      size: 0.763,
      lifetime: 0.747,
      sizeOverLifetime: implode,
      color: solid('#120b25'),
      render: paint('disc', 2),
    }),
  ),
  ...ring(10, (a, i) =>
    at(
      [0, 0.787, 0],
      cel({
        id: 'ray_' + i,
        phase: 'impact',
        map: 'dusk_thorn',
        frames: 1,
        size: 0.883,
        rotation: i * 36 - 90,
        velocity: [stable(Math.cos(a) * 2.213), stable(Math.sin(a) * 2.151), 0],
        lifetime: 0.796,
        order: 2,
        sizeOverLifetime: pop,
      }),
    ),
  ),
  ...at(
    [0, 0.787, 0],
    part({
      id: 'shell',
      phase: 'impact',
      size: 2.755,
      lifetime: 0.784,
      color: ink('#7241e4'),
      sizeOverLifetime: out,
      render: paint('ring_hard', -1),
    }),
  ),
  ...at(
    [0, 0.787, 0],
    cel({ id: 'smoke', phase: 'impact', map: 'dusk_mist', size: 1.389, lifetime: 0.949, sizeOverLifetime: glint }),
  ),
];
export default defineEffect({
  id: 'nova/dark_star',
  style: 'toon',
  taxonomy: {
    role: 'nova',
    attach: ['caster', 'point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 74,
  duration: 1.816,
  phases: phases(['anticipation', 0.756], ['impact', 1.063], ['dissipation', 1.816]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
