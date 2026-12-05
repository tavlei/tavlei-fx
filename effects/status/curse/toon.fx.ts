// status/curse, toon (dark; basic): a cursed unit. A rune floats above the head: one thin open purple wheel (no
// fill) round a six-spoke lilac rune and a pale eye in the middle. Intro: a bolt flies up out of the body and the
// rune's spokes stamp in white, pops past full size and settles, a hard ring snaps out and a puff of smoke rolls off the body.
// Loop: the rune breathes, a thin ring ripples out from it twice per period, greyed purple lobed smoke (less saturated than
// the rune) rises off the body toward it and small lilac motes drift down from it onto the unit. Outro (doom): the rune
// swells a little and pops into a six-ray burst no bigger than itself, a small ring and lobed puffs that drift away; the
// hold stays the main read, the pop never out-shines it. Basic tier: small, muted bands.
//
// The rune sits above the head: a launcher particle shot straight up stops at its apex (gravity) and dies there; its
// death spawns the rune parts (sub emitters) that hold still at that point. One held copy per loop period (seamless).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Dark ramp of taxonomy/element.yaml, dark to light. */
const D = ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'] as const;

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INK = D[1];
const BODY = mute(D[2], 0.2);
const HI = mute(D[3], 0.15);
const CORE = D[4];
/** Smoke sits well below the rune in saturation (outros and smoke lower than the primary): greyed purples. */
const SMOKE = [mute(D[2], 0.62), mute('#5a3a72', 0.6)] as const;

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s). */
const P = LOOP_END - INTRO;

/** Launcher: shot up at V, stopped by gravity G at its apex after LIFT seconds, ~0.95 m above the body centre. */
const LIFT = 0.05;
/** 2 * 1.4 / LIFT^2: the stepped (1/60 s) integration of three steps lands the apex at about 0.95 m. */
const G = (2 * 1.4) / (LIFT * LIFT);
const V = G * LIFT;
/** Held parts overlap their successor by this much, so no step shows a gap. */
const OVERLAP = 0.03;

const lift = (id: string, phase: 'intro' | 'loop' | 'outro', bursts: { time: number; count: number }[], subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 2, lifetime: LIFT, speed: 0, size: 0.01, rate: 0, bursts,
  shape: { type: 'point' }, space: 'world', velocity: [0, V, 0], gravity: G,
  colorOverLifetime: flat(INK, 0), sizeOverLifetime: [[0, 0], [1, 0]],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
});
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0,
  shape: { type: 'point' }, ...o,
});

type RunePart = { key: string; texture: 'ring_hard' | 'flash' | 'disc'; size: number; base: string; rotation?: number };
/** The rune: one thin open purple wheel (no outline band, so the inside stays open, never a coin or plate), an
 * outlined six-spoke rune (long spokes vertical), a pale eye. */
const RUNE: RunePart[] = [
  { key: 'wheel', texture: 'ring_hard', size: 0.82, base: BODY },
  { key: 'spokes_ink', texture: 'flash', size: 0.64, base: INK, rotation: 90 },
  { key: 'spokes', texture: 'flash', size: 0.55, base: HI, rotation: 90 },
  { key: 'eye', texture: 'disc', size: 0.15, base: CORE },
];
const runeSet = (prefix: string, lifetime: number, sizeCurve: Curve, colour: (base: string, key: string) => Gradient): Emitter[] =>
  RUNE.map((r) => sub({
    id: `${prefix}_${r.key}`, lifetime, size: r.size, rotation: r.rotation ?? 0, sizeOverLifetime: sizeCurve, colorOverLifetime: colour(r.base, r.key),
    render: { mode: 'billboard', texture: r.texture, blend: 'alpha', intensity: 1 },
  }));
const runeIds = (prefix: string) => RUNE.map((r) => `${prefix}_${r.key}`);

/** Stamp: the rune is white for the first frames (outline stays), pops past full size and settles. */
const STAMP: Curve = [[0, 0.3], [0.14, 1.55], [0.34, 0.88], [0.55, 1.04], [0.75, 1], [1, 1]];
const stampColour = (base: string, key: string): Gradient =>
  key.endsWith('_ink') ? flat(base) : key.endsWith('wheel') ? flat(base)
    : bandsAt([[0, CORE, 1], [0.3, key === 'eye' ? CORE : HI, 1], [0.45, base, 1]]);
/** Breath: two slow swells per loop period. */
const BREATH: Curve = [[0, 1], [0.25, 1.06], [0.5, 1], [0.75, 1.06], [1, 1]];
/** Doom: the rune swells and turns white, then is gone (the burst takes over). */
const SWELL: Curve = [[0, 1], [0.5, 1.06], [1, 1.12]];
const swellColour = (base: string, key: string): Gradient =>
  key.endsWith('_ink') ? flat(base) : bandsAt([[0, base, 1], [0.5, HI, 1]]);

