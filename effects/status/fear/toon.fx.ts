// status/fear, toon (dark; basic): a terrified unit. Intro (scream): sound-wave crescents fly out to both sides,
// white first, sharp scream streaks burst out and two big trembling brackets snap in around the body. Loop: the
// brackets ")(" shake round the body (short jittered copies, so every frame they sit a little off: the shiver), small
// purple wisps curl up past them, faint sweat drops slip down between them and short tremble lines pop out around the
// head. Outro: the brackets and wisps keep going (no gap at the stop), one last smaller wave pair and the wisps flee.
// Basic tier: small, muted bands; no smoke blobs, no dark fills.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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

const BODY = mute(D[2], 0.2);
const HI = mute(D[3], 0.15);
const CORE = D[4];

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const crescent = { mode: 'billboard' as const, texture: 'crescent' as const, blend: 'alpha' as const, intensity: 1 };

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc (one flat colour). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A thin tapered arc round the body centre, turned to face the camera; `yaw` (deg about Y after the X turn) is the side
 * it sits on: 180 = left, 0 = right. */
const arc = (radius: number, width: number, span: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: span, segments: 24 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});
type Side = { key: 'l' | 'r'; yaw: number };
const SIDES: Side[] = [{ key: 'l', yaw: 180 }, { key: 'r', yaw: 0 }];

/** Shiver: short copies of a bracket arc, each a little off in place and angle, so the bracket trembles. */
const shiver = (s: Side, phase: 'intro' | 'loop' | 'outro', size: number, colour: Gradient, rate: number): Emitter => em({
  id: `shiver_${phase}_${s.key}`, phase, loop: phase === 'loop', lifetime: 0.12, size, rate, maxParticles: 4,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.07 }, space: 'local',
  rotation3d: [90, [s.yaw - 7, s.yaw + 7], 0], colorOverLifetime: colour, ...arc(0.62, 0.12, 95),
});
/** The bracket's lighter inner edge: the same arc in pale lilac, a little smaller and drawn first (under the bracket),
 * so only a thin pale lining shows on the body side: a 2-tone bracket. In the outro it comes back once the last wave
 * pair has left the brackets (the waves are the pale inner arcs until then; every mesh emitter is its own batch). */
const EDGE_BACK = 0.32;
const edge = (s: Side, phase: 'loop' | 'outro'): Emitter => em({
  id: `edge_${phase}_${s.key}`, phase, loop: phase === 'loop', lifetime: 0.12, size: 1.2, maxParticles: 4,
  ...(phase === 'loop'
    ? { rate: 14, bursts: [{ time: 0, count: 1 }] }
    : { rate: 0, bursts: Array.from({ length: 4 }, (_, i) => ({ time: EDGE_BACK + i / 14, count: 1 })) }),
  shape: { type: 'sphere', radius: 0.03 }, space: 'local',
  rotation3d: [90, [s.yaw - 4, s.yaw + 4], 0], colorOverLifetime: flat(HI), ...arc(0.62, 0.12, 95),
});

/** Scream waves: thin arcs on both sides spreading out from the body, staggered: ((( ))). */
const waves = (s: Side, phase: 'proc' | 'outro', times: number[], grow: number, first: string): Emitter => em({
  id: `wave_${phase}_${s.key}`, phase, lifetime: 0.32, size: 1, maxParticles: 4, bursts: times.map((time) => ({ time, count: 1 })),
  rotation3d: [90, s.yaw, 0], space: 'local',
  colorOverLifetime: bandsAt([[0, first, 1], [0.3, HI, 1], [0.6, BODY, 0.85], [0.85, BODY, 0.45]]),
  sizeOverLifetime: [[0, 0.9], [1, grow]], ...arc(0.7, 0.09, 80),
});

