// Two shooting stars meet overhead, strike a golden meridian and release a rising constellation of tiny suns.
import { cel, bands, pop, glint, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, flat, phases, part, at, stroke, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s) =>
    at(
      [s * 1.37, 0.1, 0],
      part({
        id: 'wish_' + (s + 1),
        phase: 'anticipation',
        anchor: 'target',
        size: 0.43,
        lifetime: 0.476,
        velocity: [-s * 2.93, 3.47, 0],
        color: solid(s === 1 ? '#ffad44' : '#8dd5fa'),
        render: paint('star', 2),
      }),
    ),
  ),
  ...at(
    [0, 1.67, 0],
    cel({
      id: 'reward',
      phase: 'impact',
      map: 'astro_sundial',
      lifetime: 1.39,
      size: 1.53,
      sizeOverLifetime: pop,
      order: 2,
    }),
  ),
  ...stroke('pillar', 'impact', [0, 0, 0], [0, 2.57, 0], 0.154, 0.77, ink('#f57b32'), {
    texture: 'disc',
    order: 0,
  }),
  ...stroke('core', 'impact', [0, 0.16, 0], [0, 2.29, 0], 0.057, 0.55, ink('#ffefa4'), {
    texture: 'disc',
    order: 1,
  }),
  ...ring(11, (a, i) =>
    at(
      radial(a, 0.72, 0.1),
      part({
        id: 'satellite_' + i,
        phase: 'impact',
        size: 0.14 + (i % 3) * 0.04,
        lifetime: 1.12,
        velocity: radial(a, 0.33, 1.32 + (i % 3) * 0.31),
        sizeOverLifetime: glint,
        color: bands([0, '#ffa83b'], [0.52, '#fff9b9']),
        render: paint('star', 2),
      }),
      i * 0.021,
    ),
  ),
  part({
    id: 'steps',
    phase: 'impact',
    size: 2.47,
    lifetime: 0.83,
    sizeOverLifetime: out,
    color: bands([0, '#ffb32e'], [0.56, '#d2585b'], [0.9, '#703f99', 0.7]),
    render: flat('ring_hard', -1),
  }),
];
export default defineEffect({
  id: 'level_up/zenith',
  style: 'toon',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  seed: 68,
  duration: 2.11,
  phases: phases(['anticipation', 0.53], ['impact', 0.83], ['hold', 1.44], ['dissipation', 2.11]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
