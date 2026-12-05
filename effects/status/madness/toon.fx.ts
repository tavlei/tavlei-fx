// status/madness, toon, fire: a unit in a rage. Loop: a flame crown burns on top of the head (one tall tongue built from
// four hard bands: dark red outside, orange, yellow, a cream core low in it), flicking sparks and leaving sparse warm
// grey puffs; anger-vein marks (four red crescents bowed in to a point, the cartoon "throbbing vein") beat on the
// temples like a pulse, left and right in turn: each pops in with an overshoot, throbs once and snaps shut. A low red
// glow sits behind the crown. Proc (the rage starts or is re-applied): a rage flare at the head: a cream six-ray
// flash, fat burst lines shooting up and out, a red ring snapping out, the crown flaring tall, sparks. Outro: the crown
// gutters out into warm grey puffs. Basic tier: small, low saturation. Distinct from status/burn (licks over the whole
// body): everything here sits on the head.
//
// Keep one carrier alive per carrier emitter: with several alive, the web renders fired death subs at other carriers'
// mid-flight positions (between the unit centre and the head). So the crown is one carrier per BEAT whose sub emitters
// run their own burst streams at the head.
// How things sit on the head: an unseen carrier flies from the unit centre to the head in SEED seconds (`carry`) and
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

/** Crown carrier period (s): LOOP_END is four of them, so the streams run through the loop seam unbroken. */
const BEAT = LOOP_END / 4;
/** A sub stream: `perSecond` single bursts over one BEAT after its trigger. */
const stream = (perSecond: number) =>
  Array.from({ length: Math.round(BEAT * perSecond) }, (_, i) => ({ time: +(i / perSecond).toFixed(4), count: 1 }));

const flame = { material: 'flame', blend: 'alpha' as const, intensity: 1, texture: 'disc' as const };
/** A crown band: discs born at the head that rise, accelerate and shrink, stretched into a tongue. */
const band = (id: string, o: { life: number; size: [number, number]; v: number; g: number; stretch: number; colors: Gradient; order?: number; max: number; bursts: Emitter['bursts']; r: number }): Emitter =>
  subOf({
    id, bursts: o.bursts, shape: { type: 'sphere', radius: o.r }, lifetime: [o.life * 0.9, o.life], size: o.size, maxParticles: o.max, velocity: [0, o.v, 0], gravity: o.g,
    noise: { strength: 0.12, frequency: 1.4, scrollSpeed: 1, octaves: 1 },
    colorOverLifetime: o.colors, sizeOverLifetime: [[0, 0.75], [0.1, 1], [1, 0.08]],
    render: { mode: 'stretched', stretch: o.stretch, ...flame, ...(o.order ? { order: o.order } : {}) },
  });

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

const CROWN = ['c_outer', 'c_mid', 'c_inner', 'c_core'];

