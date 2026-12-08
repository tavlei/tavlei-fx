// status/shrink, toon, arcane: a unit shrunk small. Loop: flat hoops (violet outline, magenta body, pale pink core line)
// drop in wide round the body at waist and chest height, snap tight with a little overshoot, hold, then cinch shut to a
// point; the two heights take turns, so one hoop is always tightening. Small rune sparkles wink on the hoops. Proc (the
// shrink lands): a big pale pop ring snaps in hard onto the body over a near-white pop, a lilac puff squirts out round
// it and a few star sparks fly. Outro (it wears off): the reverse, a ring bursts outward, a smaller puff, motes.
// Basic tier: small, low saturation, two bold shapes (hoop, ring). Hoops ride unseen carriers (`carry`) to their height.
// Numbers are art, tuned by eye on the renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ramp of arcane, dark to light. */
const A = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'] as const;
/** Low-saturation lilac for the puffs (basic tier), light so it never reads as dirt. */
const LILAC = ['#e9dcf6', '#c9b2e4', '#a68cc8'] as const;
/** Deep violet for outlines (between the ramp's darkest two), so dark, mid and light steps all show, also desaturated. */
const INK = '#42209a';
const PUFF = ['#d6c2f0', '#a68cc8', '#7652b8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T0 = 0.2;
const LOOP_END = 2.0;
const END = 2.7;
const SEED = 0.05;
const LOOP_SPAN = LOOP_END - T0;
/** One hoop at a time: a hoop every BEAT, waist and chest in turn, each living one beat (wide to a point). BEAT is not
 * a multiple of the sheet's frame step, so every frame catches the cinch at another stage. */
const BEAT = 0.3;
/** A little past one beat, so the last hoop is a small point as the next one drops in wide (never a pair of hoops). */
const HOOP_LIFE = 1.2 * BEAT;
/** Beat offset in the loop: keeps the sheet's frames off the exact birth step. */
const OFF = 0.1;
const HEIGHTS = { lo: [0, -0.34, 0] as Vec3, hi: [0, 0.34, 0] as Vec3 };
/** The two hoops differ: the chest hoop is a little smaller and tilts the other way, so the beats alternate. */
const HOOP_SIZE = { lo: 1.08, hi: 0.86 } as const;
const TILT = { lo: [-7, 0, 5], hi: [8, 0, -6] } as const;
const beats = (offset: number) =>
  Array.from({ length: Math.round(LOOP_SPAN / (2 * BEAT)) }, (_, i) => ({ time: +(offset + i * 2 * BEAT).toFixed(4), count: 1 }));
const everyBeat = (offset: number) =>
  Array.from({ length: Math.round(LOOP_SPAN / BEAT) }, (_, i) => ({ time: +(offset + i * BEAT).toFixed(4), count: 1 }));

/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Hoop bands [inner, outer] (m at size 1): outline, body, core line. */
const HOOP = { o: [0.36, 0.47], b: [0.375, 0.455], c: [0.403, 0.427] } as const;
/** Drop in very wide (1.8x), snap in, a small bounce, then keep cinching tighter in steps until it closes to a point:
 * every frame catches hoops at clearly different sizes, all getting smaller. */
const CINCH: [number, number][] = [[0, 1.9], [0.16, 1.2], [0.24, 1.3], [0.34, 1.08], [0.55, 0.8], [0.72, 0.55], [0.88, 0.25], [1, 0]];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const subOf = (o: Parameters<typeof em>[0]): Emitter => em({ sub: true, bursts: [{ time: 0, count: 1 }], ...o });
/** An unseen carrier to `offset` from the unit centre that fires `subs` there on death. */
const carrier = (id: string, offset: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.001, maxParticles: 1, velocity: carry(offset, SEED), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  colorOverLifetime: bandsAt([[0, A[4], 0]]), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});

