// Faults open beneath a granite sentinel. Separate fists fly into place and a crystal heart lights behind the plates.
import { descent } from '../../../spec/src/skyfall';
import { thread, inks, nib, haze } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { stage, solidify, dais } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  fade,
  swell,
  paint,
  glow,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const shale = fade('#ecca92', '#89614e'),
  stone = solidify('#e3d9bf', 0.115, 0.799),
  ember = fade('#fff3ce', '#f1943a');
const emitters: Emitter[] = [
  ...dais(3.246, 2.791, shale, 'ground_fissure'),
  ...haze('dust', [0, 1.054, 0.032], 2.822, 2.619, { time: 0.113, tint: '#484849' }),
  ...ring(11, (a, i) => {
    const p = radial(a, 1.386, 0.108),
      end = radial(a + 1.64, 0.43, 0.69 + (i % 4) * 0.239);
    return [
      ...at(
        p,
        part({
          id: 'clast_' + i,
          phase: 'anticipation',
          lifetime: 0.629,
          velocity: descent(p, end, 0.629, 3.127),
          gravity: 3.127,
          size: [0.111, 0.247],
          count: 3,
          textureSheet: chips,
          shape: sphere(0.088),
          rotation: [0, 350],
          color: shale,
          render: paint(sprite('rock_chips'), 0, 1.228),
        }),
        i * 0.037,
      ),
      ...thread('streak_' + i, p, end, 0.051, 0.594, ember, {
        time: 0.034 * i,
        spread: 0.133,
        count: 5,
        rise: 0.341,
        stretch: 0.061,
      }),
    ];
  }),
  ...stage('sentinel', 'sentinel', [0, 0.081, 0], 0.622, 2.246, 1.259, {
    hue: stone,
    spin: [0, 0, 0],
    curve: [
      [0, 0.044],
      [0.194, 1.071],
      [0.26, 1],
      [1, 1],
    ],
  }),
  ...[-1, 1].flatMap((s, j) =>
    stage('fist_' + j, 'gauntlet', [0.824 * s, 0.824, 0.149], 0.795, 2.024, 1.147, {
      hue: stone,
      spin: [-12, s * -19, s * 14],
      curve: [
        [0, 0.014],
        [0.168, 1.14],
        [0.31, 1],
        [1, 1],
      ],
      velocity: [-s * 0.041, 0.211, 0],
      gravity: 0.213,
    }),
  ),
  ...nib('pulse', [0, 1.411, 0.477], 1.221, 0.684, ember, { phase: 'release' }),
  ...at(
    [0, 1.411, 0.466],
    part({
      id: 'fire',
      phase: 'release',
      size: 0.85,
      lifetime: 1.579,
      color: swell('#ff9026', '#bf4410', 0.774),
      render: glow(1.092, 3),
    }),
  ),
  ...[-1, 1].flatMap((s, i) =>
    dustRoll('plume_' + i, [s * 0.462, 0.191, 0.019], [s * 0.394, 0.34, 0.096], 1.616, 0.997, {
      phase: 'release',
      kind: 'smoke_billow',
    }),
  ),
];
export default defineEffect({
  id: 'summon/elemental_form',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 82,
  duration: 2.947,
  phases: phases(['anticipation', 0.984], ['release', 1.862], ['dissipation', 2.947]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    fire: inks(emitters, {
      support: fade('#ff9031', '#942d0b'),
      streak: fade('#fff8ac', '#fb4506'),
      clast: fade('#e6a44d', '#643020'),
      pulse: fade('#ffe989', '#ff2d0c'),
      fire: swell('#ff5712', '#c71c09'),
      sentinel: solidify('#ffc298', 0.115, 0.799),
      fist: solidify('#ffc298', 0.115, 0.799),
      plume: fade('#f8903d', '#5b3038', 0.713),
    }),
    water: inks(emitters, {
      support: fade('#9af2ff', '#377fcb'),
      streak: fade('#b6fbff', '#27c6ff'),
      clast: fade('#9adcea', '#437c98'),
      pulse: fade('#f4ffff', '#29baf3'),
      fire: swell('#57c8ff', '#266cb4'),
      sentinel: solidify('#b0e1ff', 0.115, 0.799),
      fist: solidify('#b0e1ff', 0.115, 0.799),
      plume: fade('#b1daff', '#628997', 0.719),
    }),
  }),
  emitters,
});
