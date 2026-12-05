// Option C "alpha plates": no additive layer except the 1-frame impact flash. Every layer is an alpha-blended hard mask
// whose hard-stop ramp steps down to the darker fire bands over its life, so the value is set by the colour itself
// and not by the background. No extra emitters, no extra textures. Values are guesses by Claude.
import { bands, byId, draft, FIRE as p, orb } from '../common';

const charge = byId(orb, 'charge_glow');
const core = byId(orb, 'core');
const trail = byId(orb, 'trail');
const sparks = byId(orb, 'impact_sparks');
const smoke = byId(orb, 'linger_smoke');

export default draft(orb, [
  {
    ...charge, maxParticles: 2, size: 0.38, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bands([[p[3], 1], [p[2], 1], [p[1], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    ...trail, size: [0.14, 0.2],
    colorOverLifetime: bands([[p[2], 1], [p[1], 1], [p[0], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    ...core, maxParticles: 2, lifetime: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }], size: 0.4,
    sizeOverLifetime: [[0, 0.6], [0.06, 1.2], [0.15, 1], [1, 1]],
    colorOverLifetime: bands([[p[2], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // inner band of the core: a smaller lighter disc on top (two flat bands, toon)
    ...core, id: 'core_inner', maxParticles: 2, lifetime: 0.8, rate: 0, bursts: [{ time: 0, count: 1 }], size: 0.24,
    sizeOverLifetime: [[0, 0.6], [0.06, 1.2], [0.15, 1], [1, 1]],
    colorOverLifetime: bands([[p[3], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  byId(orb, 'impact_flash'),
  {
    ...sparks,
    colorOverLifetime: bands([[p[3], 1], [p[2], 1], [p[1], 1]]),
    render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    ...smoke,
    colorOverLifetime: bands([[p[1], 1], [p[0], 1], [p[0], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
]);
