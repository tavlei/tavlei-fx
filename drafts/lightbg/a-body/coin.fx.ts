// Option A "body": the shipped layers stay; a mid-grey alpha backplate sits behind the coin (Riot's "dark background
// behind the effect", used sparingly) and a darker twin ring sits under the collect ring. Values are guesses by Claude.
import { bandsAt, byId, coin, draft, N } from '../common';

const glow = byId(coin, 'glow');
const ring = byId(coin, 'ring');

export default draft(coin, [
  {
    ...glow, id: 'backplate', maxParticles: 2, lifetime: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }], size: 0.5,
    colorOverLifetime: bandsAt([[0, N[1], 0.55]]),
    sizeOverLifetime: [[0, 1], [1, 1]],
  },
  glow,
  byId(coin, 'motes'),
  byId(coin, 'glints'),
  {
    ...ring, id: 'ring_body', size: 1.82,
    colorOverLifetime: bandsAt([[0, N[0], 0.9], [0.4, N[1], 0.7], [0.75, N[1], 0.4]]),
  },
  byId(coin, 'flash'),
  ring,
  byId(coin, 'stars'),
]);