const BAND = { o: [INK, INK], b: [A[2], A[2]], c: [A[4], A[3]] } as const;
const hoop = (h: 'lo' | 'hi', k: 'o' | 'b' | 'c'): Emitter => subOf({
  id: `hoop_${h}_${k}`, lifetime: HOOP_LIFE, size: HOOP_SIZE[h], maxParticles: 3, textureSheet: FLAT, rotation3d: [...TILT[h]],
  // A near-white core line (the brightest thing on screen) on a magenta body that steps down to violet at the end, deep violet rim.
  colorOverLifetime: k === 'c'
    ? bandsAt([[0, BAND.c[0], 1]])
    : k === 'b' ? bandsAt([[0, BAND.b[0], 1], [0.8, A[1], 1]]) : bandsAt([[0, BAND.o[0], 1]]),
  sizeOverLifetime: CINCH,
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner: HOOP[k][0], outer: HOOP[k][1], segments: 48 }, texture: 'disc', blend: 'alpha',
    intensity: 1, cull: 'none' },
});

/** Camera-facing pop ring bands at size 1 (m): a violet rim under a pale band, thin, so a big ring stays a line. */
const POP = { o: [0.425, 0.5], b: [0.44, 0.486] } as const;
const POP_IN: [number, number][] = [[0, 2.1], [0.3, 0.8], [0.42, 0.95], [0.55, 0.88], [0.8, 0.8], [1, 0]];
/** Outro: the pale band dies first (shorter life, the same growth over its own time), leaving the thin violet rim to
 * step down and go before the last frame. */
const POP_OUT: [number, number][] = [[0, 0.5], [0.12, 1.1], [0.24, 1.18], [0.6, 1.08], [1, 0.8]];
const POP_OUT_CORE: [number, number][] = [[0, 0.5], [0.2, 1.1], [0.4, 1.18], [1, 1.1]];
const faceRing = (id: string, phase: 'proc' | 'outro', k: 'o' | 'b', color: Gradient, curve: [number, number][]): Emitter => em({
  id, phase, lifetime: phase === 'proc' ? 0.34 : k === 'b' ? 0.24 : 0.48, size: 1, maxParticles: 1, bursts: [{ time: 0, count: 1 }], rotation3d: [90, 0, 0], textureSheet: FLAT,
  colorOverLifetime: color, sizeOverLifetime: curve,
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner: POP[k][0], outer: POP[k][1], segments: 48 }, texture: 'disc', blend: 'alpha',
    intensity: 1, cull: 'none', order: 1 },
});

/** Press crescents: start PRESS_X out to each side, slide in at PRESS_V for PRESS_LIFE (bulge toward the body). */
const PRESS_X = 0.95;
const PRESS_V = 1.1;
const PRESS_LIFE = 1.2 * BEAT;
const PRESS_ROT = 90;