const emitters: Emitter[] = [
  // --- carriers (unseen) ---
  // One crown carrier every BEAT seconds; each fires the crown's sub streams, which run for BEAT seconds at the head.
  carrier('crown_seed', HEAD, ['glow', 'smoke', ...CROWN, 'sparks'], { phase: 'loop', loop: true, maxParticles: 1,
    bursts: [0, 1, 2, 3].map((i) => ({ time: i * BEAT, count: 1 })) }),
  ...VEINS.flatMap((v) => PIECES.map((deg, k) => carrier(`vein_${v.id}${k}`,
    [v.at[0] + PIECE * Math.cos(rad(deg)), v.at[1] + PIECE * Math.sin(rad(deg)), 0], [`vein_${v.id}${k}o`, `vein_${v.id}${k}f`],
    { phase: 'loop', loop: true, maxParticles: 2, bursts: v.times.map((time) => ({ time, count: 1 })) }))),
  // Proc: the rage flare at the head; the crown flares tall for a moment.
  carrier('flare_seed', HEAD, ['flare_flash', 'flare_ring', 'flare_lines', 'flare_sparks'], { phase: 'proc', maxParticles: 1, bursts: [{ time: 0, count: 1 }] }),
  carrier('flare_crown', HEAD, ['f_tongue'], { phase: 'proc', maxParticles: 1, bursts: [{ time: 0, count: 1 }] }),
  // Outro: the crown gutters (a few small dying tongues) into puffs.
  carrier('outro_seed', HEAD, ['o_tongue', 'o_smoke'], { phase: 'outro', maxParticles: 1, bursts: [{ time: 0, count: 1 }] }),

  // --- visible layers, back to front ---
  subOf({
    // Low red glow behind the crown: the only soft layer.
    id: 'glow', bursts: stream(6), lifetime: 0.5, size: [0.8, 0.9], maxParticles: 6,
    colorOverLifetime: [{ t: 0, color: F[1], a: 0 }, { t: 0.3, color: F[2], a: 0.14 }, { t: 0.7, color: F[2], a: 0.14 }, { t: 1, color: F[1], a: 0 }],
    sizeOverLifetime: [[0, 0.9], [0.5, 1.05], [1, 0.95]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
  }),
  subOf({
    // Sparse warm grey puffs above the crown: hidden inside the flame at first, then small lobed puffs drifting up.
    id: 'smoke', bursts: stream(3), shape: { type: 'sphere', radius: 0.08 }, lifetime: [0.75, 0.85], size: [0.16, 0.2], maxParticles: 4, rotation: [0, 360], velocity: [0, 0.85, 0],
    noise: { strength: 0.25, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.8], [0.7, SMOKE[1], 0.6]]),
    sizeOverLifetime: [[0, 0], [0.4, 0], [0.48, 0.9], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
  }),
  subOf({
    id: 'o_smoke', bursts: [{ time: 0.04, count: 3 }, { time: 0.16, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, lifetime: [0.5, 0.6], size: [0.22, 0.28], maxParticles: 6, rotation: [0, 360], velocity: [0, 0.7, 0],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.75], [0.6, SMOKE[1], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, material: 'smoke' },
  }),
  subOf({
    // Proc: a red ring snaps out round the head and fades over a few frames.
    id: 'flare_ring', lifetime: 0.32, size: 1.5, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, F[3], 1], [0.3, F[2], 0.8], [0.65, F[1], 0.4]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.95], [1, 1.15]],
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
  // Crown bands, outside in: dark red, orange, yellow, cream.
  band('c_outer', { bursts: stream(70), r: 0.12, life: 0.5, size: [0.3, 0.34], v: 0.5, g: -3.6, stretch: 0.13, max: 60, colors: bandsAt([[0, F[2], 1], [0.4, F[1], 1]]) }),
  band('f_tongue', { bursts: [{ time: 0, count: 8 }, { time: 0.06, count: 6 }, { time: 0.12, count: 4 }], r: 0.12, life: 0.45, size: [0.38, 0.44], v: 0.9, g: -3, stretch: 0.14, max: 20, colors: bandsAt([[0, F[4], 1], [0.2, F[3], 1], [0.45, F[2], 1], [0.75, F[1], 1]]) }),
  band('o_tongue', { bursts: [{ time: 0, count: 4 }, { time: 0.08, count: 3 }], r: 0.1, life: 0.35, size: [0.18, 0.22], v: 0.4, g: -2.5, stretch: 0.12, max: 8, colors: bandsAt([[0, F[2], 1], [0.4, F[1], 1]]) }),
  band('c_mid', { bursts: stream(60), r: 0.09, life: 0.4, size: [0.24, 0.27], v: 0.45, g: -3.4, stretch: 0.12, max: 48, colors: bandsAt([[0, F[2], 1]]) }),
  band('c_inner', { bursts: stream(55), r: 0.06, life: 0.3, size: [0.18, 0.2], v: 0.4, g: -3, stretch: 0.1, max: 32, colors: bandsAt([[0, F[3], 1]]) }),
  band('c_core', { bursts: stream(45), r: 0.04, life: 0.2, size: [0.13, 0.15], v: 0.35, g: -2.4, stretch: 0.08, max: 16, colors: bandsAt([[0, F[4], 1]]) }),
  subOf({
    // Proc: the cream six-ray flash on the head, the brightest frame of the effect.
    id: 'flare_flash', lifetime: 0.16, size: 1.0, maxParticles: 1, rotation: 12,
    colorOverLifetime: bandsAt([[0, F[4], 1], [0.35, F[3], 1], [0.7, F[2], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Anger veins: outline crescents (order 1) under the face crescents (order 2).
  ...VEINS.flatMap((v) => PIECES.map((_, k) => piece(v.id, k, 'o'))),
  ...VEINS.flatMap((v) => PIECES.map((_, k) => piece(v.id, k, 'f'))),
  subOf({
    // Sparks flicked off the crown.
    id: 'sparks', bursts: stream(7), lifetime: [0.4, 0.55], size: [0.06, 0.08], speed: [0.6, 1.1], maxParticles: 6, rotation: [-20, 20],
    shape: { type: 'cone', angle: 35, radius: 0.05 }, velocity: [0, 0.8, 0], gravity: 1.5,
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
    // Hard, unlit flame bands; `soft` fades them where they cut into the unit's head.
    flame: { nodes: [{ node: 'soft', distance: 0.15 }] },
    smoke: { nodes: [{ node: 'soft', distance: 0.3 }] },
  },
  emitters,
});