/** Wisps: small purple crescents curl up round the body, jittered by fast noise (the shiver in the air). */
const wisps = (phase: 'loop' | 'outro'): Emitter => em({
    id: phase === 'loop' ? 'wisps' : 'wisps_out', phase, loop: phase === 'loop', lifetime: [0.6, 0.75], size: [0.2, 0.27], rate: 7, maxParticles: 8,
    shape: { type: 'sphere', radius: 0.55 }, velocity: [0, 0.55, 0], rotation: [0, 360], speed: [0.1, 0.2],
    noise: { strength: 0.5, frequency: 3, scrollSpeed: 2, octaves: 1 },
    colorOverLifetime: bandsAt([[0, HI, 1], [0.3, BODY, 1], [0.7, BODY, 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.35, 1], [1, 0.4]], render: crescent,
});
/** Sweat: faint pale drops slip down between the brackets (a low-alpha secondary for the hold). */
const sweat = (phase: 'loop' | 'outro'): Emitter => em({
  id: phase === 'loop' ? 'sweat' : 'sweat_out', phase, loop: phase === 'loop', lifetime: [0.4, 0.5], size: [0.1, 0.13], rate: 9,
  maxParticles: 6, shape: { type: 'sphere', radius: 0.35 }, velocity: [0, -1.1, 0], speed: [0.05, 0.15],
  colorOverLifetime: bandsAt([[0, CORE, 0.9], [0.3, HI, 0.8], [0.7, HI, 0.45]]),
  sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0.7]],
  render: { mode: 'stretched', stretch: 0.17, texture: 'streak', blend: 'alpha', intensity: 1 },
});
/** Haze: big faint muted curls drifting up inside the brackets, the low-alpha layer of the hold. */
const HAZE = mute(D[2], 0.15);
const haze = (phase: 'loop' | 'outro'): Emitter => em({
  id: phase === 'loop' ? 'haze' : 'haze_out', phase, loop: phase === 'loop', lifetime: [0.8, 1], size: [0.42, 0.52], rate: 3.5,
  maxParticles: 4, bursts: phase === 'loop' ? [{ time: 0, count: 2 }] : [], shape: { type: 'sphere', radius: 0.35 },
  velocity: [0, 0.35, 0], rotation: [0, 360], speed: [0.05, 0.1],
  noise: { strength: 0.25, frequency: 2, scrollSpeed: 1, octaves: 1 },
  colorOverLifetime: bandsAt([[0, HAZE, 0.26], [0.6, HAZE, 0.15]]),
  sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.15]],
  render: crescent,
});

const emitters: Emitter[] = [
  haze('loop'),
  wisps('loop'),
  sweat('loop'),
  // Brackets: big and light in the scream, smaller and purple in the loop; they keep shaking through the outro (no
  // gap at the stop) while the last waves and the fleeing wisps play.
  ...SIDES.map((s) => shiver(s, 'intro', 1.6, bandsAt([[0, CORE, 1]]), 16)),
  ...SIDES.map((s) => edge(s, 'loop')),
  ...SIDES.map((s) => edge(s, 'outro')),
  ...SIDES.map((s) => shiver(s, 'loop', 1.3, flat(BODY), 14)),
  ...SIDES.map((s) => shiver(s, 'outro', 1.3, flat(BODY), 14)),
  haze('outro'),
  wisps('outro'),
  sweat('outro'),
  // Tremble lines: short strokes pop out round the head and are gone.
  em({
    id: 'tremble', phase: 'loop', loop: true, lifetime: [0.16, 0.2], size: [0.07, 0.08], rate: 10, maxParticles: 4, speed: [0.9, 1.1],
    shape: { type: 'sphere', radius: 0.75 },
    colorOverLifetime: bandsAt([[0, HI, 1], [0.55, BODY, 1]]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.17, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Scream (proc = the start flare): waves to both sides and sharp streaks.
  ...SIDES.map((s) => waves(s, 'proc', [0, 0.08, 0.16], 2.1, CORE)),
  em({
    id: 'scream', phase: 'proc', lifetime: [0.2, 0.26], size: [0.1, 0.12], speed: [3, 4], maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.35 },
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.35, HI, 1], [0.7, BODY, 0.8]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Outro: a last smaller wave pair and the wisps flee outward.
  ...SIDES.map((s) => waves(s, 'outro', [0, 0.1], 1.8, CORE)),
  em({
    id: 'flee', phase: 'outro', lifetime: [0.45, 0.55], size: [0.22, 0.28], speed: [1.6, 2.1], maxParticles: 10,
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.4 }, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, HI, 1], [0.3, BODY, 0.9], [0.65, BODY, 0.45]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.3]], render: crescent,
  }),
];

export default defineEffect({
  id: 'status/fear',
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
