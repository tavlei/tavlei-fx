// Three sickly lobes of vapour turn around an unstable point of light. Slow grains spiral out, then a hard flash resets the field.
import { cycling } from '../../../spec/src/momentum';
import { mantle } from '../../../spec/src/remedies';
import { answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, glow, streak, phases, part, colors } from '../../../spec/src/layers';
const period = 2.523;
const emitters: Emitter[] = [
  part({
    id: 'core',
    phase: 'loop',
    space: 'local',
    lifetime: period,
    size: 1.842,
    color: solid('#192c10', 0.663),
    render: paint('soft_circle', -2),
  }),
  skin('abyss', period, 2.691, pulseTone('#263422', '#364725', 0.713, 0.934)),
  {
    ...skin('field', period, 2.274, pulseTone('#8cc821', '#beed47', 0.841, 1), 'condition_atom', 1),
    textureSheet: cycling(16 / period),
  },
  part({
    id: 'heart',
    phase: 'loop',
    space: 'local',
    lifetime: period,
    size: 0.824,
    color: pulseTone('#deff71', '#fffcc3', 0.773, 0.993),
    render: glow(1.517, 4),
  }),
  ...mantle('drift', 31, 1.186, 0.122, 0.827, [0.025, 0.216, 0], swell('#e5ff5f', '#7fb535'), glow(1.526, 3), {
    scatter: 0.176,
    curl: 0.173,
  }),
  ...mantle(
    'isotope',
    5,
    0.716,
    0.228,
    0.36,
    [0, 0.104, 0],
    swell('#fbffe9', '#c0fb47'),
    glow(1.511, 4, sprite('spring_glint')),
  ),
  part({
    id: 'fallout',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.718,
    size: 2.518,
    color: fade('#1d2a0e', '#0e201d', 0.991),
    sizeOverLifetime: [
      [0, 0.137],
      [0.431, 0.862],
      [1, 1.039],
    ],
    render: paint(sprite('scribe_halo'), -1),
  }),
  part({
    id: 'front',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.535,
    size: 2.211,
    sizeOverLifetime: [
      [0, 0.084],
      [0.435, 0.819],
      [1, 1.166],
    ],
    color: fade('#b9d543', '#718626'),
    render: paint(sprite('gate_silt'), 3, 1.216),
  }),
  ...answer('nova', [0, 0, 0.114], 1.156, 0.244, '#faffde', '#c1fa3e'),
  eject('neutrons', 0.096, 43, 0.472, 0.073, 2.063, [0, 0.074, 0.12], 0, fade('#faffdb', '#c1fd5d'), {
    ...streak(0.151, 4),
    blend: 'additive',
  }),
];
export default defineEffect({
  id: 'status/radiation',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.523,
  phases: phases(['loop', 2.523], ['proc', 0.728]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
