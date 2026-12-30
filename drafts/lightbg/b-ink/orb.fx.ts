// Option B "ink": toon plates with a dark ink band baked into the texture (make-ink.ts), alpha-blended, so the rim
// reads on light scenes and the fill reads on dark ones. A small additive hot spot stays inside the core for the dark
// scenes; sparks have no ink (toon guide). Same emitter count as the shipped orb plus the hot spot. Values are guesses.
import { bands, byId, draft, FIRE as p, INK_DISC, INK_PUFF, orb } from '../common';

const charge = byId(orb, 'charge_glow');
const core = byId(orb, 'core');
const trail = byId(orb, 'trail');
const sparks = byId(orb, 'impact_sparks');
const smoke = byId(orb, 'linger_smoke');

export default draft(orb, [
  {
    ...charge, maxParticles: 2, size: 0.38, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bands([[p[3], 1], [p[2], 1], [p[2], 1]]),
    render: { mode: 'billboard', texture: INK_DISC, blend: 'alpha', intensity: 1 },
  },
  {
    ...trail, size: [0.14, 0.2],
    colorOverLifetime: bands([[p[3], 1], [p[2], 1], [p[1], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    ...core, maxParticles: 2, lifetime: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }], size: 0.4,
    sizeOverLifetime: [[0, 0.6], [0.06, 1.2], [0.15, 1], [1, 1]],
    colorOverLifetime: bands([[p[3], 1]]),
    render: { mode: 'billboard', texture: INK_DISC, blend: 'alpha', intensity: 1 },
  },
  {
    ...core, id: 'core_hot', size: [0.18, 0.2],
    colorOverLifetime: bands([[p[4], 1], [p[3], 1], [p[3], 0.8]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  byId(orb, 'impact_flash'),
  {
    ...sparks,
    colorOverLifetime: bands([[p[4], 1], [p[3], 1], [p[2], 1]]),
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    ...smoke,
    colorOverLifetime: bands([[p[1], 1], [p[0], 1], [p[0], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: INK_PUFF, blend: 'alpha', intensity: 1 },
  },
]);
