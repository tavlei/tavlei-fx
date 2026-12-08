// sky_strike/rockfall, toon (earth, damage): rocks and dust drop from above onto a marked spot and pile up there.
// Telegraph: a dark-backed ochre ring pops in on the ground with a shadow that grows and darkens under it; a few
// pebbles rain down first, each landing with a tiny dust puff. Travel: one big flat-shaded rock (ink outline, shadowed
// body, ochre facet, pale lit facet: four angular chip silhouettes) falls from above the frame with a dark-backed dust
// streak, four smaller rocks follow it. Impact: the big rock lands with a pale four-point crunch over a dark backing
// star, a fast shock ring, a spiky crack decal, rock chunks thrown up and a crown of lobed dust; it stays as the heap.
// The smaller rocks land on the heap one after another (squash pop on landing, a small dust puff each). Each pile
// rock's lit facet flashes only on landing, then the pile sits one value band lower than the hit. Linger: a lobed
// dust cloud (dark outline lobes behind pale sand lobes) rises behind the pile. Dissipation: the dust darkens a band and
// cuts out lobe by lobe; the rocks shrink away in three steps, staggered, before the dust and cracks go.
// Falls are ballistic: each rock is thrown up from the target, hidden until its apex above the frame, and lands on its
// spot at its hit time; its pile copy is a death sub emitter, so it sits where the rock landed. Every layer is alpha,
// with the ramp's darkest stops as outline (reads on the light background). Elevated rig view. Numbers are art, tuned
// by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml earth ramp, dark to light, and a lower-saturation dust ramp (dark, mid, light). */
const P: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
const DUST = ['#6e5a42', '#a08a68', '#d2c19c'] as const;
/** Impact dust sits a value band under the rocks: a darker mid and outline than the streak dust. */
const DUST_MID = '#857055';
const DUST_BACK = '#4e3e2e';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const FLAT = (c: string): Gradient => bandsAt([[0, c, 1]]);
const WHITE = FLAT('#ffffff');

/** Faceted rock chips (tools/textures/procedural/rock_chips.py, 4x4 atlas), used for their angular silhouette only: the
 * materials ramp alpha into one flat colour each. */
const CHIPS = { file: 'textures/procedural/rock_chips.png' };
const chipSheet = (frame: number | [number, number]) => ({ cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: frame });
const chip = (material: string, order?: number) => ({
  mode: 'billboard' as const, texture: CHIPS, blend: 'alpha' as const, intensity: 1, material, ...(order === undefined ? {} : { order }),
});
type Tex = 'disc' | 'star' | 'ring_hard' | 'puff' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return { anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', ...o };
}

/** Falls: thrown up from the target, apex APEX m up (just inside the frame top), landing on (x, y, z) after `t` s; hidden until
 * HIDE of the flight (past the apex, out of view). */
const APEX = 1.85;
const HIDE = 0.5;
const ballistic = (x: number, y: number, z: number, t: number) => {
  const g = (8 * APEX) / (t * t);
  return { space: 'world' as const, gravity: g, velocity: [x / t, (y + (g * t * t) / 2) / t, z / t] as [number, number, number] };
};
const hidden: Curve = [[0, 0], [HIDE, 0], [HIDE + 0.001, 0.6], [HIDE + 0.06, 1.15], [HIDE + 0.12, 1], [1, 1]];
/** Streaks show once the rock is falling fast enough to drag one. */
const streakIn: Curve = [[0, 0], [HIDE + 0.12, 0], [HIDE + 0.121, 1], [1, 1]];

