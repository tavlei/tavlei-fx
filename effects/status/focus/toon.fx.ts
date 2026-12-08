// status/focus, toon (neutral; basic): a focused unit (buff). Loop: a calm thin halo ring (steel-blue band on a deep
// blue band) sits round the head and pulses once a beat; a cool steel focus ring pops in wide each beat and
// converges onto the halo, stepping out as it lands; two sharp near-white star glints (dark rim) pop at the eyes, one
// after the other, and a few small grey sparks drift up round the head. Proc (focus starts) and outro (focus ends):
// eight thin inward lines rush to the face and meet in a crisp click: one small pale star on a dark rim for about a
// frame and a few sparks; the start snaps a thin ring out, the end lets the halo step down and shrink away. Basic tier: small, low saturation, one cool accent on the focus ring only.
// Every part sits at the head: it is born where an unseen carrier, sent up from the body centre, dies
// (spec/src/bands.ts `carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml neutral ramp, dark to light. */
const P = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** The one cool accent (focus ring), dark to light. */
const A = ['#2c4660', '#6f9cc4', '#a9cdea'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = bandsAt([[0, P[2], 0]]);

/** The start flare's lines meet at CLICK; the loop starts there. */
const CLICK = 0.16;
const INTRO = CLICK;
const BEAT = 0.8;
const P_LOOP = 2 * BEAT;
const LOOP_END = INTRO + P_LOOP;
const END = LOOP_END + 0.75;

/** Head centre and eye height above the body centre (the source). */
const HEAD = 0.62;
const EYE = 0.6;
const CARRY = 0.05;

type Phase = 'intro' | 'loop' | 'outro' | 'proc';
/** An unseen carrier that flies from the source to `at` and fires `subs` there, at each of `times`. */
const carrier = (id: string, phase: Phase, at: Vec3, subs: string[], times: number[]): Emitter => ({
  id, phase, anchor: 'source', space: 'world', loop: phase === 'loop', maxParticles: 4, lifetime: CARRY, speed: 0,
  size: 0.05, rate: 0, bursts: times.map((time) => ({ time, count: 1 })), shape: { type: 'point' },
  velocity: carry(at, CARRY), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 4, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, ...o,
});
const bb = (texture: 'disc' | 'ring_hard' | 'star' | 'flash', order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const beats = (off: number) => Array.from({ length: Math.round(P_LOOP / BEAT) }, (_, k) => off + k * BEAT);

const FACE: Vec3 = [0, HEAD, 0.1];

/** Flat mesh colour: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A thin ring facing the camera (the procedural ring lies in XZ; turned upright). */
const ringMesh = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT, rotation3d: [90, 0, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 72 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
});
const R = 0.66;

// ---- Halo: a thin mid-grey ring on a dark band round the head, one copy per beat that lives one beat and breathes.
const BREATH: [number, number][] = [[0, 1], [0.12, 1.07], [0.3, 1], [1, 1]];
/** Halo outline: a darker steel than the accent ramp. */
const DEEP = '#1c2c3e';
const halo: Emitter[] = [
  carrier('halo_carrier', 'loop', FACE, ['halo_back', 'halo'], beats(0)),
  sub({ id: 'halo_back', lifetime: BEAT, size: 1, colorOverLifetime: bandsAt([[0, DEEP, 1]]), sizeOverLifetime: BREATH, ...ringMesh(R - 0.055, R + 0.055, 0) }),
  sub({ id: 'halo', lifetime: BEAT, size: 1, colorOverLifetime: bandsAt([[0, A[2], 1], [0.15, A[1], 1]]), sizeOverLifetime: BREATH, ...ringMesh(R - 0.03, R + 0.03, 0) }),
];

/** Outro: the halo holds a beat, then steps down in value and shrinks away, the outline going first. */
const HALO_OUT: [number, number][] = [[0, 1], [0.35, 1], [0.5, 0.85], [1, 0.55]];
halo.push(
  carrier('halo_out_carrier', 'outro', FACE, ['halo_out_back', 'halo_out'], [0]),
  sub({ id: 'halo_out_back', lifetime: 0.5, size: 1, colorOverLifetime: bandsAt([[0, DEEP, 1], [0.68, DEEP, 0]]), sizeOverLifetime: HALO_OUT, ...ringMesh(R - 0.055, R + 0.055, 0) }),
  sub({ id: 'halo_out', lifetime: 0.5, size: 1, colorOverLifetime: bandsAt([[0, A[1], 1], [0.4, A[0], 1], [0.7, P[1], 1]]), sizeOverLifetime: HALO_OUT, ...ringMesh(R - 0.03, R + 0.03, 0) }),
);

// ---- Focus ring: pops in wide, converges onto the halo and slides under it (accent band on a dark band, order -1).
const CONVERGE: [number, number][] = [[0, 1.3], [0.07, 2.0], [0.16, 1.85], [0.6, 1.25], [1, 1]];
const focus: Emitter[] = [
  carrier('focus_carrier', 'loop', FACE, ['focus_back', 'focus'], beats(0.2)),
  sub({ id: 'focus_back', lifetime: 0.6, size: 1, colorOverLifetime: bandsAt([[0, DEEP, 1]]), sizeOverLifetime: CONVERGE, ...ringMesh(R - 0.045, R + 0.045, -1) }),
  sub({
    id: 'focus', lifetime: 0.6, size: 1, colorOverLifetime: bandsAt([[0, A[2], 1]]),
    sizeOverLifetime: CONVERGE, ...ringMesh(R - 0.022, R + 0.022, -1),
  }),
];

// ---- Glints: sharp near-white stars on a dark rim at the eyes, popping one after the other each beat.
const EYES: Vec3[] = [[-0.19, EYE, 0.25], [0.19, EYE, 0.25]];
const GLINT_POP: [number, number][] = [[0, 0.4], [0.1, 1.35], [0.22, 1], [0.7, 0.9], [0.85, 0.55], [1, 0.2]];
const glints: Emitter[] = EYES.flatMap((at, e) => [
  carrier(`glint${e}_carrier`, 'loop', at, [`glint${e}_rim`, `glint${e}`], beats(0.2 + e * 0.12)),
  sub({
    id: `glint${e}_rim`, lifetime: 0.68, size: 0.5, rotation: e * 20,
    colorOverLifetime: bandsAt([[0, P[0], 1]]), sizeOverLifetime: GLINT_POP, render: bb('star', 2),
  }),
  sub({
    id: `glint${e}`, lifetime: 0.68, size: 0.28, rotation: e * 20,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.6, P[3], 1]]), sizeOverLifetime: GLINT_POP, render: bb('star', 3),
  }),
]);

