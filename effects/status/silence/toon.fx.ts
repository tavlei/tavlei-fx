// status/silence, toon, arcane: a silenced unit. Loop: a muted mark hangs above the head: a "no" sign, a flat ring and
// a slash across it, each in three hard bands (violet outline, magenta body, pale pink core line), with tiny rune
// sparkles winking round it. Twice a second a thin ring ripples out of the mark,
// and muffled sound arcs try to get out of the mouth, ")" right and "(" left in turn: each grows out a little and is
// squeezed shut. Proc (the silence lands or is re-applied): a seal stamp: a big pale ring slams down onto the
// mark, a near-white pop, a ring wave, small lilac dust puffs squirt out sideways and rune sparks fly. Outro: a small
// seal stamp the other way: the mark flashes pale, swells and snaps shut, a last small ring and motes. Basic tier:
// small, low saturation. Distinct from status/sleep (lilac mist and Zzz) and status/charm (hearts).
//
// How things sit above the head: an unseen carrier flies from the unit centre to its point in SEED seconds (`carry`)
// and fires its death sub emitters there; one carrier alive per carrier emitter (with several alive the web renders
// fired death subs at other carriers' mid-flight positions). The steady mark is short overlapping particles whose
// linear fades sum to a constant (as in status/weaken). Numbers are art, tuned by eye on the renders; none is a target.
import { capsule, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ramp of arcane, dark to light. */
const A = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'] as const;
/** Low-saturation lilac for dust and arcs (basic tier), light so it never reads as dirt. */
const LILAC = ['#e9dcf6', '#c9b2e4', '#a68cc8'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const T0 = 0.2;
const LOOP_END = 2.0;
const END = 2.6;
const SEED = 0.05;
/** The mark's centre, above the head (from the unit centre). */
const MARK: Vec3 = [0, 1.12, 0];
/** Steady layers: a particle every PERIOD living LIFE; fades of (LIFE - PERIOD) at both ends sum to a constant. */
const PERIOD = 0.3;
const LIFE = 0.36;
const FADE = (LIFE - PERIOD) / LIFE;
const steady = (color: string, a = 1): Gradient => [
  { t: 0, color, a: 0 }, { t: FADE, color, a }, { t: 1 - FADE, color, a }, { t: 1, color, a: 0 },
];
const beats = (period: number, span = LOOP_END - T0) =>
  Array.from({ length: Math.round(span / period) }, (_, i) => ({ time: +(i * period).toFixed(4), count: 1 }));

/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Ring bands [inner, outer] (m) and the slash: band widths, from the lower right to the upper left inside the ring. */
const RING = { o: [0.205, 0.315], b: [0.223, 0.297], c: [0.251, 0.269] } as const;
const SLASH_W = { o: 0.13, b: 0.086, c: 0.03 } as const;
const SL = 0.26;
const slash = (w: number) => capsule([SL * 0.7071, -SL * 0.7071, 0], [-SL * 0.7071, SL * 0.7071, 0], w, { drift: 0.01, reach: 0 });
const SLASH_HEAD = slash(SLASH_W.o).head;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const subOf = (o: Parameters<typeof em>[0]): Emitter => em({ sub: true, bursts: [{ time: 0, count: 1 }], ...o });
/** An unseen carrier to `offset` from the unit centre that fires `subs` there on death. */
const carrier = (id: string, offset: Vec3, subs: string[], o: Partial<Emitter>): Emitter => em({
  id, lifetime: SEED, size: 0.001, maxParticles: 1, velocity: carry(offset, SEED), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  colorOverLifetime: bandsAt([[0, A[4], 0]]), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 }, ...o,
});
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const BAND = { o: A[1], b: A[2], c: A[3] } as const;
const ringSub = (k: 'o' | 'b' | 'c'): Emitter => subOf({
  id: `ring_${k}`, lifetime: LIFE, size: 1, rotation3d: [90, 0, 0], textureSheet: FLAT, colorOverLifetime: steady(BAND[k]),
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner: RING[k][0], outer: RING[k][1], segments: 40 }, texture: 'disc', blend: 'alpha',
    intensity: 1, cull: 'none', order: { o: 1, b: 2, c: 3 }[k] },
});
const slashSub = (k: 'o' | 'b' | 'c'): Emitter => {
  const s = slash(SLASH_W[k]);
  return subOf({
    id: `slash_${k}`, lifetime: LIFE, size: SLASH_W[k], velocity: s.velocity, textureSheet: FLAT, colorOverLifetime: steady(BAND[k]),
    render: { mode: 'stretched', stretch: +s.stretch.toFixed(3), texture: 'disc', blend: 'alpha', intensity: 1, order: { o: 4, b: 5, c: 6 }[k] },
  });
};

