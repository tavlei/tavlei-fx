// Option C "value ramp": same emitters, textures and blends as the shipped coin (all alpha already); only the ramps
// change. Each star starts near white and steps down to the mid and dark neutral bands, so it reads on light scenes
// too; the halo is a mid grey. Values are guesses by Claude.
import { bandsAt, byId, coin, draft, N } from '../common';

const ramp = (id: string, g: ReturnType<typeof bandsAt>) => ({ ...byId(coin, id), colorOverLifetime: g });

export default draft(coin, [
  ramp('glow', bandsAt([[0, N[1], 0.14], [0.25, N[1], 0.2], [0.75, N[1], 0.14]])),
  ramp('motes', bandsAt([[0, N[3], 1], [0.4, N[2], 1], [0.7, N[1], 1]])),
  ramp('glints', bandsAt([[0, N[4], 1], [0.3, N[2], 1], [0.6, N[1], 1]])),
  ramp('flash', bandsAt([[0, N[4], 1], [0.5, N[2], 1]])),
  ramp('ring', bandsAt([[0, N[2], 1], [0.3, N[1], 0.9], [0.7, N[0], 0.6]])),
  ramp('stars', bandsAt([[0, N[4], 1], [0.25, N[2], 1], [0.55, N[1], 1], [0.85, N[1], 0]])),
]);