// ---- Sparks: a few small grey stars drift up round the head.
const sparks: Emitter[] = [
  carrier('spark_carrier', 'loop', [0, HEAD - 0.1, 0.05], ['sparks'], [0.1, 0.5, 0.9, 1.3]),
  sub({
    id: 'sparks', maxParticles: 8, lifetime: [0.6, 0.75], size: [0.11, 0.14], bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.55 }, speed: [0.1, 0.25], velocity: [0, 0.55, 0], rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.5, P[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.3, 1], [0.8, 0.8], [1, 0]], render: bb('star', 1),
  }),
];

// ---- Flare (start: proc; end: outro): eight inward lines rush to the face and meet in a click.
const LINE_R = 1.3;
const LINE_STOP = 0.14;
const LINE_LIFE = 0.15;
const LINE_V = (LINE_R - LINE_STOP) / LINE_LIFE;
/** Snap ring: bursts out from the click; the dark band goes first, the pale band a frame later, thinning. */
const SNAP: [number, number][] = [[0, 0.3], [0.3, 1.25], [1, 1.7]];
const SNAP_CORE: [number, number][] = [[0, 0.3], [0.26, 1.25], [0.88, 1.7], [1, 1.76]];
const flare = (tag: string, phase: Phase, t0: number): Emitter[] => {
  const lines = Array.from({ length: 8 }, (_, i): Emitter[] => {
    const a = (i / 8) * 2 * Math.PI + Math.PI / 8;
    const dir: Vec3 = [Math.cos(a), Math.sin(a), 0];
    const at: Vec3 = [FACE[0] + LINE_R * dir[0], FACE[1] + LINE_R * dir[1], FACE[2]];
    const v: Vec3 = [-LINE_V * dir[0], -LINE_V * dir[1], 0];
    return [
      carrier(`${tag}_line${i}_carrier`, phase, at, [`${tag}_line${i}_back`, `${tag}_line${i}`], [t0]),
      sub({
        id: `${tag}_line${i}_back`, lifetime: LINE_LIFE, size: 0.1, velocity: v,
        colorOverLifetime: bandsAt([[0, P[1], 1]]), sizeOverLifetime: [[0, 1], [1, 0.8]],
        render: { mode: 'stretched', stretch: 0.075, texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
      sub({
        id: `${tag}_line${i}`, lifetime: LINE_LIFE, size: 0.055, velocity: v,
        colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[4], 1]]), sizeOverLifetime: [[0, 1], [1, 0.8]],
        render: { mode: 'stretched', stretch: 0.075, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
      }),
    ];
  }).flat();
  // The click: one small star (pale grey core on a dark rim) for about a frame, a few short sparks; the start also
  // snaps a thin ring out, the end leaves that to the halo stepping down.
  const snap = tag === 'start';
  const clickIds = [`${tag}_rim`, `${tag}_flash`, `${tag}_bits`, ...(snap ? [`${tag}_snap_back`, `${tag}_snap`] : [])];
  return [
    ...lines,
    carrier(`${tag}_click_carrier`, phase, FACE, clickIds, [t0 + LINE_LIFE - CARRY + 0.01]),
    sub({
      id: `${tag}_rim`, lifetime: 0.21, size: 0.5, rotation: 0,
      colorOverLifetime: bandsAt([[0, P[0], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.3], [0.3, 1], [0.75, 0.9], [1, 0.3]], render: bb('star', 3),
    }),
    sub({
      id: `${tag}_flash`, lifetime: 0.2, size: 0.32, rotation: 0,
      colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.3], [0.3, 1], [0.75, 0.9], [1, 0.25]], render: bb('star', 4),
    }),
    ...(snap ? [
      sub({
        id: `${tag}_snap_back`, lifetime: 0.3, size: 1, colorOverLifetime: bandsAt([[0, P[1], 1]]),
        sizeOverLifetime: SNAP, ...ringMesh(R - 0.042, R + 0.042, 0),
      }),
      sub({
        id: `${tag}_snap`, lifetime: 0.34, size: 1, colorOverLifetime: bandsAt([[0, P[3], 1], [0.3, P[2], 1], [0.6, P[1], 1]]),
        sizeOverLifetime: SNAP_CORE, ...ringMesh(R - 0.022, R + 0.022, 0),
      }),
    ] : []),
    sub({
      id: `${tag}_bits`, maxParticles: 6, lifetime: [0.18, 0.22], size: [0.08, 0.1], bursts: [{ time: 0, count: 4 }],
      shape: { type: 'sphere', radius: 0.15 }, speed: [1.4, 1.8], rotation: [0, 45],
      colorOverLifetime: bandsAt([[0, P[2], 1], [0.5, P[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.3], [0.4, 1], [1, 0]], render: bb('star', 2),
    }),
  ];
};

export default defineEffect({
  id: 'status/focus',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  // Draw order: focus ring under the halo (-1), halo (0), sparks (1), glints and bits (2-3), click flash (3-4).
  emitters: [...halo, ...focus, ...sparks, ...glints, ...flare('start', 'proc', 0), ...flare('end', 'outro', 0)],
});
