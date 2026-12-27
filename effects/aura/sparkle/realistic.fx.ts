// Two banks of fine spray rise at different speeds. Isolated four-point glints open briefly where the streams overlap.
import { inks } from '../../../spec/src/channel';
import { mantle } from '../../../spec/src/remedies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, solid, paint, glow, phases, part, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'cloud',
    phase: 'loop',
    lifetime: 2.273,
    size: 1.588,
    color: solid('#304272', 0.588),
    render: paint(sprite('scribe_halo'), -4, 1.34),
  }),
  ...mantle(
    'mist',
    7,
    1.116,
    1.542,
    0.301,
    [0, 0.184, 0],
    swell('#2f6cac', '#1a385f', 0.611),
    paint(sprite('scribe_halo'), -3),
    { curl: 0.049 },
  ),
  ...mantle(
    'bead',
    32,
    0.854,
    0.143,
    0.844,
    [0, 0.241, 0],
    swell('#92eeff', '#4f93ee'),
    paint(sprite('spring_sheen'), 1, 1.546),
    { scatter: 0.284 },
  ),
  ...mantle('pin', 64, 0.451, 0.142, 0.953, [0, 0.053, 0], swell('#c6f8ff', '#45bdeb'), glow(1.867), {
    scatter: 0.204,
  }),
  ...mantle(
    'star',
    16,
    0.582,
    0.641,
    0.779,
    [0, 0.18, 0],
    swell('#f8ffff', '#8ceafc'),
    glow(2.168, 3, sprite('spring_glint')),
    { turn: 13 },
  ),
  ...mantle(
    'caustic',
    3,
    0.396,
    0.836,
    0.496,
    [0, 0.147, 0],
    swell('#eeffff', '#4075ee', 0.811),
    glow(1.361, 4, sprite('optic_lens')),
    { turn: 9 },
  ),
];
export default defineEffect({
  id: 'aura/sparkle',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 83,
  duration: 2.273,
  phases: phases(['loop', 2.273]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water', {
    neutral: inks(emitters, {
      mist: swell('#745486', '#413852', 0.486),
      bead: swell('#efdfef', '#ae8db3'),
      pin: swell('#fff9df', '#dccfaf'),
      star: swell('#fff9ee', '#f7cd9b'),
      caustic: swell('#fff8db', '#dabea5', 0.846),
    }),
  }),
  emitters,
});
