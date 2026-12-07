// nova/flashbang, toon (neutral; damage tier): a stun grenade goes off at the caster's feet. Anticipation: a small
// outlined canister blinks and squashes twice just above the ground while a thin dark-backed ring tightens in on it.
// Impact: a blinding white flash, the biggest shape of the effect: a white six-ray burst interleaved with a dark grey
// six-ray burst (twelve rays, so it reads on light ground too) stepping down in value, then a white core disc on a
// dark rim that shrinks away; a flat ring snaps out past its reach over a dark backing ring and settles (overshoot), a
// thinner second ring follows, and streak sparks fly out. The flash, the first ring and the sparks step down through
// one warm magnesium-yellow accent; the rest stays neutral grey. Hold: a
// cluster of lobed smoke puffs is left in the middle, each a dark outline band under a light grey body with a pale
// highlight, rising slowly. Dissipation: the smoke steps down in value and shrinks out last; a grey scorch star under it
// fades in steps. Puffs fly on fixed velocities, so every band stays concentric. Elevated rig view. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml neutral ramp, dark to light. */
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];
/** The flash's one accent: a warm magnesium yellow on the flash, the first ring and the sparks (light to dark). */
const WARM = ['#fff6d2', '#ffe08a', '#e8b84a'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'flash' | 'streak';
const R = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const FLATR = (texture: Tex, order?: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

/** Ring reach (m). */
const REACH = 1.55;
/** Flat rings are ring meshes filled with a held full-alpha cell of `disc` (radii in metres): `ring_hard` has a fixed
 * thickness, which turns a ring this size into a heavy plate. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: -1,
});
const DUR = 1.7;
const CY = 0.35; // flash and core height above the ground

/** Smoke puffs: fixed velocity (x, y, z), size, birth delay in the impact phase. */
const PUFFS: [vx: number, vy: number, vz: number, s: number, delay: number][] = [
  [0, 0.42, 0, 0.95, 0.02],
  [-0.38, 0.3, 0.1, 0.72, 0.04],
  [0.4, 0.33, -0.05, 0.7, 0.05],
  [0.08, 0.36, 0.38, 0.66, 0.06],
  [-0.1, 0.62, -0.25, 0.6, 0.08],
];
const SMOKE_LIFE = 1.4;
const SMOKE_POP: [number, number][] = [[0, 0.2], [0.05, 1.15], [0.1, 0.92], [0.15, 1], [0.5, 1.08], [0.72, 1.02], [0.88, 0.7], [1, 0]];

const CL = 0.04; // carrier life (two steps)
/** An invisible carrier that rises to height `y` and fires `subs` there (burst time phase-relative). */
const carrier = (id: string, phase: Emitter['phase'], time: number, y: number, subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry([0, y, 0], CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: R('disc'),
});

/** Rings: snap out past the reach, settle, drift out slowly, then shrink back in over the last frames (opaque bands,
 * one hard alpha step, no fade ramp), so they never vanish within one frame. */
const RING_POP: [number, number][] = [[0, 0.1], [0.13, 1.12], [0.24, 0.96], [0.32, 1], [0.7, 1.08], [1, 0.55]];
const RING2_POP: [number, number][] = [[0, 0.1], [0.18, 1.1], [0.3, 0.97], [0.4, 1], [0.65, 1.06], [1, 0.5]];

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    scorch: bandsAt([[0, p[1], 0.7], [0.45, p[1], 0.48], [0.72, p[1], 0.28], [0.9, p[1], 0.12]]),
    can_ol: bandsAt([[0, p[0], 1]]),
    can: bandsAt([[0, p[2], 1], [0.3, p[4], 1], [0.5, p[2], 1], [0.75, p[4], 1]]),
    tell_ring_back: bandsAt([[0, p[1], 1]]),
    tell_ring: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    ring_back: bandsAt([[0, p[0], 1], [0.78, p[0], 0.45]]),
    ring: bandsAt([[0, WARM[0], 1], [0.14, WARM[1], 1], [0.4, p[2], 1], [0.78, p[2], 0.45]]),
    ring2_back: bandsAt([[0, p[0], 1], [0.72, p[0], 0.45]]),
    ring2: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.72, p[2], 0.45]]),
    flash_back: bandsAt([[0, p[1], 1]]),
    flash: bandsAt([[0, '#ffffff', 1], [0.3, WARM[0], 1], [0.5, WARM[1], 1], [0.7, WARM[2], 1]]),
    core_back: bandsAt([[0, p[1], 1], [0.5, p[0], 1]]),
    core: bandsAt([[0, '#ffffff', 1], [0.3, WARM[0], 1], [0.65, WARM[1], 1]]),
    can_seed: HIDDEN,
    flash_seed: HIDDEN,
    core_seed: HIDDEN,
    sparks: bandsAt([[0, p[4], 1], [0.4, WARM[1], 1], [0.75, WARM[2], 0.8]]),
  };
  PUFFS.forEach((_, k) => {
    g[`smoke${k}_ol`] = bandsAt([[0, p[1], 1], [0.6, p[1], 0.85], [0.8, p[0], 0.6]]);
    g[`smoke${k}`] = bandsAt([[0, p[4], 1], [0.06, p[3], 1], [0.45, p[2], 1], [0.75, p[2], 0.8]]);
    g[`smoke${k}_hi`] = bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[3], 0.7]]);
  });
  return g;
};
const BASE = look(NEUTRAL);

