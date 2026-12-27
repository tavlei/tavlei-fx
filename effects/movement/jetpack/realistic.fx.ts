// Twin exhaust bells flare out of step. The hot cores taper into smoke as the tanks shut down.
import { prop } from '../../../spec/src/skyfall';
import { nib } from '../../../spec/src/channel';
import { cycling, dustRoll } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  gradient,
  fade,
  swell,
  solid,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const gold = fade('#ffe9ac', '#f65b0a'),
  torch = gradient([0, '#fe9c36', 0.889], [0.51, '#ffaf31', 1], [1, '#fe9c36', 0.889]);
const emitters: Emitter[] = [
  part({
    id: 'startpack',
    phase: 'intro',
    anchor: 'source',
    lifetime: 0.249,
    size: 1.079,
    rotation3d: [8, 0, 0],
    color: solid('#f2e1d1'),
    render: prop('backpack', 2, 1.171),
  }),
  part({
    id: 'pack',
    phase: 'loop',
    lifetime: 2.013,
    size: 1.079,
    rotation3d: [8, 0, 0],
    color: solid('#f2e1d1'),
    render: prop('backpack', 2, 1.171),
  }),
  ...[-1, 1].flatMap((s, i) => {
    const x = s * 0.368;
    return [
      ...nib('start_' + i, [x, -0.589, 0.006], 0.839, 0.356, gold, { phase: 'intro' }),
      ...at(
        [x, -0.959, -0.022],
        part({
          id: 'torch_' + i,
          phase: 'loop',
          lifetime: 2.012,
          size: 1.162,
          rotation: 0,
          textureSheet: cycling(24, 8 * i),
          color: torch,
          render: paint(sprite('pace_jet'), 1, 1.87),
        }),
      ),
      ...at(
        [x, -0.82, 0.021],
        part({
          id: 'flame_' + i,
          phase: 'loop',
          lifetime: 2.012,
          size: 0.913,
          textureSheet: cycling(32, 3 * i),
          color: solid('#fff8c4', 0.734),
          render: glow(1.574, 3, sprite('pace_jet')),
        }),
      ),
      ...at(
        [x, -0.589, -0.036],
        part({
          id: 'fire_' + i,
          phase: 'loop',
          lifetime: 2.018,
          size: 0.876,
          color: solid('#ff6011', 0.794),
          render: glow(1.312, 0),
        }),
      ),
      ...Array.from({ length: 6 }, (_, j) =>
        at(
          [x, -0.686, 0],
          part({
            id: 'embers_' + i + '_' + j,
            phase: 'loop',
            count: 9,
            shape: sphere(0.083),
            speed: [0.25, 0.626],
            velocity: [s * 0.146, -1.536, 0],
            size: [0.018, 0.046],
            lifetime: [0.214, 0.482],
            color: gold,
            render: streak(0.083, 2, 1.357),
          }),
          j * 0.329,
        ),
      ).flat(),
      ...Array.from({ length: 3 }, (_, j) =>
        dustRoll('steam_' + i + '_' + j, [x, -1.103, 0.011], [s * 0.336, -0.252, 0.091], 0.91, 0.888, {
          phase: 'loop',
          kind: 'smoke_wisp',
          time: j * 0.658,
          dye: swell('#c79269', '#786c69', 0.766),
        }),
      ).flat(),
      ...dustRoll('smoke_' + i, [x, -0.779, 0.031], [s * 0.192, -0.083, 0], 1.118, 0.642, {
        phase: 'outro',
        kind: 'smoke_plume',
        dye: swell('#d6cfc2', '#987c71', 0.747),
      }),
    ];
  }),
];
export default defineEffect({
  id: 'movement/jetpack',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 2.987,
  phases: phases(['intro', 0.237], ['loop', 2.237], ['outro', 2.987]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
