// beam/cutting, toon (fire, damage): a short, hot cutting beam. Anticipation: a pilot flame sputters at the nozzle and
// a few stray sparks spit off it. Release: the beam snaps across as a tapered jet (wide at the nozzle, focused to a
// white-hot point at the target) and strikes: a star flash, a burst of sparks and a molten splash. Hold: the jet
// flickers on twos; at the contact point a molten bead glows, a cut seam grows up the target from the bead (dark-red
// outline, orange body, cream core near the bead), a fountain of sparks sprays back and up and bounces on the ground, molten
// drips fall, and thin warm smoke rises. Dissipation: the jet cuts out from the outside in, the seam cools band by
// band (cream, orange, dark red), the last sparks fall and the smoke outlives everything.
// Alpha-blended flat bands with dark outer bands so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The jet is a flat-shaded tapered cone mesh from the source along the aimed +X axis (the rig's from/to span).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light; warm grey smoke pair (light, dark). */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const SMOKE = ['#a8969a', '#7e6c72'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const SPAN = 2.2; // the rig's 2 m from/to span plus the disc mask's rounded ends
const ANT = 0.3;
const REL = 0.12;
const HOLD = 0.9;
const DIS = 0.48;
const T_HOLD = ANT + REL;
const T_DIS = T_HOLD + HOLD;
const STEP = 1 / 12;