const emitters: Emitter[] = [
  // --- carriers (unseen) ---
  carrier('lo_seed', HEIGHTS.lo, ['hoop_lo_o', 'hoop_lo_b', 'hoop_lo_c', 'sparkle_lo'], { phase: 'loop', loop: true, maxParticles: 2, bursts: beats(OFF) }),
  carrier('hi_seed', HEIGHTS.hi, ['hoop_hi_o', 'hoop_hi_b', 'hoop_hi_c', 'sparkle_hi'], { phase: 'loop', loop: true, maxParticles: 2, bursts: beats(OFF + BEAT) }),

  ...(['l', 'r'] as const).map((side) =>
    carrier(`press_${side}_seed`, [side === 'l' ? -PRESS_X : PRESS_X, 0, 0], [`press_${side}`], { phase: 'loop', loop: true, maxParticles: 1, bursts: everyBeat(OFF) })),

  // --- visible layers, back to front ---
  em({
    // Proc: a lilac puff squirts out round the body as it shrinks (lobed puffs, flat bands, no soft fade).
    id: 'puff', phase: 'proc', lifetime: [0.42, 0.52], size: [0.24, 0.3], speed: [1.3, 1.7], maxParticles: 8, rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.2, 0], bursts: [{ time: 0.04, count: 7 }],
    colorOverLifetime: bandsAt([[0, PUFF[0], 1], [0.3, PUFF[1], 1], [0.65, PUFF[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.6, 0.95], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'end_puff', phase: 'outro', lifetime: [0.4, 0.46], size: [0.18, 0.22], speed: [1.0, 1.3], maxParticles: 6, rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.2, 0], bursts: [{ time: 0.04, count: 5 }],
    colorOverLifetime: bandsAt([[0, PUFF[1], 1], [0.45, PUFF[2], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Hoops: low height first (further down the screen), outline, body, core.
  ...(['lo', 'hi'] as const).flatMap((h) => (['o', 'b', 'c'] as const).map((k) => hoop(h, k))),
  ...(['lo', 'hi'] as const).map((h) => subOf({
    // Rune sparkles wink on the hoop as it snaps tight.
    id: `sparkle_${h}`, lifetime: [0.3, 0.36], size: [0.1, 0.15], maxParticles: 6, rotation: [-45, 45],
    shape: { type: 'circle', radius: 0.42 }, bursts: [{ time: 0.08, count: 2 }],
    colorOverLifetime: bandsAt([[0, A[3], 1], [0.4, A[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.3], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // Loop: a pair of crescents presses in from both sides every beat, bulge first, and shrinks as it lands (the inward cue).
  ...(['l', 'r'] as const).map((side) => subOf({
    id: `press_${side}`, lifetime: PRESS_LIFE, size: 0.34, maxParticles: 2, velocity: [side === 'l' ? PRESS_V : -PRESS_V, 0, 0],
    rotation: side === 'l' ? -PRESS_ROT : PRESS_ROT,
    colorOverLifetime: bandsAt([[0, A[2], 1], [0.55, A[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.18, 1.15], [0.3, 1], [0.75, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // Proc: the pop ring (a violet rim under a pale band) snaps in hard onto the body, overshoots, settles and cinches shut.
  faceRing('pop_line', 'proc', 'o', bandsAt([[0, INK, 1]]), POP_IN),
  faceRing('pop_ring', 'proc', 'b', bandsAt([[0, A[4], 1], [0.35, A[3], 1], [0.7, A[2], 1]]), POP_IN),
  em({
    // Proc: a deep violet rim under the pop, so the flash keeps an edge on light ground.
    id: 'pop_rim', phase: 'proc', lifetime: 0.16, size: 0.8, maxParticles: 1, bursts: [{ time: 0.08, count: 1 }],
    colorOverLifetime: bandsAt([[0, INK, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    // Proc: the near-white pop as the ring lands: the brightest frame.
    id: 'pop', phase: 'proc', lifetime: 0.16, size: 0.7, maxParticles: 1, bursts: [{ time: 0.08, count: 1 }],
    colorOverLifetime: bandsAt([[0, A[4], 1], [0.5, A[3], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Outro: the ring bursts back outward (the body returns to size), stepping down from pale to violet.
  faceRing('end_line', 'outro', 'o', bandsAt([[0, A[1], 1], [0.5, A[1], 0.7], [0.75, A[1], 0.4]]), POP_OUT),
  faceRing('end_ring', 'outro', 'b', bandsAt([[0, A[3], 1], [0.4, A[2], 1]]), POP_OUT_CORE),
  em({
    id: 'sparks', phase: 'proc', lifetime: [0.34, 0.44], size: [0.13, 0.17], speed: [1.8, 2.5], maxParticles: 12, rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.15 }, gravity: 2, bursts: [{ time: 0.08, count: 10 }],
    colorOverLifetime: bandsAt([[0, A[3], 1], [0.4, A[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'end_motes', phase: 'outro', lifetime: [0.34, 0.4], size: [0.08, 0.1], speed: [0.5, 0.7], maxParticles: 6, rotation: [-15, 15],
    shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.35, 0], bursts: [{ time: 0.1, count: 5 }],
    colorOverLifetime: bandsAt([[0, A[3], 1], [0.4, A[2], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.3, 1], [0.8, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

export default defineEffect({
  id: 'status/shrink',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: T0 },
    { name: 'loop', start: T0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: {} } },
  emitters,
  rigView: 'elevated',
});
