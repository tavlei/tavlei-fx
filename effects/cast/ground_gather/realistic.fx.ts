// A broken circle pulls up two rings of basalt chips. Embers drift inward until the stones drop.
import { prop, descent } from '../../../spec/src/skyfall';
import { thread, inks, nib } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  gradient,
  fade,
  swell,
  paint,
  glow,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const magma = swell('#ff993b', '#ff4104'),
  cinder = fade('#fff0ae', '#ff6904');
const emitters: Emitter[] = [
  part({
    id: 'floor',
    phase: 'anticipation',
    size: 3.03,
    lifetime: 1.96,
    color: magma,
    render: flat(sprite('ground_crack_a'), -2, 1.62),
  }),
  part({
    id: 'field',
    phase: 'anticipation',
    size: 3.26,
    lifetime: 1.49,
    color: fade('#f89636', '#d44013'),
    sizeOverLifetime: [
      [0, 0.32],
      [0.38, 1],
      [1, 0.81],
    ],
    render: flat(sprite('pressure_lip'), -1, 1.72),
  }),
  ...ring(9, (a, i) => {
    const h = 0.56 + 0.94 * Math.sin(i * 6.82) ** 2;
    const from = radial(a, 0.73 + (0.54 * (i % 5)) / 4, 0.037);
    const to = radial(a + 0.28, 0.59 + 0.28 * (i % 3), 0.046);
    const t = 0.033 * i,
      life = 1.715 - t;
    const g = (8 * h) / (life * life);
    return [
      ...at(
        from,
        part({
          id: 'shale_' + i,
          phase: 'anticipation',
          size: 0.088 + (i % 6) * 0.037,
          rotation3d: [i * 43, i * 28, i * 37],
          lifetime: life,
          gravity: g,
          velocity: descent(from, to, life, g),
          color: gradient([0, '#afa099', 0.3], [0.12, '#dbc1a0', 1], [0.87, '#ffcd9d', 1], [1, '#79423a', 0]),
          render: prop('basalt', 1, 1.19),
        }),
        t,
      ),
      ...thread('fuse_' + i, from, [0, 1.062, 0], 0.032, 0.598, cinder, {
        time: 0.16 + i * 0.066,
        spread: 0.153,
        count: 9,
        wander: 0.17,
        stretch: 0.072,
      }),
    ];
  }),
  part({
    id: 'ochre',
    phase: 'anticipation',
    count: 17,
    shape: sphere(0.36),
    velocity: [0, 0.372, 0],
    rotation: [0, 360],
    speed: [0.16, 0.75],
    lifetime: [0.83, 1.671],
    size: [0.54, 0.9],
    textureSheet: sheet,
    color: swell('#ddb795', '#a05d3e', 0.54),
    render: paint(sprite('smoke_wisp'), 0),
  }),
  ...nib('star', [0, 1.043, 0.082], 1.94, 0.619, cinder, { time: 0.84 }),
  ...at(
    [0, 1, 0],
    part({
      id: 'core',
      phase: 'anticipation',
      size: 1.81,
      lifetime: 1.326,
      color: magma,
      sizeOverLifetime: [
        [0, 0.16],
        [0.83, 1],
        [1, 0.07],
      ],
      render: glow(1.33, 2),
    }),
    0.16,
  ),
  part({
    id: 'return',
    phase: 'release',
    size: 2.74,
    lifetime: 0.749,
    time: 0.272,
    color: cinder,
    sizeOverLifetime: [
      [0, 0.51],
      [0.46, 0.91],
      [1, 1.19],
    ],
    render: flat(sprite('pressure_scour'), -1, 1.87),
  }),
];
export default defineEffect({
  id: 'cast/ground_gather',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.096,
  phases: phases(['anticipation', 1.28], ['release', 1.59], ['dissipation', 2.096]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    earth: inks(emitters, {
      floor: swell('#e8c77f', '#bc905b'),
      field: fade('#ffd381', '#a66a35'),
      fuse: fade('#fbeec6', '#ebbb6c'),
      ochre: swell('#dcc199', '#927353', 0.61),
      star: fade('#ffffdc', '#da963f'),
      core: swell('#f3b253', '#965a1f'),
      return: fade('#ffe8a1', '#ae7835'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
