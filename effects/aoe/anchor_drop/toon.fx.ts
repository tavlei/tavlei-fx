// A heavy anchor drops through a spinning warning circle, drags its chain under and slams a curtain of seawater toward the edge.
import { cel, implode, glint } from '../../../spec/src/cels';
import { spray, surf, foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, flat, phases, part, at, radial, ring, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'mark',
    phase: 'telegraph',
    map: 'tide_lace',
    frames: 24,
    ground: true,
    size: 2.662,
    lifetime: 0.593,
    sizeOverLifetime: implode,
    order: -1,
  }),
  ...at(
    [0, 2.564, 0],
    cel({
      id: 'anchor',
      phase: 'telegraph',
      map: 'tide_anchor',
      frames: 1,
      rotation: -16,
      size: 1.371,
      lifetime: 0.488,
      velocity: [0, -2.44, 0],
      gravity: 10.29,
      order: 2,
    }),
  ),
  ...Array.from({ length: 5 }, (_, i) =>
    at(
      [0, 2.745, 0],
      part({
        id: 'link_' + i,
        phase: 'telegraph',
        lifetime: 0.563,
        size: 0.232,
        velocity: [0, -3.616, 0],
        gravity: 6.019,
        color: solid(i % 2 ? '#4388ca' : '#ffd17b'),
        render: paint('ring_hard', 1),
      }),
      0.117 + i * 0.046,
    ),
  ).flat(),
  surf({ id: 'wall', phase: 'impact', radius: 0.762, width: 0.598, height: 1.343, lifetime: 0.923 }),
  spray({
    id: 'water',
    phase: 'impact',
    height: 1.693,
    count: 56,
    radius: 0.75,
    speed: 0.803,
    lifetime: 1.142,
    size: 0.268,
  }),
  foamRing({ id: 'swell', phase: 'impact', size: 3.194, lifetime: 1.461 }),
  ...ring(6, (a, i) =>
    at(
      radial(a, 1.203, 0.257),
      cel({
        id: 'wash_' + i,
        phase: 'linger',
        map: 'tide_wash',
        size: 0.747,
        lifetime: 0.766,
        sizeOverLifetime: glint,
        velocity: radial(a, 0.393, 0.154),
      }),
      i * 0.073,
    ),
  ),
];
export default defineEffect({
  id: 'aoe/anchor_drop',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 72,
  duration: 2.147,
  phases: phases(['telegraph', 0.511], ['impact', 0.954], ['linger', 1.496], ['dissipation', 2.147]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
