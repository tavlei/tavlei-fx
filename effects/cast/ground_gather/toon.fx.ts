// cast/ground_gather, toon (fire, earth, neutral): the ground around the caster wakes before a heavy skill.
// Anticipation: an outlined gather ring pops onto the ground around the caster's feet; low-poly rocks in two tones rise
// around it and are pulled inward (negative radial speed), so the cloud of rocks visibly converges on the feet, while
// small pebbles hop on the ring and lobed dust puffs (dark-edged) rise off it. The ring holds, then shrinks steadily into
// the feet over the last half of the gather. Release: the shrunken ring turns hot, the rocks collapse into it, and a
// short geyser of hot shards and a six-ray flash shoot up from the caster (the brightest, biggest frame); a flat dust
// wave rolls out along the ground. Dissipation: the dust shrinks out last, a few sparks drift up. Dust and pebbles are
// placed on the ring by unseen carriers (they drop under the ground and ground collision snaps them up). Elevated rig
// view so the ground ring reads. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; `neutral` is the tint fallback: a cool slate ramp, not pure grey. */
const RAMPS: Record<string, Palette> = {
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Mixes a colour `k` of the way toward its own grey (luma): dust keeps the hue but stays duller than the rocks. */
function grey(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}

const ANTIC = 1.05;
const RELEASE_END = 1.4;
const END = 1.8;
/** Gather ring radius (m). */
const R = 1.45;
/** Low-poly rock chunk: a four-sided pyramid, ~0.6 m at size 1. */
const ROCK = { procedural: 'cone' as const, radiusBottom: 0.42, radiusTop: 0.05, height: 0.55, segments: 4 };
/** Flat ring in the ground plane filled with a held full-alpha cell of `disc`. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const ground = (bounce: number, dampen: number) => ({ plane: 'ground' as const, bounce, dampen, lifetimeLoss: 0 });
const HIDDEN = { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1 };
/** Carrier: flies out from the feet and down under the ground in 3 steps (life 0.06 s), then fires its sub emitters.
 * Radial speed sets the ring radius; the downward drift puts every death under the ground. */
const carrier = (id: string, speed: number, count: number, time: number, subs: string[]) =>
  em({
    id, phase: 'anticipation', lifetime: 0.06, size: 0.01, speed, maxParticles: count, velocity: [0, -45, 0],
    shape: { type: 'sphere', radius: 0.3 }, bursts: [{ time, count }],
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: HIDDEN,
  });

/** Ring pop in, a short hold, then a steady shrink into the feet that lands with the release flash (life fraction of
 * the release = RING_SNAP); no jump between frames. */
const RING_LIFE = ANTIC + 0.3;
const RING_SNAP = ANTIC / RING_LIFE;
const ringAt = (t: number) => t / RING_LIFE;
const ringCurve: [number, number][] = [
  [0, 0.2], [ringAt(0.09), 1.08], [ringAt(0.16), 0.97], [ringAt(0.5), 1], [ringAt(0.8), 0.78], [ringAt(1.0), 0.48],
  [ringAt(1.12), 0.26], [ringAt(1.24), 0.1], [1, 0],
];

const look = (p: Palette): Record<string, Gradient> => {
  const dust = [grey(p[3], 0.55), grey(p[2], 0.55), grey(p[1], 0.4)] as const;
  return {
    ring_back: bandsAt([[0, p[0], 0], [0.03, p[0], 1], [RING_SNAP, p[1], 1]]),
    ring: bandsAt([[0, p[2], 0], [0.03, p[2], 1], [RING_SNAP, p[4], 1]]),
    carrier_rocks: bandsAt([[0, p[2], 0]]),
    carrier_pebbles: bandsAt([[0, p[2], 0]]),
    rocks: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.9, p[3], 1]]),
    rocks_dark: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.9, p[2], 1]]),
    pebbles: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
    lift_dust_back: bandsAt([[0, dust[2], 0.85], [0.6, dust[2], 0.6]]),
    lift_dust: bandsAt([[0, dust[0], 1], [0.4, dust[1], 1]]),
    geyser_back: bandsAt([[0, p[1], 1], [0.6, p[0], 0.8]]),
    geyser: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    flash_back: bandsAt([[0, p[1], 1]]),
    flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    wave_dust_back: bandsAt([[0, p[1], 0.85], [0.6, p[1], 0.55]]),
    wave_dust: bandsAt([[0, dust[1], 1], [0.35, dust[2], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.earth!;

/** Rocks spawn over the ring disc and slide inward: a cone of angle 90 tilts each start velocity toward the radial by
 * the spawn radius, so with a negative speed the horizontal pull grows with the distance from the feet and every rock
 * reaches the centre near the release. V0 lifts them off the ground against G; they peak at about knee height mid-gather
 * and slam into the feet with the ring. */
const V0 = 0.55;
const G = 1.1;
const rock = (id: string, size: [number, number], time: number, life: [number, number]) =>
  em({
    id, phase: 'anticipation', lifetime: life, size, speed: [-1.17, -1.05], maxParticles: 14, velocity: [0, V0, 0],
    gravity: G, bursts: [{ time, count: 12 }], shape: { type: 'sphere', radius: R * 1.05 },
    rotation3d: [[0, 360], [0, 360], [0, 360]], collision: ground(0.15, 0.2),
    sizeOverLifetime: [[0, 0.3], [0.06, 1.1], [0.12, 1], [0.6, 0.95], [0.75, 0.7], [0.88, 0.4], [1, 0]],
    render: { mode: 'mesh', mesh: ROCK, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none' },
  });
const liftDust = (id: string, size: number) =>
  em({
    id, sub: true, lifetime: 1.15, size, maxParticles: 12, velocity: [0, 0.45, 0], rotation: 0, collision: ground(0, 0),
    sizeOverLifetime: [[0, 0.2], [0.2, 1], [0.55, 0.95], [0.8, 0.5], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  });
const waveDust = (id: string, size: number) =>
  em({
    id, phase: 'release', lifetime: 0.55, size, speed: 2.8, maxParticles: 12, rotation: 0, bursts: [{ time: 0.17, count: 10 }],
    shape: { type: 'sphere', radius: 0.1 }, gravity: 200, collision: ground(0, 0.05),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  });

// Draw order: ground ring under everything (-1); then dust, rocks, geyser, and the flash last, on top. Carriers share
// the star batch with pebbles and sparks.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  em({
    id: 'ring_back', phase: 'anticipation', lifetime: RING_LIFE, size: 1, textureSheet: SOLID, sizeOverLifetime: ringCurve,
    render: flatRing(R * 0.915, R * 1.055, -1),
  }),
  em({
    id: 'ring', phase: 'anticipation', lifetime: RING_LIFE, size: 1, textureSheet: SOLID, sizeOverLifetime: ringCurve,
    render: flatRing(R * 0.94, R * 1.03, -1),
  }),
  carrier('carrier_rocks', 22, 12, 0.02, ['lift_dust_back', 'lift_dust']),
  carrier('carrier_pebbles', 26, 10, 0.1, ['pebbles']),
  liftDust('lift_dust_back', 0.66),
  liftDust('lift_dust', 0.54),
  rock('rocks', [0.46, 0.6], 0.04, [1.26, 1.32]),
  rock('rocks_dark', [0.34, 0.44], 0.12, [1.18, 1.24]),
  // Pebbles hop off the ring, fall back and bounce.
  em({
    id: 'pebbles', sub: true, lifetime: [0.85, 0.95], size: [0.1, 0.15], speed: [0.3, 0.7], maxParticles: 12,
    velocity: [0, 2.6, 0], gravity: 7, rotation: [0, 360], collision: ground(0.4, 0.3),
    sizeOverLifetime: [[0, 0.4], [0.1, 1], [0.85, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Release: the flat dust wave rolls out along the ground.
  waveDust('wave_dust_back', 0.52),
  waveDust('wave_dust', 0.42),
  // Release: hot shards shoot straight up from the feet (dark-backed), arc over and fall.
  em({
    id: 'geyser_back', phase: 'release', lifetime: [0.3, 0.36], size: [0.3, 0.36], speed: [0.6, 1.3], maxParticles: 12,
    bursts: [{ time: 0.13, count: 10 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 7, 0], gravity: 11,
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.45, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'geyser', phase: 'release', lifetime: [0.28, 0.34], size: [0.18, 0.22], speed: [0.6, 1.3], maxParticles: 12,
    bursts: [{ time: 0.13, count: 10 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 7, 0], gravity: 11,
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.45, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Release: a six-ray flash at the feet as the ring arrives.
  em({
    id: 'flash_back', phase: 'release', lifetime: 0.3, size: 2.4, rotation: 12, bursts: [{ time: 0.15, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'release', lifetime: 0.28, size: 1.9, rotation: 12, bursts: [{ time: 0.15, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Dissipation: a few sparks drift up off the spot.
  em({
    id: 'sparks', phase: 'dissipation', lifetime: [0.35, 0.45], size: [0.1, 0.15], speed: [0.3, 0.7], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.6 }, velocity: [0, 1.4, 0], rotation: [0, 45],
    collision: ground(0, 0), sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'cast/ground_gather',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'release', start: ANTIC, end: RELEASE_END },
    { name: 'dissipation', start: RELEASE_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
});
