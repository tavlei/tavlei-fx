// sky_strike/orbital_beam, toon (holy, tech): an orbital beam slams onto a marked spot (ultimate). Telegraph: a target
// reticle draws itself on the ground (an outer ring pops in, four bracket arcs lock inward, an inner ring shrinks onto
// the spot) while a hair-thin guide ray drops from the sky and dust is pulled in. Travel: a bright slug of light falls down
// the guide ray. Impact: a six-ray flash, the banded beam slams down full width and squeezes to its hold width, a hard
// shockwave ring races out along the ground, a squat flare spreads at the beam's foot, sparks spray out and pale lobed
// dust rolls out. Hold: the beam holds with rings pulsing off its foot and streaks rising up it, then pinches to a thread
// and is gone. Linger / dissipation: a glowing scar ring cools on the ground, embers rise, pale smoke drifts up and shrinks
// out last. Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
/** Neutral: stops of the taxonomy neutral ramp shifted one step darker below the core, so the beam keeps a dark edge on
 * light ground. */
const NEUTRAL: Palette = ['#26262b', '#4a4a52', '#6b6b73', '#a8a8b0', '#fafafc'];
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
const TECH: Palette = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Halfway from `a` to `b` in sRGB: dust and smoke stay duller than the beam. */
function mix(a: string, b: string): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round((h(a, i) + h(b, i)) / 2).toString(16).padStart(2, '0')).join('');
}
const ASH = '#b2aeb6';

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

/** A held full-alpha cell of `disc`: a flat solid fill for meshes (the cell lies wholly inside the disc). */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const solidMesh = (mesh: NonNullable<Emitter['render']['mesh']>) => ({
  mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
const flatRing = (inner: number, outer: number) => solidMesh({ procedural: 'ring', inner, outer, segments: 72 });
/** Height (m) of the sky portal the beam comes out of: high in the frame, inside its top edge. */
const PORTAL_Y = 2.5;
/** Beam: a cylinder hanging down from the portal (flipped cone) to the ground; spawned at the portal by a seed. */
const beam = (r: number) => ({
  ...solidMesh({ procedural: 'cone', radiusBottom: r, radiusTop: r * 0.9, height: PORTAL_Y, segments: 40 }), cull: 'back' as const,
});
/** Seeds: invisible particles thrown straight up that die at the portal height; their sub emitters spawn there. */
const SEED_LIFE = 0.1;
const SEED_V = PORTAL_Y / SEED_LIFE;
const seed = { space: 'world' as const, velocity: [0, SEED_V, 0] as [number, number, number], lifetime: SEED_LIFE, size: 0.01,
  sizeOverLifetime: [[0, 0], [1, 0]] as [number, number][],
  render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 } };
/** Reticle bracket: a crescent arc on the ground at radius R, turned to one of four quarters. */
const BRACKET = solidMesh({ procedural: 'crescent', radius: 1.22, width: 0.13, arc: 48, segments: 24 });

/** Beam scale over its life, about the portal: it shoots down to the ground in a few frames, holds, then pulls back up
 * into the portal, thinning as it goes. */
const BEAM_POP: [number, number][] = [[0, 0.05], [0.06, 1], [0.62, 1], [0.85, 0.5], [1, 0]];
/** Ground foot flare over its life: spreads wide on the hit (squash), holds, then shrinks. */
const FOOT_POP: [number, number][] = [[0, 1.6], [0.05, 1.25], [0.14, 0.95], [0.22, 1], [0.62, 0.92], [0.8, 0.45], [1, 0]];

/** Slug flight: thrown up hidden, falls from its apex (~2.4 m, just under the portal) and lands at the end of its life. */
const V0 = 23.1;
const G = 111;
const SLUG_LIFE = (2 * V0) / G;
const HIDE = 0.5;

const look = (p: Palette): Record<string, Gradient> => ({
  portal_seed: bandsAt([[0, p[3], 0]]),
  beam_seed: bandsAt([[0, p[3], 0]]),
  portal_back: bandsAt([[0, p[1], 1], [0.85, p[1], 0.6]]),
  portal: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.35, p[2], 1], [0.85, p[2], 0.6]]),
  portal_flash: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  pull: bandsAt([[0, p[3], 0], [0.15, p[3], 1], [0.7, p[2], 0.8]]),
  ret_outer_back: bandsAt([[0, p[1], 0], [0.04, p[1], 0.9], [0.8, p[1], 0.9], [0.9, p[1], 0.4]]),
  ret_outer: bandsAt([[0, p[3], 0], [0.04, p[3], 1], [0.15, p[2], 1], [0.85, p[2], 0.45]]),
  ret_inner: bandsAt([[0, p[2], 0], [0.08, p[2], 1], [0.75, p[3], 1], [0.88, p[4], 1]]),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`bracket_${i}`, bandsAt([[0, p[3], 0], [0.1, p[3], 1], [0.7, p[4], 1], [0.85, p[3], 0.6]])])),
  guide: bandsAt([[0, p[3], 0], [0.1, p[3], 0.5], [0.45, p[3], 0.8], [0.7, p[4], 1]]),
  slug: bandsAt([[0, p[3], 0], [HIDE, p[3], 1]]),
  slug_core: bandsAt([[0, p[4], 0], [HIDE, p[4], 1]]),
  scar: bandsAt([[0, p[3], 0.9], [0.25, p[2], 0.8], [0.5, p[2], 0.55], [0.75, p[1], 0.3]]),
  shock_back: bandsAt([[0, p[2], 1], [0.6, p[1], 0.6], [0.8, p[1], 0.25]]),
  shock: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.8], [0.8, p[2], 0.35]]),
  dust: bandsAt([[0, mix(p[3], ASH), 1], [0.45, mix(mix(p[2], ASH), ASH), 0.85], [0.8, ASH, 0.5]]),
  beam_outline: bandsAt([[0, p[1], 0.95], [0.75, p[1], 0.8]]),
  beam_outer: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.75, p[2], 0.9]]),
  beam_mid: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.75, p[3], 0.95]]),
  beam_core: bandsAt([[0, p[4], 1]]),
  foot: bandsAt([[0, p[2], 1], [0.55, p[2], 0.9], [0.8, p[1], 0.7]]),
  pulses: bandsAt([[0, p[3], 1], [0.35, p[2], 0.8], [0.7, p[1], 0.4]]),
  rising: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.6]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 0.8]]),
  embers: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.6]]),
  smoke: bandsAt([[0, mix(mix(p[2], ASH), ASH), 0.9], [0.5, ASH, 0.7], [0.8, ASH, 0.4]]),
  flash_back: bandsAt([[0, p[2], 1], [0.7, p[1], 1]]),
  flash: bandsAt([[0, p[4], 1], [0.7, p[3], 1]]),
});

