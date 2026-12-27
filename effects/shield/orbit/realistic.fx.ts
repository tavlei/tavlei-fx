// Faceted ice wards cross at the front and back of a cool globe. The flecks between them reveal the circular motion.
import { inks } from '../../../spec/src/channel';
import { wardTrack, mantle } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, paint, glow, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'frostglass',
    phase: 'loop',
    lifetime: 2.4,
    size: 1.566,
    color: solid('#203760', 0.428),
    render: paint('soft_circle', -3),
  }),
  part({
    id: 'interior',
    phase: 'loop',
    lifetime: 2.4,
    size: 1.783,
    color: solid('#214776', 0.563),
    render: paint(sprite('scribe_halo'), -2),
  }),
  ...wardTrack(4, 18, 2.4, 1.043, solid('#d4f5ff')),
  part({
    id: 'lens',
    phase: 'loop',
    lifetime: 2.4,
    size: 1.69,
    color: solid('#4ba6db', 0.464),
    render: paint(sprite('spring_sheen'), -1, 1.262),
  }),
  ...mantle(
    'glacier',
    16,
    0.84,
    0.196,
    0.956,
    [0, 0.214, 0],
    swell('#dbffff', '#5bcfff'),
    glow(1.419, 3, sprite('spring_glint')),
  ),
  ...mantle(
    'flakes',
    4,
    0.917,
    0.106,
    0.736,
    [0, -0.271, 0],
    swell('#dff7ff', '#5292ee'),
    paint(sprite('snow_flake'), 2),
  ),
];
export default defineEffect({
  id: 'shield/orbit',
  style: 'realistic',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice', {
    earth: inks(emitters, {
      interior: solid('#683a1d', 0.598),
      frostglass: solid('#68421a', 0.428),
      ward: solid('#db9c5a'),
      foam: swell('#faba7a', '#ae6535', 0.619),
      lens: solid('#cb8341', 0.499),
      glacier: swell('#ffeec3', '#ff9b3e'),
      flakes: swell('#fbe6bf', '#b87847'),
    }),
  }),
  emitters,
});
