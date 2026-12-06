// status/madness, toon, fire: a unit gone mad. Loop: a mad vortex spins above the head: three tapered fire arms
// (dark red inner band under an orange face) curl round a yellow eye whose red pupil darts about; the vortex turns in
// stepped 40-degree jumps (three arm states, five a second) and flicks sparks. Anger-vein marks (four red crescents
// bowed in to a point, the cartoon "throbbing vein") beat on the temples like a pulse, left and right in turn. A low red
// glow sits behind the vortex. Proc (the madness starts or is re-applied): a rage flare at the head: a cream six-ray
// flash, fat burst lines shooting up and out, a red ring that snaps out and fades over three frames, sparks. Outro: the
// vortex winds down (the arms shrink in stepped beats) into warm grey puffs. Basic tier: small, low saturation.
// Distinct from status/burn (licks over the whole body) and status/confuse: everything here sits on the head.
//
// Keep one carrier alive per carrier emitter: with several alive, the web renders fired death subs at other carriers'
// mid-flight positions (between the unit centre and the head).
// How things sit on the head: an unseen carrier flies from the unit centre to its point in SEED seconds (`carry`) and
// fires its death sub emitters there. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Fire ramp of taxonomy/element.yaml, dark to light. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
/** Vein reds: outline and face (a red, not the orange of the flame). */
const VEIN = ['#8e1c10', '#e0402a'] as const;
/** Warm, low-saturation smoke (light enough never to read as dirt). */
const SMOKE = ['#a39390', '#857674'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 1.8;
const END = 2.4;
const SEED = 0.05;
/** Top of the head, from the unit centre. */
const HEAD: Vec3 = [0, 0.8, 0];
/** Vein mark centres (temples) and their beat times. */
const VEINS: { id: string; at: Vec3; times: number[] }[] = [
  { id: 'l', at: [-0.36, 0.58, 0], times: [0, 0.9] },
  { id: 'r', at: [0.34, 0.74, 0], times: [0.45, 1.35] },
];
/** Vein pieces: offset from the mark centre (m), at the diagonals. */
const PIECE = 0.11;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const subOf = (o: Parameters<typeof em>[0]): Emitter => em({ sub: true, bursts: [{ time: 0, count: 1 }], ...o });
/** An unseen carrier to `offset` from the unit centre that fires `subs` there on death. */
const carrier = (id: string, offset: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.001, velocity: carry(offset, SEED), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  colorOverLifetime: bandsAt([[0, F[4], 0]]), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});

/** Glow carrier period (s): LOOP_END is four of them, so the streams run through the loop seam unbroken. */
const BEAT = LOOP_END / 4;
/** A sub stream: `perSecond` single bursts over one BEAT after its trigger. */
const stream = (perSecond: number) =>
  Array.from({ length: Math.round(BEAT * perSecond) }, (_, i) => ({ time: +(i / perSecond).toFixed(4), count: 1 }));

/** One vein piece band: a crescent at a diagonal of the mark, bowed in towards the centre. */
const PIECES = [45, 135, 225, 315];
const pulse: [number, number][] = [[0, 0.2], [0.07, 1.4], [0.15, 0.85], [0.24, 1.05], [0.32, 1], [0.48, 1], [0.54, 1.25], [0.62, 0.95], [0.7, 1], [0.9, 1], [1, 0]];
const piece = (v: string, k: number, band: 'o' | 'f'): Emitter => subOf({
  id: `vein_${v}${k}${band}`, lifetime: 0.86, size: band === 'o' ? 0.17 : 0.115, maxParticles: 2,
  rotation: PIECES[k]! + 90,
  colorOverLifetime: bandsAt(band === 'o' ? [[0, VEIN[0], 1]] : [[0, F[3], 1], [0.08, VEIN[1], 1]]),
  sizeOverLifetime: pulse,
  render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: band === 'o' ? 1 : 2 },
});
const rad = (deg: number) => (deg * Math.PI) / 180;

/** The vortex centre, above the head. */
const EYE: Vec3 = [HEAD[0], HEAD[1] + 0.28, HEAD[2]];
/** Vortex arms: crescent meshes (radius R, tapered width) on circles whose centres sit D from the eye, three arms
 * 120 degrees apart. The vortex shows one of three arm STATES at a time, each turned 40 degrees on (three-fold
 * symmetry, so three states make a full turn), for SPIN seconds. */
