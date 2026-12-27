// Seven tied balloons lift out of a ribbon of foil and drift apart. Loose confetti tumbles back down.
import { reward } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  bounce,
  drift,
  gradient,
  fade,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const party = ['#fa333f', '#f67022', '#ffcc19', '#4be998', '#37a3fe', '#d166fc', '#ff7aab'];
const confetti = gradient([0, '#efb37a', 0.128], [0.25, '#e36dcd', 1], [0.593, '#52bff8', 1], [1, '#b9678d', 0]);
const emitters: Emitter[] = [
  ...party.flatMap((color, i) => {
    const dx = (i - 3) * 0.173,
      vy = 0.807 + 0.287 * (i % 3);
    return at(
      [dx * 0.69, 0.176 - 0.121 * (i % 3), -0.087 * (i % 4)],
      part({
        id: 'balloon_' + i,
        phase: 'anticipation',
        size: 0.54 + (0.174 * (i % 3)) / 2,
        lifetime: 2.31 - 0.294 * (i % 3),
        rotation3d: [0, 11, -dx * 42],
        velocity: [dx * 1.074, vy, 0.039],
        noise: drift(0.147, 0.784),
        sizeOverLifetime: [
          [0, 0.068],
          [0.176, 0.89],
          [0.49, 1.02],
          [0.889, 1],
          [1, 0.92],
        ],
        color: gradient([0, color, 0.58], [0.17, color, 1], [0.878, color, 1], [1, color, 0]),
        render: reward('festival_balloon', 1, 1.694),
      }),
      0.026 * i,
    );
  }),
  ...ring(7, (a, i) =>
    at(
      radial(a, 0.446, 0.541),
      part({
        id: 'fall_' + i,
        phase: 'release',
        count: 8,
        shape: sphere(0.199),
        lifetime: [0.96, 1.81],
        velocity: [0.69 * Math.cos(a), 2.611, 0.294 * Math.sin(a)],
        speed: [0.24, 0.669],
        noise: drift(0.31),
        gravity: 3.764,
        collision: { ...bounce, bounce: 0.166 },
        size: [0.048, 0.122],
        textureSheet: chips,
        rotation: [0, 355],
        color: fade(party[i]!, party[(i + 2) % 7]!),
        render: paint(sprite('facet_chips'), 2, 1.42),
      }),
      0.03 * i,
    ),
  ),
  part({
    id: 'paper',
    phase: 'release',
    count: 26,
    shape: sphere(0.207),
    velocity: [0, 3.241, 0.139],
    speed: [0.19, 1.17],
    gravity: 6.263,
    collision: bounce,
    size: [0.036, 0.11],
    textureSheet: chips,
    rotation: [0, 360],
    color: confetti,
    lifetime: [0.67, 1.66],
    render: paint(sprite('facet_chips'), 0, 1.5),
  }),
];
export default defineEffect({
  id: 'celebration/balloons',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 80,
  duration: 2.686,
  phases: phases(['anticipation', 0.178], ['release', 0.947], ['dissipation', 2.686]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
