// Hooked shoots grow out of a ring of damp soil. Each woody stem follows a different lean, shakes loose a few leaves and wilts back into the earth.
import { fracture, stamp, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  sprite,
  sheet,
  drift,
  fade,
  swell,
  paint,
  flat,
  taper,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const plants = ring(
  10,
  (a, i) => {
    const base = radial(a, 0.82 + 0.173 * (i % 3), 0.03),
      stem = 1.19 + 0.174 * (i % 4);
    return [
      ...at(
        base,
        part({
          id: 'briar_' + i,
          phase: 'impact',
          size: stem,
          lifetime: 2.21,
          rotation: i % 2 === 0 ? -18 : 22,
          velocity: radial(a + Math.PI, 0.094, stem * 0.45),
          gravity: stem * 0.403,
          color: swell(i % 3 === 0 ? '#c0dd64' : '#83c54f', '#596828'),
          sizeOverLifetime: [
            [0, 0.03],
            [0.17, 0.54],
            [0.39, 1],
            [0.71, 1.04],
            [0.87, 0.73],
            [1, 0.01],
          ],
          render: paint(sprite('pressure_thorn'), 1, 1.28),
        }),
        0.055 * (i % 6),
      ),
      ...at(
        base,
        part({
          id: 'root_' + i,
          phase: 'impact',
          size: 0.7,
          lifetime: 1.18,
          rotation3d: [i % 2 ? 14 : -9, i * 29, i % 3 === 0 ? 16 : -11],
          color: swell('#a2bc5a', '#705d31'),
          sizeOverLifetime: [
            [0, 0.18],
            [0.49, 1],
            [1, 0.88],
          ],
          render: taper(0.118, 0.019, 1.02, sprite('rock_facets'), 0, 6),
        }),
        0.037 * (i % 7),
      ),
    ];
  },
  0.04,
);
const emitters: Emitter[] = [
  part({
    id: 'sap',
    phase: 'telegraph',
    size: 2.47,
    lifetime: 0.68,
    color: swell('#66903a', '#cbe762'),
    render: flat(sprite('pressure_scour')),
  }),
  stamp('bed', 'pit_silt', 3.26, fade('#615439', '#403027'), 2.56),
  ...plants,
  part({
    id: 'leaf',
    phase: 'impact',
    count: 37,
    time: 0.239,
    shape: circle(0.827),
    velocity: [0.12, 1.83, 0.02],
    speed: [0.07, 0.48],
    noise: drift(0.37),
    gravity: 2.06,
    lifetime: [1.07, 1.85],
    size: [0.09, 0.26],
    textureSheet: { ...sheet, cycles: 2, startFrame: [0, 63] },
    rotation: [-172, 172],
    color: fade('#b9dc55', '#519b47'),
    render: paint(sprite('leaf_tumble_a'), 2, 1.26),
  }),
  fracture('loam', 19, 1.99, 1.37, [0.047, 0.154], fade('#a57549', '#5e4033')),
  skirt('turf', swell('#79623d', '#50452f', 0.67), 0.86, 1.08, 1.17),
];
export default defineEffect({
  id: 'aoe/bramble',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.97,
  phases: phases(['telegraph', 0.356], ['impact', 1.28], ['hold', 2.08], ['dissipation', 2.97]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    poison: {
      bed: fade('#715649', '#352943'),
      sap: swell('#dafa72', '#9948ba'),
      leaf: fade('#b5bc35', '#755072'),
      ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => ['briar_' + i, swell('#afce51', '#733883')])),
    },
  }),
  emitters,
  rigView: 'side',
});