const ARM = { D: 0.08, R: 0.22, arc: 200, w: { o: 0.12, f: 0.07 } } as const;
const SPIN = 0.2;
const STATES = 3;
const armAngle = (k: number, s: number) => 120 * k + 40 * s;
const armAt = (k: number, s: number): Vec3 => {
  const a = rad(armAngle(k, s));
  return [EYE[0] + ARM.D * Math.cos(a), EYE[1] + ARM.D * Math.sin(a), EYE[2]];
};
const ARM_COLOR = { o: F[1], f: F[2] } as const;
/** One arm band of one state; `outro` arms wind down (stepped shrink) instead of holding. */
const armSub = (k: number, s: number, b: 'o' | 'f', outro = false): Emitter => subOf({
  id: `${outro ? 'o_' : ''}arm_${k}${s}${b}`, lifetime: outro ? 0.36 : SPIN + 1 / 60, size: 1, maxParticles: 2,
  rotation3d: [90, 90 + armAngle(k, s), 0],
  colorOverLifetime: bandsAt(outro ? [[0, ARM_COLOR[b], 1], [0.6, b === 'o' ? F[1] : F[1], 1]] : [[0, ARM_COLOR[b], 1]]),
  ...(outro ? { sizeOverLifetime: [[0, 1], [0.25, 1], [0.26, 0.72], [0.5, 0.72], [0.51, 0.42], [0.75, 0.42], [0.76, 0.15], [1, 0]] as [number, number][] } : {}),
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: ARM.R, width: ARM.w[b], arc: ARM.arc, segments: 20 }, texture: 'disc',
    blend: 'alpha', intensity: 1, cull: 'none', order: b === 'o' ? 1 : 2 },
});
const loopBursts = (s: number) =>
  Array.from({ length: Math.round(LOOP_END / (SPIN * STATES)) }, (_, n) => ({ time: +(s * SPIN + n * SPIN * STATES).toFixed(4), count: 1 }));
const ARMS = [0, 1, 2].flatMap((k) => [0, 1, 2].map((s) => ({ k, s })));