/** Main hit (s): the big rock lands, the impact phase starts. */
const HIT = 0.72;
const FALL = 0.72;
const END = 2.6;
type Rock = { id: string; x: number; y: number; z: number; hit: number; size: number; frames: [body: number, mid: number, lit: number]; rot: number; gone: number };
/** The big rock first (the heap), then four smaller ones landing on its flanks. `gone`: when its pile copy cuts out. */
const ROCKS: Rock[] = [
  { id: 'r0', x: 0, y: 0.42, z: 0, hit: HIT, size: 1.0, frames: [3, 0, 7], rot: 8, gone: 1.98 },
  { id: 'r1', x: -0.62, y: 0.26, z: 0.22, hit: 0.8, size: 0.62, frames: [1, 1, 9], rot: 40, gone: 1.62 },
  { id: 'r2', x: 0.6, y: 0.28, z: 0.25, hit: 0.88, size: 0.64, frames: [15, 15, 6], rot: -20, gone: 1.82 },
  { id: 'r3', x: -0.3, y: 0.62, z: -0.3, hit: 0.96, size: 0.54, frames: [10, 10, 0], rot: 70, gone: 1.7 },
  { id: 'r4', x: 0.36, y: 0.6, z: -0.28, hit: 1.04, size: 0.52, frames: [9, 9, 15], rot: -50, gone: 1.9 },
];
/** Rock bands, back to front: [suffix, size ratio, index into the rock's `frames`, extra turn, material]. */
const BANDS: [suffix: string, scale: number, frame: number, turn: number, material: string][] = [
  ['ink', 1.18, 0, 0, 'ink'],
  ['body', 1, 0, 0, 'shade'],
  ['mid', 0.78, 1, 18, 'rock'],
  ['lit', 0.46, 2, -24, 'lit'],
];
const smallBands = BANDS.filter(([s]) => s !== 'mid');

/** Pile copy: lands with a squash pop, settles, then shrinks away in three steps (the dust and cracks outlive it). */
const pileSize = (life: number): Curve => {
  const k = (s: number) => Math.min(0.99, s / life);
  return [[0, 1.3], [k(0.05), 0.88], [k(0.1), 1.06], [k(0.15), 1], [0.45, 1], [0.46, 0.82], [0.65, 0.82], [0.66, 0.62], [0.82, 0.62],
    [0.83, 0.38], [0.97, 0.38], [1, 0]];
};
/** The lit facet only flashes on landing; the pile then shows its ochre facet (one value band lower than the hit). */
const LIT_FLASH = 0.18;

const rockEmitters = (r: Rock): Emitter[] => {
  const bands = r.id === 'r0' ? BANDS : smallBands;
  const fall = ballistic(r.x, r.y, r.z, FALL);
  const life = r.gone - r.hit;
  const s = r.id === 'r0' ? 1 : 0.85;
  return [
    // Dust streak behind the falling rock: a dark backing streak and a pale one.
    em({
      id: `${r.id}_streak_back`, phase: 'telegraph', lifetime: FALL, size: r.size * 0.75, maxParticles: 1, ...fall,
      bursts: [{ time: r.hit - FALL, count: 1 }], sizeOverLifetime: streakIn, colorOverLifetime: FLAT(DUST[0]), render: streak(0.05 * s),
    }),
    em({
      id: `${r.id}_streak`, phase: 'telegraph', lifetime: FALL, size: r.size * 0.5, maxParticles: 1, ...fall,
      bursts: [{ time: r.hit - FALL, count: 1 }], sizeOverLifetime: streakIn, colorOverLifetime: FLAT(DUST[2]), render: streak(0.045 * s),
    }),
    // The falling rock: stacked flat-shaded chip bands; the body spawns the pile copy and the landing dust.
    ...bands.map(([suffix, scale, frame, turn, material]) => em({
      id: `${r.id}_${suffix}`, phase: 'telegraph', lifetime: FALL, size: r.size * scale, maxParticles: 1, ...fall,
      rotation: r.rot + turn, bursts: [{ time: r.hit - FALL, count: 1 }], sizeOverLifetime: hidden, colorOverLifetime: WHITE,
      textureSheet: chipSheet(r.frames[frame]!), render: chip(material),
      ...(suffix === 'body' ? {
        subEmitters: [
          ...[...bands.map(([sf]) => sf), 'dim'].map((sf) => ({ trigger: 'death' as const, emitter: `${r.id}_pile_${sf}` })),
          ...(r.id === 'r0' ? [] : [{ trigger: 'death' as const, emitter: 'land_back' }, { trigger: 'death' as const, emitter: 'land' }]),
        ],
      } : {}),
    })),
    // Pile copy: the same bands, sitting where the rock landed; the lit facet drops to the ochre band after a flash.
    ...bands.map(([suffix, scale, frame, turn, material]) => em({
      id: `${r.id}_pile_${suffix}`, sub: true, space: 'world', lifetime: suffix === 'lit' ? LIT_FLASH : life, size: r.size * scale,
      maxParticles: 1, rotation: r.rot + turn, colorOverLifetime: WHITE,
      sizeOverLifetime: suffix === 'lit' ? [[0, 1.3], [0.3, 0.88], [0.6, 1.06], [1, 1]] : pileSize(life),
      textureSheet: chipSheet(r.frames[frame]!), render: chip(material),
    })),
    em({
      id: `${r.id}_pile_dim`, sub: true, space: 'world', lifetime: life, size: r.size * 0.46, maxParticles: 1,
      rotation: r.rot - 24, colorOverLifetime: WHITE,
      sizeOverLifetime: [[0, 0], [LIT_FLASH / life - 0.001, 0], [LIT_FLASH / life, 1], ...pileSize(life).filter(([t]) => t > LIT_FLASH / life)],
      textureSheet: chipSheet(r.frames[2]), render: chip(r.id === 'r0' ? 'shade' : 'rock'),
    }),
  ];
};