const smoke = (): Emitter[] => PUFFS.flatMap(([vx, vy, vz, s, delay], k) => {
  const base = {
    phase: 'impact' as const, lifetime: SMOKE_LIFE - delay, bursts: [{ time: delay, count: 1 }],
    velocity: [vx, vy, vz] as [number, number, number], rotation: k * 47, sizeOverLifetime: SMOKE_POP,
  };
  return [
    em({ id: `smoke${k}_ol`, ...base, size: s + 0.16, render: R('puff', 3) }),
    em({ id: `smoke${k}`, ...base, size: s, render: R('puff', 4) }),
    // Highlight sits a little up-left inside the body (a fixed velocity offset that grows slowly with the drift).
    em({ id: `smoke${k}_hi`, ...base, size: s * 0.5, velocity: [vx - 0.08, vy + 0.08, vz], rotation: k * 47 + 30, render: R('puff', 5) }),
  ];
});

const emitters: Emitter[] = [
  em({
    id: 'scorch', phase: 'impact', lifetime: DUR - 0.18, size: REACH * 1.3, rotation: 20,
    sizeOverLifetime: [[0, 0.2], [0.06, 1.05], [0.12, 1], [1, 0.9]], render: FLATR('flash', -2),
  }),
  // ---- Anticipation: the canister blinks and squashes on the ground, a thin ring tightens in on it.
  em({
    id: 'tell_ring_back', phase: 'anticipation', lifetime: 0.2, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [0.8, 0.3], [1, 0.15]], render: flatRing(REACH * 0.68, REACH * 0.78),
  }),
  em({
    id: 'tell_ring', phase: 'anticipation', lifetime: 0.2, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 1], [0.8, 0.3], [1, 0.15]], render: flatRing(REACH * 0.7, REACH * 0.76),
  }),
  carrier('can_seed', 'anticipation', 0, 0.16, ['can_ol', 'can']),
  em({
    id: 'can_ol', sub: true, lifetime: 0.19, size: 0.5,
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.3, 0.85], [0.45, 1.15], [0.65, 0.8], [0.8, 1.2], [1, 0.5]], render: R('disc', 6),
  }),
  em({
    id: 'can', sub: true, lifetime: 0.19, size: 0.38,
    sizeOverLifetime: [[0, 0.6], [0.15, 1.1], [0.3, 0.85], [0.45, 1.15], [0.65, 0.8], [0.8, 1.2], [1, 0.5]], render: R('disc', 7),
  }),
  // ---- Impact: rings on the ground.
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.82, size: 1, textureSheet: SOLID,
    sizeOverLifetime: RING_POP, render: flatRing(REACH * 0.8, REACH * 1.04),
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.82, size: 1, textureSheet: SOLID,
    sizeOverLifetime: RING_POP, render: flatRing(REACH * 0.84, REACH),
  }),
  em({
    id: 'ring2_back', phase: 'impact', lifetime: 0.62, size: 1, textureSheet: SOLID, bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: RING2_POP, render: flatRing(REACH * 0.55, REACH * 0.7),
  }),
  em({
    id: 'ring2', phase: 'impact', lifetime: 0.62, size: 1, textureSheet: SOLID, bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: RING2_POP, render: flatRing(REACH * 0.58, REACH * 0.67),
  }),
  // Smoke is left in the middle.
  ...smoke(),
  // Sparks fly out.
  em({
    id: 'sparks', phase: 'impact', lifetime: [0.25, 0.4], size: [0.13, 0.18], speed: [5, 7], maxParticles: 20,
    bursts: [{ time: 0, count: 18 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.2, 0],
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
  }),
  // Flash over everything: darker backing burst, white burst, then the core disc shrinking away.
  carrier('flash_seed', 'impact', 0, CY, ['flash_back', 'flash']),
  carrier('core_seed', 'impact', 0.03, CY, ['core_back', 'core']),
  em({
    id: 'flash_back', lifetime: 0.16, size: 4.4, rotation: 40, sub: true,
    sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.85]], render: R('flash', 8),
  }),
  em({
    id: 'flash', lifetime: 0.14, size: 3.5, rotation: 10, sub: true,
    sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.75]], render: R('flash', 9),
  }),
  em({
    id: 'core_back', sub: true, lifetime: 0.3, size: 1.35,
    sizeOverLifetime: [[0, 1.2], [0.4, 0.8], [1, 0]], render: R('disc', 8),
  }),
  em({
    id: 'core', sub: true, lifetime: 0.3, size: 1.05,
    sizeOverLifetime: [[0, 1.2], [0.4, 0.8], [1, 0]], render: R('disc', 9),
  }),
];

export default defineEffect({
  id: 'nova/flashbang',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 0.4 },
    { name: 'hold', start: 0.4, end: 0.95 },
    { name: 'dissipation', start: 0.95, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
  lights: [{ id: 'flash_light', anchor: 'target', phase: 'impact', color: '#ffffff', intensity: [[0, 3], [0.3, 1], [1, 0.2]], range: 5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 24, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
});