/** Muffled sound arcs from the mouth: a thin flat arc (crescent mesh, 70 degrees, round the mouth point) to the right,
 * then to the left, two per beat a few frames apart (")" then "))"); each grows out and is squeezed shut. */
const MOUTH: Vec3 = [0, 0.42, 0];
const ARC_BEATS = { r: [0, 0.6, 1.2], l: [0.3, 0.9, 1.5] } as const;
const hush: [number, number][] = [[0, 0.55], [0.15, 1.05], [0.5, 1.3], [0.68, 1.4], [0.8, 0.9], [1, 0]];
const arcSub = (side: 'r' | 'l'): Emitter => subOf({
  id: `arc_${side}`, lifetime: 0.5, size: 0.3, maxParticles: 4, rotation3d: [90, 0, side === 'r' ? 0 : 180], textureSheet: FLAT,
  bursts: [{ time: 0, count: 1 }, { time: 0.09, count: 1 }],
  colorOverLifetime: bandsAt([[0, A[3], 1], [0.15, A[2], 1], [0.7, LILAC[2], 1]]),
  sizeOverLifetime: hush,
  render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: 1, width: 0.3, arc: 90, segments: 16 }, texture: 'disc', blend: 'alpha',
    intensity: 1, cull: 'none' },
});

const emitters: Emitter[] = [
  // --- carriers (unseen) ---
  carrier('mark_seed', MARK, ['ring_o', 'ring_b', 'ring_c', 'runes'], { phase: 'loop', loop: true, bursts: beats(PERIOD) }),
  carrier('slash_seed', add(MARK, SLASH_HEAD), ['slash_o', 'slash_b', 'slash_c'], { phase: 'loop', loop: true, bursts: beats(PERIOD) }),
  carrier('ripple_seed', MARK, ['ripple'], { phase: 'loop', loop: true, bursts: beats(0.6) }),
  ...(['r', 'l'] as const).map((side) => carrier(`arc_${side}_seed`, MOUTH, [`arc_${side}`], { phase: 'loop', loop: true,
    bursts: ARC_BEATS[side].map((time) => ({ time, count: 1 })) })),
  carrier('stamp_seed', MARK, ['stamp_line', 'stamp', 'stamp_pop', 'stamp_wave', 'stamp_dust', 'stamp_sparks'], { phase: 'proc', bursts: [{ time: 0, count: 1 }] }),
  carrier('outro_seed', MARK, ['end_pop', 'end_ring', 'end_wave', 'end_motes'], { phase: 'outro', bursts: [{ time: 0, count: 1 }] }),

  // --- visible layers, back to front ---
  subOf({
    // Proc: lilac dust squirts out sideways from under the stamp (small lobed puffs, two flat bands).
    id: 'stamp_dust', lifetime: [0.4, 0.5], size: [0.17, 0.22], speed: [1.0, 1.4], maxParticles: 8, rotation: [0, 360],
    shape: { type: 'circle', radius: 0.25 }, gravity: 0.8, bursts: [{ time: 0.06, count: 6 }],
    colorOverLifetime: bandsAt([[0, LILAC[0], 0.9], [0.45, LILAC[1], 0.75], [0.75, LILAC[2], 0.45]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  subOf({
    // A thin ring ripples out of the mark twice a second, fading over three frames.
    id: 'ripple', lifetime: 0.3, size: 1, maxParticles: 2, rotation3d: [90, 0, 0], textureSheet: FLAT,
    colorOverLifetime: bandsAt([[0, A[3], 0.85], [0.4, A[2], 0.55], [0.7, A[2], 0.25]]),
    sizeOverLifetime: [[0, 1], [1, 1.55]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.315, outer: 0.34, segments: 40 }, texture: 'disc', blend: 'alpha',
      intensity: 1, cull: 'none' },
  }),
  subOf({
    // Proc: the ring wave of the stamp, wider and slower than the ripple.
    id: 'stamp_wave', lifetime: 0.36, size: 1.1, maxParticles: 1, bursts: [{ time: 0.06, count: 1 }],
    colorOverLifetime: bandsAt([[0, A[4], 1], [0.25, A[3], 0.85], [0.55, A[2], 0.55], [0.8, A[1], 0.3]]),
    sizeOverLifetime: [[0, 0.45], [0.3, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  subOf({
    id: 'end_wave', lifetime: 0.3, size: 0.7, maxParticles: 1, bursts: [{ time: 0.12, count: 1 }],
    colorOverLifetime: bandsAt([[0, A[3], 0.8], [0.4, A[2], 0.5], [0.75, A[1], 0.25]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // The mark: ring bands (orders 1-3), then the slash bands over them (orders 4-6).
  ringSub('o'), ringSub('b'), ringSub('c'),
  slashSub('o'), slashSub('b'), slashSub('c'),
  subOf({
    // Proc: the stamp's violet rim, a little wider than the stamp ring below (same timing), so it reads on light ground.
    id: 'stamp_line', lifetime: 0.3, size: 0.85, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, A[1], 1], [0.7, A[1], 0.6]]),
    sizeOverLifetime: [[0, 2.4], [0.25, 0.9], [0.4, 1.06], [0.55, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 7 },
  }),
  subOf({
    // Proc: the seal slams down: a big pale ring outline (violet rim under a pale face) shrinks hard onto the mark,
    // undershoots and is gone as the mark shows through.
    id: 'stamp', lifetime: 0.3, size: 0.76, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, A[4], 1], [0.35, A[3], 1], [0.7, A[2], 0.6]]),
    sizeOverLifetime: [[0, 2.4], [0.25, 0.9], [0.4, 1.06], [0.55, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 7 },
  }),
  subOf({
    // Proc: the near-white pop as the seal lands: the brightest frame.
    id: 'stamp_pop', lifetime: 0.12, size: 0.68, maxParticles: 1, bursts: [{ time: 0.06, count: 1 }],
    colorOverLifetime: bandsAt([[0, A[4], 0.95], [0.5, A[3], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 1]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 7 },
  }),
  subOf({
    // Outro: the mark flashes pale, swells and snaps shut (a disc over the fading mark).
    id: 'end_pop', lifetime: 0.24, size: 0.62, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, A[3], 0.9], [0.4, A[2], 0.85], [0.75, A[1], 0.7]]),
    sizeOverLifetime: [[0, 0.95], [0.35, 1.12], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 7 },
  }),
  subOf({
    id: 'end_ring', lifetime: 0.24, size: 0.74, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, A[4], 1], [0.4, A[3], 1]]),
    sizeOverLifetime: [[0, 0.95], [0.35, 1.12], [1, 0]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 7 },
  }),
  // Muffled sound arcs.
  arcSub('r'), arcSub('l'),
  subOf({
    // Tiny rune sparkles wink round the mark.
    id: 'runes', lifetime: [0.4, 0.5], size: [0.07, 0.09], maxParticles: 6, bursts: [{ time: 0, count: 1 }, { time: 0.15, count: 1 }], rotation: [-15, 15],
    shape: { type: 'sphere', radius: 0.42 }, velocity: [0, 0.15, 0],
    colorOverLifetime: bandsAt([[0, A[4], 1], [0.4, A[3], 1], [0.75, A[2], 1]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.3], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 },
  }),
  subOf({
    id: 'stamp_sparks', lifetime: [0.3, 0.4], size: [0.08, 0.11], speed: [1.8, 2.6], maxParticles: 8, rotation: [-20, 20],
    shape: { type: 'sphere', radius: 0.15 }, gravity: 2, bursts: [{ time: 0.06, count: 6 }],
    colorOverLifetime: bandsAt([[0, A[4], 1], [0.4, A[3], 1], [0.75, A[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 },
  }),
  subOf({
    id: 'end_motes', lifetime: [0.4, 0.5], size: [0.05, 0.07], speed: [0.3, 0.6], maxParticles: 4, rotation: [-15, 15],
    shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 0.4, 0], bursts: [{ time: 0.1, count: 3 }],
    colorOverLifetime: bandsAt([[0, A[3], 1], [0.5, LILAC[1], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 },
  }),
];

export default defineEffect({
  id: 'status/silence',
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
});