const emitters: Emitter[] = [
  // --- carriers (unseen) ---
  // One centre carrier every BEAT seconds: the glow, the eye and the sparks run for BEAT seconds at the vortex.
  carrier('eye_seed', EYE, ['glow', 'eye', 'pupil', 'sparks'], { phase: 'loop', loop: true, maxParticles: 1,
    bursts: [0, 1, 2, 3].map((i) => ({ time: i * BEAT, count: 1 })) }),
  // One carrier per arm and state, at the arm's circle centre; each state shows for SPIN seconds in turn.
  ...ARMS.map(({ k, s }) => carrier(`arm_seed_${k}${s}`, armAt(k, s), [`arm_${k}${s}o`, `arm_${k}${s}f`],
    { phase: 'loop', loop: true, maxParticles: 1, bursts: loopBursts(s) })),
  ...VEINS.flatMap((v) => PIECES.map((deg, k) => carrier(`vein_${v.id}${k}`,
    [v.at[0] + PIECE * Math.cos(rad(deg)), v.at[1] + PIECE * Math.sin(rad(deg)), 0], [`vein_${v.id}${k}o`, `vein_${v.id}${k}f`],
    { phase: 'loop', loop: true, maxParticles: 2, bursts: v.times.map((time) => ({ time, count: 1 })) }))),
  // Proc: the rage flare at the head.
  carrier('flare_seed', HEAD, ['flare_flash', 'flare_ring', 'flare_lines', 'flare_sparks'], { phase: 'proc', maxParticles: 1, bursts: [{ time: 0, count: 1 }] }),
  // Outro: the vortex winds down (next arm state, stepped shrink) into puffs.
  ...[0, 1, 2].map((k) => carrier(`o_arm_seed_${k}`, armAt(k, 0), [`o_arm_${k}0o`, `o_arm_${k}0f`],
    { phase: 'outro', maxParticles: 1, bursts: [{ time: 0, count: 1 }] })),
  carrier('outro_seed', EYE, ['o_eye', 'o_smoke'], { phase: 'outro', maxParticles: 1, bursts: [{ time: 0, count: 1 }] }),

  // --- visible layers, back to front ---
  subOf({
    // Low red glow behind the vortex: the only soft layer.
    id: 'glow', bursts: stream(6), lifetime: 0.5, size: [0.9, 1.0], maxParticles: 6,
    colorOverLifetime: [{ t: 0, color: F[1], a: 0 }, { t: 0.3, color: F[2], a: 0.12 }, { t: 0.7, color: F[2], a: 0.12 }, { t: 1, color: F[1], a: 0 }],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  }),
  subOf({
    id: 'o_smoke', bursts: [{ time: 0.1, count: 3 }, { time: 0.22, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, lifetime: [0.4, 0.5], size: [0.2, 0.26], maxParticles: 6, rotation: [0, 360], velocity: [0, 0.6, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.6, SMOKE[1], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
  }),
  subOf({
    // Proc: a red ring snaps out round the head and fades in steps over three frames.
    id: 'flare_ring', lifetime: 0.6, size: 1.5, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.2, F[2], 0.85], [0.45, F[1], 0.6], [0.7, F[1], 0.35]]),
    sizeOverLifetime: [[0, 0.25], [0.15, 0.95], [1, 1.25]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  subOf({
    // Proc: fat burst lines shoot up and out of the head (the rage burst), cream first.
    id: 'flare_lines', lifetime: [0.2, 0.26], size: [0.12, 0.15], speed: [3.2, 4.2], maxParticles: 12,
    shape: { type: 'cone', angle: 70, radius: 0.05 }, bursts: [{ time: 0, count: 9 }],
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.3, F[3], 1], [0.6, F[2], 1], [0.85, F[1], 1]]),
    sizeOverLifetime: [[0, 0.6], [0.15, 1.2], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Vortex arms: dark red bands (order 1) under orange faces (order 2).
  ...ARMS.map(({ k, s }) => armSub(k, s, 'o')),
  ...[0, 1, 2].map((k) => armSub(k, 0, 'o', true)),
  ...ARMS.map(({ k, s }) => armSub(k, s, 'f')),
  ...[0, 1, 2].map((k) => armSub(k, 0, 'f', true)),
  subOf({
    // The mad eye at the centre: a yellow disc (yellow, not cream, so it holds on a light ground; order 3) ...
    id: 'eye', bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }], lifetime: 0.26, size: 0.15, maxParticles: 3,
    colorOverLifetime: bandsAt([[0, F[3], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  subOf({
    id: 'o_eye', lifetime: 0.36, size: 0.15, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.3, F[3], 1]]),
    sizeOverLifetime: [[0, 1], [0.3, 1.2], [0.5, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  subOf({
    // ... and its red pupil, darting to a new spot ten times a second (order 4).
    id: 'pupil', bursts: Array.from({ length: 5 }, (_, i) => ({ time: +(i * 0.1).toFixed(4), count: 1 })), lifetime: 0.1, size: 0.065, maxParticles: 3,
    shape: { type: 'circle', radius: 0.03 },
    colorOverLifetime: bandsAt([[0, F[1], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
  }),
  subOf({
    // Proc: the cream six-ray flash on the head, the brightest frame of the effect.
    id: 'flare_flash', lifetime: 0.16, size: 1.0, maxParticles: 1, rotation: 12,
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.35, F[3], 1], [0.7, F[2], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 5 },
  }),
  // Anger veins: outline crescents (order 1) under the face crescents (order 2).
  ...VEINS.flatMap((v) => PIECES.map((_, k) => piece(v.id, k, 'o'))),
  ...VEINS.flatMap((v) => PIECES.map((_, k) => piece(v.id, k, 'f'))),
  subOf({
    // Sparks flung off the spinning arms.
    id: 'sparks', bursts: stream(7), lifetime: [0.4, 0.55], size: [0.06, 0.08], speed: [0.8, 1.2], maxParticles: 6, rotation: [-20, 20],
    shape: { type: 'circle', radius: 0.26 }, velocity: [0, 0.4, 0], gravity: 1.5,
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.35, F[3], 1], [0.7, F[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  subOf({
    id: 'flare_sparks', lifetime: [0.3, 0.42], size: [0.1, 0.13], speed: [2.2, 3], maxParticles: 10, rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.1 }, gravity: 3, bursts: [{ time: 0, count: 7 }],
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.4, F[3], 1], [0.75, F[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
];

export default defineEffect({
  id: 'status/madness',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // `soft` fades the puffs where they cut into the unit's head.
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters,
});
