// dash/leap, toon (fire, lightning, wind, neutral; basic): a jump along an arc from `from` to `to`. Anticipation: the
// crouch, a ring squashes onto the start point and dust kicks out low. Travel: the body flies the arc; a tapered banded
// tube trail (dark outline, mid band, light core) stays behind in world space and shows the arc, aimed crescents mark it
// like afterimages, and the element's flavour falls off it (fire embers, lightning star sparks, wind swirl crescents,
// neutral small rings). Impact: the landing, a hard ring snaps out, a star pops and dust puffs slide out along the
// ground. Dissipation: trail and dust step down and shrink, the trail's start first. Low saturation, simple silhouette
// (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light (neutral as it is in the taxonomy). */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  crouch_back: bandsAt([[0, p[0], 0], [0.2, p[0], 0.9], [0.75, p[1], 0.8]]),
  crouch: bandsAt([[0, p[2], 0], [0.2, p[2], 0.95], [0.75, p[3], 1]]),
  kick_dust: bandsAt([[0, p[1], 0.7], [0.4, p[1], 0.5], [0.75, p[0], 0.3]]),
  trail_back: bandsAt([[0, p[0], 1], [0.55, p[0], 0.8], [0.8, p[0], 0.4]]),
  trail: bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.7, p[1], 0.5]]),
  trail_core: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]]),
  ghosts_back: bandsAt([[0, p[0], 0.9], [0.5, p[0], 0.6], [0.8, p[0], 0.25]]),
  ghosts: bandsAt([[0, p[2], 0.9], [0.3, p[1], 0.8], [0.6, p[1], 0.5], [0.8, p[1], 0.2]]),
  fl_embers: only(el, ['fire'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
  fl_sparks: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
  fl_swirls: only(el, ['wind'], bandsAt([[0, p[3], 1], [0.45, p[2], 0.9], [0.8, p[1], 0.6]])),
  fl_rings: only(el, ['neutral'], bandsAt([[0, p[3], 1], [0.45, p[2], 0.9], [0.8, p[1], 0.6]])),
  land_ring_back: bandsAt([[0, p[0], 1], [0.35, p[0], 0.7], [0.65, p[0], 0.3]]),
  land_ring: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.45, p[1], 0.8], [0.7, p[1], 0.4]]),
  land_star_back: bandsAt([[0, p[0], 1], [0.7, p[1], 0.7]]),
  land_star: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]]),
  land_dust: bandsAt([[0, p[1], 0.8], [0.35, p[1], 0.6], [0.7, p[0], 0.35]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const ALPHA = (texture: 'disc' | 'ring_hard' | 'star' | 'puff' | 'crescent') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

// Draw order is emitter order inside one texture batch: back (dark) layers before their light layers.
const emitters: Emitter[] = [
  // Anticipation: the crouch. A ring squashes onto the start point, dust kicks out low and to the back.
  em({ id: 'crouch_back', phase: 'anticipation', lifetime: 0.17, size: 1.25, sizeOverLifetime: [[0, 1], [0.8, 0.35], [1, 0.3]], render: ALPHA('ring_hard') }),
  em({ id: 'crouch', phase: 'anticipation', lifetime: 0.17, size: 1.12, sizeOverLifetime: [[0, 1], [0.8, 0.35], [1, 0.3]], render: ALPHA('ring_hard') }),
  em({
    id: 'kick_dust', phase: 'anticipation', lifetime: [0.35, 0.45], size: [0.22, 0.3], maxParticles: 5, bursts: [{ time: 0.08, count: 4 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', speed: [0.4, 0.8], velocity: [-0.8, -0.5, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]], render: ALPHA('puff'),
  }),
  // Travel: the trail, three nested bands of discs left in world space along the arc; they shrink to a taper.
  em({
    id: 'trail_back', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 60,
    lifetime: 0.42, size: 0.34, space: 'world', sizeOverLifetime: [[0, 1], [0.6, 0.7], [1, 0.1]], render: ALPHA('disc'),
  }),
  em({
    id: 'trail', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 60,
    lifetime: 0.4, size: 0.26, space: 'world', sizeOverLifetime: [[0, 1], [0.6, 0.7], [1, 0.1]], render: ALPHA('disc'),
  }),
  em({
    id: 'trail_core', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 40,
    lifetime: 0.24, size: 0.13, space: 'world', sizeOverLifetime: [[0, 1], [1, 0.2]], render: ALPHA('disc'),
  }),
  // Afterimages: aimed crescents (open side back) dropped along the arc, popping big and fading in steps.
  em({
    id: 'ghosts_back', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 7, bursts: [{ time: 0.02, count: 1 }], maxParticles: 5,
    lifetime: 0.3, size: 0.48, rotation: [-90, -90], space: 'world', sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.35, 1], [1, 0.75]], render: ALPHA('crescent'),
  }),
  em({
    id: 'ghosts', phase: 'travel', anchor: 'projectile', aim: true, loop: true, rate: 7, bursts: [{ time: 0.02, count: 1 }], maxParticles: 5,
    lifetime: 0.3, size: 0.4, rotation: [-90, -90], space: 'world', sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.35, 1], [1, 0.75]], render: ALPHA('crescent'),
  }),
  // Flavour off the arc.
  em({
    id: 'fl_embers', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 14,
    lifetime: [0.4, 0.55], size: [0.05, 0.08], space: 'world', shape: { type: 'sphere', radius: 0.15 }, speed: [0.2, 0.5], gravity: 2.5,
    sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]], render: ALPHA('disc'),
  }),
  em({
    id: 'fl_sparks', phase: 'travel', anchor: 'projectile', loop: true, rate: 20, bursts: [], maxParticles: 12,
    lifetime: [0.15, 0.25], size: [0.12, 0.18], space: 'world', shape: { type: 'sphere', radius: 0.25 }, speed: [0.5, 1], rotation: [-30, 30],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.5, 1], [1, 0]], render: ALPHA('star'),
  }),
  em({
    id: 'fl_swirls', phase: 'travel', anchor: 'projectile', loop: true, rate: 14, bursts: [], maxParticles: 10,
    lifetime: [0.35, 0.45], size: [0.22, 0.3], space: 'world', shape: { type: 'sphere', radius: 0.3 }, rotation: [0, 360], speed: [0.2, 0.4],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [1, 0.6]], render: ALPHA('crescent'),
  }),
  em({
    id: 'fl_rings', phase: 'travel', anchor: 'projectile', loop: true, rate: 10, bursts: [], maxParticles: 8,
    lifetime: [0.3, 0.4], size: [0.16, 0.22], space: 'world', shape: { type: 'sphere', radius: 0.2 },
    sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 1.3]], render: ALPHA('ring_hard'),
  }),
  // Impact: the landing.
  em({ id: 'land_ring_back', phase: 'impact', anchor: 'target', lifetime: 0.32, size: 1.6, sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.1]], render: ALPHA('ring_hard') }),
  em({ id: 'land_ring', phase: 'impact', anchor: 'target', lifetime: 0.32, size: 1.5, sizeOverLifetime: [[0, 0.2], [0.3, 0.85], [1, 1.1]], render: ALPHA('ring_hard') }),
  em({ id: 'land_star_back', phase: 'impact', anchor: 'target', lifetime: 0.18, size: 0.85, sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.4]], render: ALPHA('star') }),
  em({ id: 'land_star', phase: 'impact', anchor: 'target', lifetime: 0.18, size: 0.65, sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.4]], render: ALPHA('star') }),
  em({
    id: 'land_dust', phase: 'impact', anchor: 'target', lifetime: [0.45, 0.55], size: [0.3, 0.38], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', speed: [0.2, 0.4], velocity: [0, -0.4, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.25]], render: ALPHA('puff'),
  }),
];

export default defineEffect({
  id: 'dash/leap',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.6 },
    { name: 'impact', start: 0.6, end: 0.68 },
    { name: 'dissipation', start: 0.68, end: 1.1 },
  ],
  motion: { kind: 'arc', height: 1.1 },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { hitstop: { seconds: 0.04 } },
});