/** Lead-in pebbles: small chips falling fast onto the ring before the rocks, each with a tiny puff. */
const PEBBLES: [x: number, z: number, land: number, frame: number][] = [
  [0.75, -0.2, 0.4, 2], [-0.85, -0.1, 0.47, 6], [0.25, 0.7, 0.53, 3], [-0.4, 0.55, 0.59, 9], [0.55, -0.7, 0.65, 1],
];
const PEB_FALL = 0.4;

const DUST_EXIT: Curve = [[0, 0.3], [0.15, 1.12], [0.3, 1], [0.78, 1], [0.8, 0.74], [0.95, 0.74], [1, 0]];

/** Warning ring: pops in, holds, then closes in two steps onto the spot just before the hit (the shock ring that
 * follows starts small and grows past it, so the two never sit at the same size). */
const MARK_SIZE: Curve = [[0, 0.5], [0.1, 1.14], [0.18, 1], [0.66, 1], [0.67, 0.78], [0.84, 0.78], [0.85, 0.5], [1, 0.5]];
/** Crunch carrier: an unseen hop that ends just in front of the landed rock (towards the camera) at the hit, so the
 * crunch star spawned there draws over the rock instead of behind it. */
const CRUNCH_AT: [number, number, number] = [0, 1.25, 0.6];
const CRUNCH_HOP = 0.06;
/** Start of the travel phase (s); the carrier's burst time is relative to it. */
const TRAVEL_AT = 0.4;