const emitters: Emitter[] = [
  // Smoke: muted purple lobed puffs rise off the body toward the rune, swell and thin out (alpha, two flat bands).
  {
    id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.85, 1], speed: [0.05, 0.15],
    size: [0.24, 0.3], rate: 9, bursts: [], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.55, 0],
    rotation: [0, 360], noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.8], [0.55, SMOKE[1], 0.6], [0.85, SMOKE[1], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Intro: a puff of smoke rolls off the body as the curse lands.
  {
    id: 'smoke_in', phase: 'proc', anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.5, 0.6], speed: [0.7, 1],
    size: [0.26, 0.32], rate: 0, bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [0, 0.4, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.5, SMOKE[1], 0.6], [0.8, SMOKE[1], 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  // Launchers (invisible): intro stamp, the loop rune once per period, pulses twice per period, the doom.
  lift('lift_in', 'intro', [{ time: 0, count: 1 }], [...runeIds('stamp'), 'stamp_ring', 'stamp_sparks']),
  lift('lift', 'loop', [{ time: 0, count: 1 }], runeIds('rune')),
  lift('lift_pulse', 'loop', [{ time: 0.35, count: 1 }, { time: 0.35 + P / 2, count: 1 }], ['pulse']),
  lift('lift_motes', 'loop', [0.1, 0.5, 0.9, 1.3, 1.7].map((time) => ({ time, count: 1 })), ['motes']),
  lift('lift_out', 'outro', [{ time: 0, count: 1 }], [...runeIds('doom'), 'doom_ring', 'doom_burst_ink', 'doom_burst', 'doom_puffs', 'doom_sparks']),
  // Intro stamp.
  sub({
    id: 'stamp_ring', lifetime: 0.34, size: 1.7, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, HI, 0.9], [0.3, BODY, 0.75], [0.6, BODY, 0.5]]),
    sizeOverLifetime: [[0, 0.75], [0.35, 0.95], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  ...runeSet('stamp', INTRO + OVERLAP, STAMP, stampColour),
  sub({
    id: 'stamp_sparks', lifetime: [0.22, 0.3], size: [0.1, 0.13], maxParticles: 8, bursts: [{ time: 0, count: 6 }], speed: [2.2, 2.8],
    shape: { type: 'sphere', radius: 0.15 }, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.4, HI, 1], [0.75, BODY, 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Loop: the held rune and its pulse ring.
  sub({
    id: 'pulse', lifetime: 0.5, size: 1.1, maxParticles: 2,
    colorOverLifetime: bandsAt([[0, BODY, 0.75], [0.45, BODY, 0.5], [0.75, BODY, 0.25]]),
    sizeOverLifetime: [[0, 0.78], [1, 1.3]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  ...runeSet('rune', P + OVERLAP, BREATH, (base) => flat(base)),
  // Motes: small lilac stars drift down from the rune onto the unit.
  sub({
    id: 'motes', lifetime: [0.8, 1], size: [0.09, 0.12], maxParticles: 6, bursts: [{ time: 0, count: 2 }], speed: [0.1, 0.3],
    shape: { type: 'sphere', radius: 0.22 }, velocity: [0, -0.8, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, HI, 1], [0.55, BODY, 0.9], [0.85, BODY, 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.35, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Outro (doom): the rune swells white, then a ring, a six-ray burst, lobed puffs and stars.
  ...runeSet('doom', 0.08, SWELL, swellColour),
  sub({
    id: 'doom_puffs', lifetime: [0.45, 0.55], size: [0.22, 0.28], maxParticles: 8, bursts: [{ time: 0.07, count: 6 }], speed: [1.1, 1.5],
    shape: { type: 'sphere', radius: 0.1 }, rotation: [0, 360], gravity: -0.6,
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.8], [0.5, SMOKE[1], 0.55], [0.8, SMOKE[1], 0.25]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'doom_ring', lifetime: 0.32, size: 1.25, maxParticles: 1, bursts: [{ time: 0.07, count: 1 }],
    colorOverLifetime: bandsAt([[0, HI, 0.85], [0.3, BODY, 0.6], [0.65, BODY, 0.3]]),
    sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.05]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'doom_burst_ink', lifetime: 0.2, size: 1.0, maxParticles: 1, bursts: [{ time: 0.07, count: 1 }], rotation: 90,
    colorOverLifetime: bandsAt([[0, BODY, 1], [0.45, INK, 1], [0.75, INK, 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'doom_burst', lifetime: 0.2, size: 0.85, maxParticles: 1, bursts: [{ time: 0.07, count: 1 }], rotation: 90,
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.2, HI, 1], [0.5, BODY, 0.75]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  sub({
    id: 'doom_sparks', lifetime: [0.3, 0.4], size: [0.09, 0.12], maxParticles: 8, bursts: [{ time: 0.07, count: 6 }], speed: [2, 2.6],
    shape: { type: 'sphere', radius: 0.15 }, gravity: 2, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.35, HI, 1], [0.7, BODY, 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'status/curse',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: INTRO },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: { dark: { gradients: {} } },
  emitters,
});