// Draw order: ground marks and the scar, dust, beam (outline to core), foot flare, streaks and sparks, flash on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Telegraph: dust streaks pulled in along the ground.
  em({
    id: 'pull', phase: 'telegraph', lifetime: [0.3, 0.38], size: [0.07, 0.1], speed: [-6, -4.5], maxParticles: 30,
    bursts: [{ time: 0.1, count: 10 }, { time: 0.35, count: 10 }, { time: 0.55, count: 8 }],
    shape: { type: 'circle', radius: 1.8 }, space: 'local',
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Reticle: an outer ring (dark back band + bright band) pops in and holds until the beam lands, then fades.
  em({
    id: 'ret_outer_back', phase: 'telegraph', lifetime: 1.15, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1.3], [0.06, 0.96], [0.1, 1], [1, 1]],
    render: flatRing(1.5, 1.66),
  }),
  em({
    id: 'ret_outer', phase: 'telegraph', lifetime: 1.15, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1.3], [0.06, 0.96], [0.1, 1], [1, 1]],
    render: flatRing(1.53, 1.62),
  }),
  // Four bracket arcs swing in from wide and lock between the rings.
  ...[0, 1, 2, 3].map((i) =>
    em({
      id: `bracket_${i}`, phase: 'telegraph', lifetime: 0.95, size: 1, textureSheet: SOLID, rotation3d: [0, 45 + 90 * i, 0],
      bursts: [{ time: 0.12, count: 1 }],
      sizeOverLifetime: [[0, 1.6], [0.35, 0.92], [0.42, 1], [0.8, 1], [1, 0.85]],
      render: BRACKET,
    }),
  ),
  // The inner ring shrinks onto the spot: the lock-on.
  em({
    id: 'ret_inner', phase: 'telegraph', lifetime: 0.8, size: 1, textureSheet: SOLID, bursts: [{ time: 0.15, count: 1 }],
    sizeOverLifetime: [[0, 2.4], [0.7, 1], [0.78, 0.82], [0.86, 1], [1, 1]],
    render: flatRing(0.5, 0.6),
  }),
  // Sky portal: a seed flies up and opens a halo disc high in the frame (dark back band, bright ring, inner ring); the
  // hair-thin guide ray drops from it onto the spot, brightening before the slug falls.
  em({
    id: 'portal_seed', phase: 'telegraph', ...seed, bursts: [{ time: 0.12, count: 1 }],
    subEmitters: [
      { trigger: 'death', emitter: 'portal_back' },
      { trigger: 'death', emitter: 'portal' },
      { trigger: 'death', emitter: 'guide' },
    ],
  }),
  em({
    id: 'guide', sub: true, space: 'world', lifetime: 0.73, size: 1, textureSheet: SOLID, rotation3d: [180, 0, 0],
    sizeOverLifetime: [[0, 0], [0.12, 1], [1, 1]],
    render: { ...beam(0.035), cull: 'none' },
  }),
  // Travel: a slug of light falls down the guide ray (ballistic: rises hidden, falls, dies on the ground).
  em({
    id: 'slug', phase: 'telegraph', lifetime: SLUG_LIFE, size: 0.5, space: 'world', velocity: [0, V0, 0], gravity: G,
    bursts: [{ time: 0.95 - SLUG_LIFE, count: 1 }],
    sizeOverLifetime: [[0, 0], [HIDE - 0.01, 0], [HIDE, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.055, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'slug_core', phase: 'telegraph', lifetime: SLUG_LIFE, size: 0.24, space: 'world', velocity: [0, V0, 0], gravity: G,
    bursts: [{ time: 0.95 - SLUG_LIFE, count: 1 }],
    sizeOverLifetime: [[0, 0], [HIDE - 0.01, 0], [HIDE, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Residue: a scar ring on the ground, glowing at first, cooling to the dark band.
  em({
    id: 'scar', phase: 'impact', lifetime: 1.8, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.6], [0.06, 1.1], [0.15, 1], [1, 0.95]],
    render: flatRing(0.98, 1.16),
  }),
  // Impact: a hard shockwave ring (dark back band + bright band) races out along the ground.
  em({
    id: 'shock_back', phase: 'impact', lifetime: 0.5, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.4], [0.3, 1.45], [1, 1.8]],
    render: flatRing(0.9, 1.04),
  }),
  em({
    id: 'shock', phase: 'impact', lifetime: 0.5, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.4], [0.3, 1.45], [1, 1.8]],
    render: flatRing(0.9, 1.02),
  }),
  // Pale lobed dust rolls out along the ground.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.7, 0.9], size: [0.5, 0.7], speed: [1.5, 2.1], maxParticles: 16,
    bursts: [{ time: 0.03, count: 12 }], shape: { type: 'circle', radius: 0.9 }, space: 'world', velocity: [0, 0.5, 0],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // The beam: a seed reaches the portal as the slug lands; four nested hard bands (dark outline, outer, mid, white
  // core) shoot down from the portal to the ground, hold, then pull back up into it.
  em({
    id: 'beam_seed', phase: 'travel', ...seed, bursts: [{ time: 0.15 - SEED_LIFE, count: 1 }],
    subEmitters: ['beam_outline', 'beam_outer', 'beam_mid', 'beam_core', 'portal_flash'].map((emitter) => ({ trigger: 'death' as const, emitter })),
  }),
  em({
    id: 'beam_outline', sub: true, space: 'world', lifetime: 1.05, size: 1, textureSheet: SOLID, rotation3d: [180, 0, 0],
    sizeOverLifetime: BEAM_POP, render: beam(0.66),
  }),
  em({
    id: 'beam_outer', sub: true, space: 'world', lifetime: 1.05, size: 1, textureSheet: SOLID, rotation3d: [180, 0, 0],
    sizeOverLifetime: BEAM_POP, render: beam(0.6),
  }),
  em({
    id: 'beam_mid', sub: true, space: 'world', lifetime: 1.0, size: 1, textureSheet: SOLID, rotation3d: [180, 0, 0],
    sizeOverLifetime: BEAM_POP, render: beam(0.4),
  }),
  em({
    id: 'beam_core', sub: true, space: 'world', lifetime: 0.95, size: 1, textureSheet: SOLID, rotation3d: [180, 0, 0],
    sizeOverLifetime: BEAM_POP, render: beam(0.2),
  }),
  // Foot flare: a squat cone that spreads where the beam meets the ground (squash on the hit).
  em({
    id: 'foot', phase: 'impact', lifetime: 1.05, size: 1, textureSheet: SOLID, sizeOverLifetime: FOOT_POP,
    render: { ...solidMesh({ procedural: 'cone', radiusBottom: 0.95, radiusTop: 0.6, height: 0.4, segments: 48 }), cull: 'back' },
  }),
  // Hold: rings pulse off the beam's foot; streaks rise up the beam.
  em({
    id: 'pulses', phase: 'hold', lifetime: 0.35, size: 1, textureSheet: SOLID, maxParticles: 4,
    bursts: [{ time: 0, count: 1 }, { time: 0.18, count: 1 }, { time: 0.36, count: 1 }],
    sizeOverLifetime: [[0, 0.8], [0.4, 1.25], [1, 1.5]],
    render: flatRing(0.85, 0.95),
  }),
  em({
    id: 'rising', phase: 'impact', lifetime: [0.35, 0.5], size: [0.1, 0.15], maxParticles: 30, rate: 30,
    shape: { type: 'circle', radius: 1.0 }, space: 'world', velocity: [0, 6, 0],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Impact sparks spray out and fall.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.45, 0.7], size: [0.09, 0.14], speed: [4, 7], maxParticles: 30,
    bursts: [{ time: 0, count: 22 }], shape: { type: 'cone', angle: 70, radius: 0.6 }, space: 'world', gravity: 9,
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Linger: embers rise off the scar, pale smoke drifts up and shrinks out last.
  em({
    id: 'embers', phase: 'linger', lifetime: [0.7, 1.0], size: [0.1, 0.15], maxParticles: 20, rate: 14,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'circle', radius: 1.1 }, space: 'world', velocity: [0, 1.1, 0],
    rotation: [-25, 25], sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'smoke', phase: 'hold', lifetime: [1.0, 1.3], size: [0.55, 0.8], speed: [0.1, 0.3], maxParticles: 12,
    bursts: [{ time: 0.35, count: 7 }], shape: { type: 'circle', radius: 1.0 }, space: 'world', velocity: [0, 0.8, 0],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // The portal discs (drawn over the beam's top) and a flash at the portal as the beam fires.
  em({
    id: 'portal_back', sub: true, space: 'world', lifetime: 2.05, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.3], [0.04, 1.15], [0.08, 1], [0.85, 1], [1, 0]],
    render: flatRing(0.5, 0.86),
  }),
  em({
    id: 'portal', sub: true, space: 'world', lifetime: 2.05, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.3], [0.04, 1.15], [0.08, 1], [0.85, 1], [1, 0]],
    render: flatRing(0.6, 0.8),
  }),
  em({
    id: 'portal_flash', sub: true, space: 'world', lifetime: 0.22, size: 1.6, rotation: 8,
    sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // The flash: a six-ray burst, the hottest value, on top.
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.3, size: 4.0, rotation: 8,
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.55, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.3, size: 3.6, rotation: 8,
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.55, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const ELEMENTS = { holy: look(HOLY), tech: look(TECH), neutral: look(NEUTRAL) };

export default defineEffect({
  id: 'sky_strike/orbital_beam',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: 3,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.8 },
    { name: 'travel', start: 0.8, end: 0.95 },
    { name: 'impact', start: 0.95, end: 1.5 },
    { name: 'hold', start: 1.5, end: 2.0 },
    { name: 'linger', start: 2.0, end: 2.6 },
    { name: 'dissipation', start: 2.6, end: 3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.holy[e.id]! }) as Emitter),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.2, frequency: 24, seconds: 0.45 }], hitstop: { seconds: 0.06 } },
});