const emitters: Emitter[] = [
  // ---- Ground (order -1): shadow, warning ring, cracks, shock ring.
  em({
    id: 'shadow', phase: 'telegraph', lifetime: HIT + 0.02, size: 1.9,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.75, P[0], 1]]),
    sizeOverLifetime: [[0, 0.12], [0.95, 1], [1, 1]], render: flat('disc'),
  }),
  em({
    id: 'mark_back', phase: 'telegraph', lifetime: HIT - 0.03, size: 2.75,
    colorOverLifetime: bandsAt([[0, P[0], 1]]),
    sizeOverLifetime: MARK_SIZE, render: flat('ring_hard'),
  }),
  em({
    id: 'mark', phase: 'telegraph', lifetime: HIT - 0.03, size: 2.6,
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.6, P[3], 1]]),
    sizeOverLifetime: MARK_SIZE, render: flat('ring_hard'),
  }),
  em({
    id: 'cracks', phase: 'impact', lifetime: 1.55, size: 3.0, rotation: 0,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.72, P[0], 1]]),
    sizeOverLifetime: [[0, 0.2], [0.04, 1.12], [0.08, 1], [0.86, 1], [0.87, 0.68], [0.97, 0.68], [1, 0]], render: flat('star'),
  }),
  em({
    id: 'cracks_b', phase: 'impact', lifetime: 1.42, size: 2.3, rotation: 45,
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.72, P[0], 1]]),
    sizeOverLifetime: [[0, 0.2], [0.05, 1.12], [0.09, 1], [0.84, 1], [0.85, 0.65], [0.96, 0.65], [1, 0]], render: flat('star'),
  }),
  em({
    id: 'shock', phase: 'impact', lifetime: 0.36, size: 4.4,
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.4, P[2], 1], [0.75, P[1], 1]]),
    sizeOverLifetime: [[0, 0.12], [0.25, 0.72], [1, 1]], render: flat('ring_hard'),
  }),
  // ---- Order 0, back to front: dust (puffs), streaks, rocks (chips).
  em({
    id: 'cloud_back', phase: 'impact', lifetime: [1.25, 1.65], size: [1.05, 1.3], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.05, count: 4 }], shape: { type: 'sphere', radius: 0.45 }, speed: [0.1, 0.3], space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: FLAT(DUST_BACK), sizeOverLifetime: DUST_EXIT, render: sprite('puff'),
  }),
  em({
    id: 'cloud', phase: 'impact', lifetime: [1.2, 1.6], size: [0.85, 1.05], maxParticles: 8, rotation: [0, 360],
    bursts: [{ time: 0.05, count: 4 }], shape: { type: 'sphere', radius: 0.4 }, speed: [0.1, 0.3], space: 'world', velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, DUST[1], 1], [0.5, DUST_MID, 1]]), sizeOverLifetime: DUST_EXIT, render: sprite('puff'),
  }),
  em({
    id: 'crown_back', phase: 'impact', lifetime: [0.3, 0.36], size: [0.7, 0.85], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'cone', angle: 80, radius: 0.25 }, speed: [1.6, 2.2], space: 'world', velocity: [0, 0.3, 0],
    colorOverLifetime: FLAT(DUST_BACK), sizeOverLifetime: [[0, 0.35], [0.2, 1.15], [0.6, 1], [0.62, 0.7], [1, 0.3]], render: sprite('puff'),
  }),
  em({
    id: 'crown', phase: 'impact', lifetime: [0.27, 0.33], size: [0.56, 0.7], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0.01, count: 5 }], shape: { type: 'cone', angle: 80, radius: 0.22 }, speed: [1.5, 2.0], space: 'world', velocity: [0, 0.35, 0],
    colorOverLifetime: bandsAt([[0, DUST[1], 1], [0.55, DUST_MID, 1]]), sizeOverLifetime: [[0, 0.35], [0.2, 1.15], [0.6, 1], [0.62, 0.7], [1, 0.25]], render: sprite('puff'),
  }),
  em({
    id: 'land_back', sub: true, lifetime: [0.28, 0.34], size: [0.5, 0.6], maxParticles: 20, rotation: [0, 360],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'cone', angle: 80, radius: 0.12 }, speed: [0.8, 1.2], space: 'world',
    colorOverLifetime: FLAT(DUST_BACK), sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [0.62, 0.65], [1, 0.2]], render: sprite('puff'),
  }),
  em({
    id: 'land', sub: true, lifetime: [0.25, 0.31], size: [0.38, 0.46], maxParticles: 20, rotation: [0, 360],
    bursts: [{ time: 0, count: 3 }], shape: { type: 'cone', angle: 80, radius: 0.1 }, speed: [0.7, 1.1], space: 'world',
    colorOverLifetime: bandsAt([[0, DUST[1], 1], [0.5, DUST_MID, 1]]), sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.6, 1], [0.62, 0.65], [1, 0.2]], render: sprite('puff'),
  }),
  em({
    id: 'peb_puff', sub: true, lifetime: [0.26, 0.32], size: [0.24, 0.3], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0, count: 2 }], shape: { type: 'cone', angle: 75, radius: 0.05 }, speed: [0.4, 0.7], space: 'world',
    colorOverLifetime: bandsAt([[0, DUST[2], 1], [0.5, DUST[1], 1]]), sizeOverLifetime: [[0, 0.4], [0.25, 1.1], [0.65, 1], [1, 0.2]], render: sprite('puff'),
  }),
  ...ROCKS.flatMap(rockEmitters),
  ...PEBBLES.map(([x, z, land, frame], i) => em({
    id: `pebble${i}`, phase: 'telegraph', lifetime: PEB_FALL, size: 0.2, maxParticles: 1, ...ballistic(x, 0.08, z, PEB_FALL),
    rotation: 30 * i, bursts: [{ time: land - PEB_FALL, count: 1 }], sizeOverLifetime: hidden, colorOverLifetime: WHITE,
    textureSheet: chipSheet(frame), render: chip('shade'), subEmitters: [{ trigger: 'death', emitter: 'peb_puff' }],
  })),
  em({
    id: 'chunks', phase: 'impact', lifetime: [0.5, 0.65], size: [0.22, 0.34], maxParticles: 10, rotation: [0, 360],
    bursts: [{ time: 0, count: 8 }], shape: { type: 'cone', angle: 60, radius: 0.2 }, speed: [2.2, 3.2], space: 'world', velocity: [0, 1.6, 0], gravity: 11,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: WHITE, sizeOverLifetime: [[0, 1.15], [0.15, 1], [0.85, 0.95], [1, 0]],
    textureSheet: chipSheet([0, 15.99]), render: chip('rock'),
  }),
  // ---- Order 1: the crunch star over its dark backing.
  em({
    id: 'crunch_carrier', phase: 'travel', lifetime: CRUNCH_HOP, size: 0.01, maxParticles: 1, ...ballistic(...CRUNCH_AT, CRUNCH_HOP),
    bursts: [{ time: HIT - CRUNCH_HOP - TRAVEL_AT, count: 1 }], colorOverLifetime: bandsAt([[0, P[0], 0]]), render: sprite('disc'),
    subEmitters: [{ trigger: 'death', emitter: 'crunch_back' }, { trigger: 'death', emitter: 'crunch' }],
  }),
  em({
    id: 'crunch_back', sub: true, space: 'world', lifetime: 0.17, size: 2.45,
    colorOverLifetime: FLAT(P[1]), sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [0.6, 1], [1, 0.3]], render: sprite('star', 1),
  }),
  em({
    id: 'crunch', sub: true, space: 'world', lifetime: 0.17, size: 1.9,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, P[4], 1], [0.7, P[3], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1.2], [0.6, 1], [1, 0.3]], render: sprite('star', 1),
  }),
];

const mat = (c: string) => ({ nodes: [{ node: 'ramp' as const, input: 'alpha' as const, gradient: FLAT(c) }] });

export default defineEffect({
  id: 'sky_strike/rockfall',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: TRAVEL_AT },
    { name: 'travel', start: TRAVEL_AT, end: HIT },
    { name: 'impact', start: HIT, end: 1.05 },
    { name: 'linger', start: 1.05, end: 1.75 },
    { name: 'dissipation', start: 1.75, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  materials: { ink: mat(P[0]), shade: mat(P[1]), rock: mat(P[2]), lit: mat(P[3]) },
  elements: { earth: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  rigView: 'elevated',
  feel: { hitstop: { seconds: 0.06 }, shake: [{ phase: 'impact', amplitude: 0.1, frequency: 22, seconds: 0.3 }] },
});
