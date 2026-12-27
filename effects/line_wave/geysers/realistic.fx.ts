// Five vents erupt in sequence, punching hot columns through the surface. Grains fall back against the flow and leave a dark rim at each opening.
import { inks } from '../../../spec/src/channel';
import { avenue } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  fade,
  swell,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...avenue(5, 2.212, 0.773, ([x, y, z], time, i) => {
    const tall = i % 2 === 0 ? 1.38 : 1.12;
    return [
      ...at(
        [x, y, z],
        part({
          id: 'crater_' + i,
          phase: 'release',
          lifetime: 1.35,
          size: 0.913,
          color: fade('#482833', '#432222'),
          render: flat(sprite('gate_silt'), -3),
        }),
        time,
      ),
      ...at(
        [x, y + 0.019, z],
        part({
          id: 'mouth_' + i,
          phase: 'release',
          lifetime: 0.928,
          size: 0.897,
          color: fade('#ffbd28', '#dc4113'),
          render: flat(sprite('contact_burst'), -1, 1.472),
        }),
        time,
      ),
      ...at(
        [x, y + 0.117, z],
        part({
          id: 'column_' + i,
          phase: 'release',
          count: 8,
          lifetime: [0.517, 0.759],
          shape: sphere(0.066),
          velocity: [0, tall * 1.894, 0],
          speed: [0.117, 0.411],
          gravity: 3.74,
          size: [0.326, 0.745],
          textureSheet: sheet,
          color: swell('#ffbd30', '#de3922'),
          render: paint(sprite('smoke_plume'), 1, 1.536),
        }),
        time + 0.074,
      ),
      ...at(
        [x, y + 0.091, z],
        part({
          id: 'jets_' + i,
          phase: 'release',
          count: 17,
          lifetime: [0.537, 0.896],
          shape: sphere(0.086),
          velocity: [0, tall * 2.348, 0],
          speed: [0.121, 0.714],
          gravity: 6.143,
          size: [0.048, 0.137],
          color: fade('#fff6a7', '#ff5c16'),
          render: { ...streak(0.129, 2, 1.616), blend: 'additive' },
        }),
        time + 0.047,
      ),
      ...at(
        [x, y + 0.692, z],
        part({
          id: 'blow_' + i,
          phase: 'release',
          count: 7,
          lifetime: [0.411, 0.882],
          shape: sphere(0.124),
          velocity: [0, 0.92, 0],
          speed: [0.192, 0.766],
          gravity: 4.41,
          size: [0.065, 0.154],
          color: fade('#ffad24', '#683921'),
          render: paint('soft_circle', 1),
        }),
        time + 0.367,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'line_wave/geysers',
  style: 'realistic',
  taxonomy: {
    role: 'line_wave',
    attach: ['caster', 'direction'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 86,
  duration: 2.407,
  phases: phases(['anticipation', 0.13], ['release', 1.347], ['hold', 1.756], ['dissipation', 2.407]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    water: inks(emitters, {
      crater: fade('#1a5763', '#2a4171'),
      mouth: fade('#b1faff', '#4480dc'),
      column: swell('#e5faff', '#41c1ff'),
      jets: fade('#e4ffff', '#53d1ff'),
      blow: fade('#b3efff', '#5484cf'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
