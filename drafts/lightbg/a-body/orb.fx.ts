// Option A "body": the shipped additive layers stay as they are; an alpha-blended mid-value body is drawn under each
// primary additive layer (two-pass: alpha body + additive glow). Bodies are listed before their glow so they draw first.
// Sizes and alphas are guesses by Claude, picked by eye on the draft renders.
import { bands, byId, draft, FIRE as p, orb } from '../common';

const charge = byId(orb, 'charge_glow');
const core = byId(orb, 'core');
const trail = byId(orb, 'trail');
const flash = byId(orb, 'impact_flash');

export default draft(orb, [
  {
    ...charge, id: 'charge_body', maxParticles: 2, size: 0.36, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bands([[p[2], 0.95], [p[1], 0.95], [p[1], 0.8]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  charge,
  {
    // one body for the whole flight; the additive core particles sit on it
    ...core, id: 'core_body', maxParticles: 2, lifetime: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }], size: 0.34,
    sizeOverLifetime: [[0, 0.6], [0.06, 1.2], [0.15, 1], [1, 1]],
    colorOverLifetime: bands([[p[2], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  core,
  {
    ...trail, id: 'trail_body', size: [0.13, 0.18],
    colorOverLifetime: bands([[p[2], 1], [p[1], 0.9], [p[0], 0.7]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  trail,
  {
    ...flash, id: 'impact_flash_body', size: [1.4, 1.6],
    colorOverLifetime: bands([[p[1], 0.9], [p[0], 0.6]]),
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  flash,
  byId(orb, 'impact_sparks'),
  byId(orb, 'linger_smoke'),
]);
