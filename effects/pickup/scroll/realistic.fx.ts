// The sealed charter floats on warm air. The seal spits glowing script and a few last pieces of ash when collected.
import { inks, nib, haze } from '../../../spec/src/channel';
import { floatItem, pickupLight, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  drift,
  gradient,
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
const ringlight = gradient([0, '#ddb580', 0.68], [0.52, '#ffeab5', 1], [1, '#ddb580', 0.68]);
const ink = fade('#ffeaa3', '#f4781e'),
  rune = fade('#fcbe5b', '#ac3820');
const emitters: Emitter[] = [
  ...floatItem('charter', 1.184, 2.4, { tilt: [8, -9, 22], bob: 0.133 }),
  ...pickupLight(2.4, 1.95, ringlight, true),
  ...haze('shade', [0, 0.112, -0.16], 1.864, 2.543, { phase: 'loop', tint: '#5a3142' }),
  ...ring(9, (angle, i) =>
    at(
      radial(angle, 0.618, -0.327),
      part({
        id: 'script_' + i,
        phase: 'loop',
        textureSheet: chips,
        size: 0.147 + (0.077 * (i % 3)) / 2,
        rotation: [-20, 27],
        velocity: [-0.059, 0.841, 0],
        noise: drift(0.26),
        color: rune,
        lifetime: 1.08,
        render: paint(sprite('scribe_type'), 3, 1.45),
      }),
      i * 0.229,
    ),
  ),
  part({
    id: 'aura',
    phase: 'loop',
    lifetime: 2.44,
    size: 1.97,
    color: swell('#ff7a14', '#ff4d07', 0.79),
    render: glow(0.717, -1),
  }),
  part({
    id: 'burn',
    phase: 'proc',
    anchor: 'source',
    lifetime: [0.397, 0.866],
    shape: sphere(0.267),
    rotation: [-23, 26],
    count: 27,
    speed: [0.541, 1.48],
    gravity: 1.84,
    size: [0.101, 0.219],
    textureSheet: chips,
    color: ink,
    render: glow(1.378, 4, sprite('scribe_type')),
  }),
  ...nib('seal', [0, 0, 0.268], 1.49, 0.348, ink, { phase: 'proc' }),
  ...foil('ash', 'proc', [0.043, 0.117, 0], 0.64, 0.143, 0.96, 21, ink, 0.039),
];
export default defineEffect({
  id: 'pickup/scroll',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 80,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.06]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      script: fade('#fff4c1', '#ce9651'),
      aura: swell('#ffc577', '#984476', 0.48),
      burn: fade('#ffffdd', '#e49d6d'),
      seal: fade('#f7d8a4', '#fd9d62'),
      ash: fade('#fffbe6', '#da9782'),
    }),
  }),
  emitters,
});
