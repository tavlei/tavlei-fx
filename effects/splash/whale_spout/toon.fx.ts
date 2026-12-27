// A broad tail breaks the surface, arches over and slaps two tall fans of spray down into the sea.
import { cel, bloom } from '../../../spec/src/cels';
import { spray, surf, foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  foamRing({ id: 'roll', phase: 'anticipation', size: 2.737, lifetime: 1.176 }),
  ...at(
    [0, 0.217, 0],
    cel({
      id: 'tail',
      phase: 'impact',
      map: 'tide_flukes',
      size: 2.113,
      lifetime: 1.064,
      velocity: [0, 3.278, 0],
      gravity: 6.31,
      order: 1,
    }),
  ),
  surf({ id: 'bulge', phase: 'impact', mode: 'cap', radius: 0.72, height: 0.72, lifetime: 0.821 }),
  ...[-1, 1].flatMap((s) =>
    at(
      [0.587 * s, 0.35, 0],
      cel({
        id: 'fan_' + (s + 1),
        phase: 'linger',
        size: 1.743,
        map: 'tide_wash',
        velocity: [s * 0.488, 0.124, 0],
        rotation: s * -21,
        lifetime: 0.914,
        sizeOverLifetime: bloom,
        order: 3,
      }),
    ),
  ),
  spray({
    id: 'slap',
    phase: 'linger',
    count: 61,
    height: 1.166,
    radius: 0.68,
    lifetime: 1.067,
    speed: 0.951,
    size: 0.213,
  }),
  foamRing({ id: 'wake', phase: 'linger', size: 3.104, lifetime: 1.177 }),
];
export default defineEffect({
  id: 'splash/whale_spout',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  seed: 72,
  duration: 2.29,
  phases: phases(['anticipation', 0.39], ['impact', 1.07], ['linger', 1.58], ['dissipation', 2.29]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