/** A tapered jet from the source: radius `r0` at the nozzle, `r1` at the target. */
const jet = (r0: number, r1: number) => ({ procedural: 'cone' as const, radiusBottom: r0, radiusTop: r1, height: SPAN, segments: 24 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };
const one = { loop: false, speed: 0, rate: 0, shape: { type: 'point' as const }, space: 'local' as const } as const;

/** One band of the jet: snaps on fat, holds with a stepped on-twos flicker, cuts out (outer band first). */
const band = (id: string, r0: number, r1: number, order: number, g: Gradient, snapG: Gradient): Emitter[] => [
  {
    id: `${id}_snap`, phase: 'release', ...along, loop: false, maxParticles: 2,
    lifetime: 0.07, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }], colorOverLifetime: snapG,
    render: { mode: 'mesh', mesh: jet(r0 * 1.5, r1 * 2), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    id: `${id}_settle`, phase: 'release', ...along, loop: false, maxParticles: 2,
    lifetime: 0.07, speed: 0, size: 1, rate: 0, bursts: [{ time: 0.06, count: 1 }], colorOverLifetime: g,
    render: { mode: 'mesh', mesh: jet(r0 * 1.25, r1 * 1.4), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    // Hold: two alternating widths on twos, a hiss-like flicker.
    id, phase: 'hold', ...along, loop: true, maxParticles: 4,
    lifetime: STEP + 0.01, speed: 0, size: [0.9, 1.08], rate: 12, bursts: [{ time: 0, count: 1 }], colorOverLifetime: g,
    render: { mode: 'mesh', mesh: jet(r0, r1), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
  {
    id: `${id}_off`, phase: 'dissipation', ...along, loop: false, maxParticles: 2,
    lifetime: 0.12 - order * 0.03, speed: 0, size: 1, rate: 0, bursts: [{ time: order * 0.04, count: 1 }], colorOverLifetime: g,
    render: { mode: 'mesh', mesh: jet(r0 * 0.45, r1 * 0.5), texture: 'disc', blend: 'alpha', intensity: 1, order },
  },
];

/** The cut seam: a vertical capsule through the contact point (stretched disc, head at the particle, growing backward
 * against a slow drift), three concentric widths. The cut line above grows in three stages over the hold; a short stub
 * hangs below the bead, where the drips fall from. */
const SEAM_STAGES: [start: number, len: number][] = [[0, 0.26], [0.3, 0.44], [0.6, 0.62]];
const DRIFT = 0.05;
const STUB = 0.12;
const UP: [number, number, number] = [0, -DRIFT, 0];
const DOWN: [number, number, number] = [0, DRIFT, 0];
const seamRender = (len: number) => ({ mode: 'stretched' as const, stretch: len / DRIFT, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: 1 });
const seamBand = (id: string, w: number, lenScale: number, g: Gradient): Emitter[] => [
  ...SEAM_STAGES.map(([start, len], i): Emitter => ({
    id: `${id}_${i}`, phase: 'hold', anchor: 'target', ...one, maxParticles: 1,
    lifetime: (i < 2 ? SEAM_STAGES[i + 1]![0] - start : HOLD - start) + 0.02, size: w, bursts: [{ time: start, count: 1 }],
    velocity: UP, colorOverLifetime: g, render: seamRender(len * lenScale),
  })),
  {
    id: `${id}_stub`, phase: 'hold', anchor: 'target', ...one, maxParticles: 1,
    lifetime: HOLD + 0.02, size: w, bursts: [{ time: 0, count: 1 }], velocity: DOWN, colorOverLifetime: g, render: seamRender(STUB * lenScale),
  },
];
/** Dissipation: the seam above cools band by band; the outline goes last (the stub goes with the bead). */
const seamCool = (id: string, w: number, lenScale: number, life: number, g: Gradient): Emitter[] => [
  {
    id: `${id}_cool`, phase: 'dissipation', anchor: 'target', ...one, maxParticles: 1,
    lifetime: life, size: w, bursts: [{ time: 0, count: 1 }], velocity: UP, colorOverLifetime: g, render: seamRender(0.62 * lenScale),
  },
];

const p = FIRE;
const sparkG = bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]);

const emitters: Emitter[] = [
  // Anticipation: a pilot flame sputters at the nozzle, growing in steps, and spits a few sparks.
  {
    id: 'pilot', phase: 'anticipation', anchor: 'source', aim: true, ...one, maxParticles: 6,
    lifetime: STEP + 0.01, size: [0.16, 0.22], rate: 12, loop: true, bursts: [{ time: 0, count: 1 }],
    velocity: [0.05, 0, 0], colorOverLifetime: bandsAt([[0, p[3], 1]]),
    sizeOverLifetime: [[0, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 5, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'pilot_back', phase: 'anticipation', anchor: 'source', aim: true, ...one, maxParticles: 6,
    lifetime: STEP + 0.01, size: [0.26, 0.32], rate: 12, loop: true, bursts: [{ time: 0, count: 1 }],
    velocity: [0.05, 0, 0], colorOverLifetime: bandsAt([[0, p[1], 1]]),
    render: { mode: 'stretched', stretch: 6, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'spit', phase: 'anticipation', anchor: 'source', ...one, maxParticles: 10, space: 'world',
    lifetime: [0.18, 0.26], speed: [1.2, 2], size: [0.05, 0.07], bursts: [{ time: 0.08, count: 3 }, { time: 0.19, count: 4 }],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [1.2, 0.6, 0], gravity: 6, colorOverLifetime: sparkG,
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Thin warm smoke from the cut: pale, low saturation, rises and outlives everything.
  {
    id: 'smoke', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 14, space: 'world', rotation: [0, 360],
    lifetime: [0.8, 1.0], speed: [0.05, 0.15], size: [0.3, 0.42], rate: 7, bursts: [],
    shape: { type: 'sphere', radius: 0.08 }, velocity: [-0.15, 0.7, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.7], [0.5, SMOKE[1], 0.5], [0.8, SMOKE[1], 0.25]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // The jet: three flat bands, outside in.
  ...band('sleeve', 0.15, 0.06, 0, bandsAt([[0, p[1], 1]]), bandsAt([[0, p[1], 1]])),
  ...band('jet', 0.095, 0.04, 1, bandsAt([[0, p[3], 1]]), bandsAt([[0, p[3], 1]])),
  ...band('core', 0.04, 0.018, 2, bandsAt([[0, p[4], 1]]), bandsAt([[0, '#ffffff', 1]])),
  // The cut seam, three widths, growing down the target in stages.
  ...seamBand('seam_edge', 0.15, 1, bandsAt([[0, p[1], 1]])),
  ...seamBand('seam', 0.095, 0.92, bandsAt([[0, p[2], 1]])),
  ...seamBand('seam_core', 0.04, 0.5, bandsAt([[0, p[4], 1]])),
  ...seamCool('seam_edge', 0.15, 1, 0.46, bandsAt([[0, p[1], 1], [0.5, p[1], 0.7], [0.8, p[1], 0.4]])),
  ...seamCool('seam', 0.095, 0.92, 0.32, bandsAt([[0, p[2], 1], [0.45, p[1], 1]])),
  ...seamCool('seam_core', 0.04, 0.5, 0.16, bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
  // Molten bead at the contact: three concentric discs, refreshed on twos.
  {
    id: 'bead_back', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 4,
    lifetime: STEP + 0.01, size: [0.34, 0.4], rate: 12, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, p[1], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'bead', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 4,
    lifetime: STEP + 0.01, size: [0.25, 0.3], rate: 12, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    id: 'bead_core', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 4,
    lifetime: STEP + 0.01, size: [0.13, 0.16], rate: 12, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  // Strike: a star flash over a dark backing star, a splash of molten blobs and a big spark burst.
  {
    id: 'strike_back', phase: 'release', anchor: 'target', ...one, maxParticles: 1, rotation: 10,
    lifetime: 0.16, size: 1.75, bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 0.7]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'strike', phase: 'release', anchor: 'target', ...one, maxParticles: 1, rotation: 10,
    lifetime: 0.16, size: 1.25, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 0.9]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'splash', phase: 'release', anchor: 'target', ...one, maxParticles: 12, space: 'world',
    lifetime: [0.4, 0.55], speed: [1.4, 2.4], size: [0.08, 0.12], bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [-1, 1.2, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.15, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1], [0.85, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.4]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'strike_sparks', phase: 'release', anchor: 'target', ...one, maxParticles: 40, space: 'world',
    lifetime: [0.35, 0.55], speed: [3.5, 5.5], size: [0.07, 0.1], bursts: [{ time: 0, count: 32 }],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [-2.2, 1.8, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: sparkG,
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Hold: the spark fountain sprays back and up, falls and skips on the ground; molten drips fall from the seam.
  {
    id: 'fountain', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 60, space: 'world',
    lifetime: [0.3, 0.5], speed: [2.4, 4.2], size: [0.055, 0.08], rate: 90, bursts: [],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [-1.9, 1.7, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: sparkG,
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  {
    id: 'drips', phase: 'hold', anchor: 'target', ...one, loop: true, maxParticles: 12, space: 'world',
    lifetime: [0.4, 0.55], speed: [0, 0.3], size: [0.06, 0.085], rate: 9, bursts: [],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [0, -0.4, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.7, lifetimeLoss: 0.5 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 1]]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Nozzle flare at the source: a small hard star that holds and flickers.
  {
    id: 'nozzle', phase: 'hold', anchor: 'source', ...one, loop: true, maxParticles: 4, rotation: [0, 60],
    lifetime: STEP + 0.01, size: [0.34, 0.42], rate: 12, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
  },
  // Off: the last sparks drop from the contact as the jet dies.
  {
    id: 'last_sparks', phase: 'dissipation', anchor: 'target', ...one, maxParticles: 12, space: 'world',
    lifetime: [0.3, 0.45], speed: [1.5, 2.5], size: [0.05, 0.07], bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.04 }, velocity: [-1, 0.6, 0], gravity: 9,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  },
];

export default defineEffect({
  id: 'beam/cutting',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_DIS + DIS,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'release', start: ANT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: T_DIS + DIS },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  lights: [{ id: 'cut_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 2.4], [1, 2.4]], range: 1.4 }],
});
