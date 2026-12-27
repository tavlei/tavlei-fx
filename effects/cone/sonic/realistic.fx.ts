// Double pressure rings expand from the nozzle. A moving air column refracts the background, with a low note every fourth ring.
import { inks } from '../../../spec/src/channel';
import { figure } from '../../../spec/src/summoning';
import { pulseTone } from '../../../spec/src/conditions';
import { jet } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, glow, streak, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...Array.from({ length: 8 }, (_, i) => [
    part({
      id: 'band_' + i,
      phase: 'loop',
      aim: true,
      anchor: 'source',
      lifetime: 0.986,
      size: i % 4 === 0 ? 1.577 : 1.261,
      velocity: [1.537, 0, 0],
      time: i * 0.288,
      rotation3d: [0, -16, 0],
      color: swell('#def8ff', '#64bbfb'),
      sizeOverLifetime: [
        [0, 0.113],
        [0.537, 0.693],
        [1, 1],
      ],
      render: figure('sonic_hoop', 2, 1.307),
    }),
  ]).flat(),
  jet(
    'hush',
    21,
    [1.173, 0, 0],
    0.998,
    [0.582, 1.055],
    9,
    swell('#335376', '#214a88', 0.745),
    paint(sprite('scribe_halo'), -2),
    {
      scale: [
        [0, 0.141],
        [1, 1.348],
      ],
    },
  ),
  jet(
    'hiss',
    12,
    [1.132, 0, 0],
    1.176,
    [0.324, 0.671],
    4,
    swell('#78e1ff', '#4b92d7', 0.563),
    { ...paint(sprite('current_pulse'), 0, 1.254), material: 'shimmer' },
    {
      scale: [
        [0, 0.113],
        [1, 1.299],
      ],
    },
  ),
  jet('whistle', 27, [1.769, 0, 0], 0.769, [0.041, 0.079], 12, fade('#e4fffa', '#5997fa'), {
    ...streak(0.114, 3, 1.422),
    blend: 'additive',
  }),
  part({
    id: 'source',
    phase: 'loop',
    lifetime: 2.304,
    size: 0.659,
    color: pulseTone('#41b7df', '#cffdff'),
    render: glow(1.612),
  }),
];
export default defineEffect({
  id: 'cone/sonic',
  style: 'realistic',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 86,
  duration: 2.304,
  phases: phases(['loop', 2.304]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind', {
    neutral: inks(emitters, {
      band: swell('#ffebbc', '#ffbd91'),
      hush: swell('#5a423c', '#643554', 0.933),
      hiss: swell('#e7ca9b', '#d6abc3', 0.676),
      whistle: fade('#fffbdc', '#fa896b'),
      source: pulseTone('#db8a72', '#fff4db'),
    }),
  }),
  emitters,
  materials: {
    shimmer: { nodes: [{ node: 'distortion', strength: 0.136, scale: 0.836, scroll: [0.441, 0.017] }] },
  },
});
