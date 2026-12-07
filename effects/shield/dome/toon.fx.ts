// shield/dome, toon, arcane: a bubble barrier around a unit. It scale-pops in (0.6 -> 1.1 -> 1.0), holds as flat
// bands (dark outline, violet rim band, a bright rim line, one flat interior band, a flat crescent highlight), ripples when
// hit (proc) and breaks into flat shards that fall and shrink to nothing (outro).
// No dissolve anywhere and no light (its smooth ground pool is not toon; FXIR cannot offset a flat band down to the
// ground), critic round 2; the rim line is the brightest value. Numbers are art, tuned by eye on the
// render sheets (T17, rework, rework-b-toon-2). Critic round 3: a thin lighter fresnel band inside the rim band and a fainter,
// darker interior (a hemisphere, not a plate), a light latitude band rising over the shell once per loop, and a
// two-band ground contact disc under the bubble.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];
/** taxonomy/element.yaml neutral ramp: an explicit element, so the neutral render keeps its dark outline on light. */
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** `k` of the way from colour `a` to colour `b`. */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp: one flat band per entry, equal widths, no blending between bands (toon). */
function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0). */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Bubble radius (m). The unit stands at the effect point, so the lower half reaches the ground. */
const R = 0.95;


const materials = (p: Palette): Record<string, MaterialStack> => ({
  // Rim line: a camera-facing ring on the bubble's silhouette, two hard bands (the soft tail maps to black = no glow).
  rim: {
    nodes: [
      { node: 'ramp', input: 'alpha', gradient: [
          { t: 0, color: '#000000', a: 1 }, { t: 0.6, color: '#000000', a: 1 },
          { t: 0.6, color: mute(p[1], 0.2), a: 1 }, { t: 0.85, color: mute(p[1], 0.2), a: 1 },
          { t: 0.85, color: mute(p[2], 0.2), a: 1 }, { t: 1, color: mute(p[2], 0.2), a: 1 },
        ],
      },
      { node: 'emissive', intensity: 1.1 },
    ],
  },
  // Banded flash disc (hit point and break).
  banded: {
    nodes: [{ node: 'ramp', input: 'alpha', gradient: bands([['#000000', 1], [p[2], 1], [p[3], 1], [p[4], 1]]) }],
  },
});

/** `fill` is the interior band colour; neutral passes a darker one so the interior reads on a light ground too. */
const gradients = (p: Palette, fill = mix(p[0], p[1], 0.6), fillA = 0.26, fres = mute(p[3], 0.35), fresA = 0.5): Record<string, Gradient> => ({
  rim_in: flat(p[3], 1),
  rim: flat(p[3], 1),
  motes: bands([[p[3], 1], [p[2], 1], [mute(p[1], 0.2), 1]]),
  break_flash: bands([[p[4], 1], [p[3], 0.8], [p[3], 0.4]]),
  // Shards step down light pink -> violet -> deep violet as they fall and shrink.
  break_shards: bandsAt([[0, mute(p[3], 0.15), 1], [0.3, mute(p[2], 0.2), 1], [0.65, mute(p[1], 0.2), 1]]),
  // Flat bands (intro / loop / outro copies share a colour): dark outline, violet rim band, one flat interior band,
  // a flat light-pink crescent (one band, below the rim line's value). No light: the smooth ground glow is gone.
  ...trioGradients('rim_ol', flat(mute(p[0], 0.1), 1), flat(mute(p[0], 0.1), 1)),
  ...trioGradients('rim_band', flat(mute(p[1], 0.25), 1), flat(mute(p[1], 0.25), 1)),
  ...trioGradients('fill', flat(fill, fillA), flat(fill, fillA)),
  // Critic round 2: a thin lighter fresnel step inside the rim band (the interior fill is fainter), so the shell
  // reads as a hemisphere, not a plate.
  ...trioGradients('fres', flat(fres, fresA), flat(fres, fresA)),
  // Hold life: a latitude band that rises over the shell once per loop (thin, light).
  shimmer: flat(mute(p[3], 0.25), 0.75),
  // Ground contact: a dark outer ring with a lighter inner ring on the ground under the bubble.
  ...trioGradients('ground_ol', flat(mute(p[0], 0.1), 1), flat(mute(p[0], 0.1), 1)),
  ...trioGradients('ground', flat(mute(p[1], 0.3), 1), flat(mute(p[1], 0.3), 1)),
  ground_c_in: hidden, ground_c: hidden, ground_c_out: hidden, shimmer_c: hidden,
  ...trioGradients('shine', flat(mute(p[3], 0.3), 0.7), flat(mute(p[3], 0.3), 0.7)),
  hit_flash: bands([[p[4], 1], [p[3], 0.8]]),
  hit_ring: bands([[mute(p[2], 0.2), 1], [mute(p[2], 0.2), 0.8], [p[1], 0.5]]),
  hit_sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.7]]),
});

const flat = (color: string, a: number): Gradient => [{ t: 0, color, a }, { t: 1, color, a }];
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
function trioGradients(id: string, hold: Gradient, out: Gradient): Record<string, Gradient> {
  return { [`${id}_in`]: hold, [id]: hold, [`${id}_out`]: out };
}

const LOOP = { start: 0.45, end: 1.6 };
const END = 2.45;
/** Intro scale pop on every intro copy, over the intro (life LOOP.start + 0.03): ~0.6 on the first frame, 1.1 on the
 * second, settled at 1.0 when the loop copies take over. */
const POP: [number, number][] = [[0, 0.45], [0.2, 0.62], [0.55, 1.1], [0.72, 1.08], [0.92, 1], [1, 1]];

/** Flat alpha bands facing the camera (rot = roll): the rim outline (dark, just outside the silhouette), the violet rim
 * band, one flat interior band and a crescent highlight at the upper left. Loop copies are born back to back (BAND_STEP
 * apart, each living BAND_STEP plus one step, as a particle is drawn from the step after its birth), so semi-transparent
 * bands never visibly stack; the intro copy scale-pops in, the outro copy swells a touch and
 * steps out as the shards fly. */
const BAND_STEP = (LOOP.end - LOOP.start) / 5;
const STEP = 1 / 60 + 0.001;
const FLAT_BANDS: { id: string; mesh: Emitter['render']['mesh']; rot: number; order: number; out: number }[] = [
  { id: 'fill', mesh: { procedural: 'ring', inner: 0, outer: R * 0.95, segments: 64 }, rot: 0, order: -3, out: 0.2 },
  { id: 'rim_ol', mesh: { procedural: 'ring', inner: R * 0.985, outer: R * 1.06, segments: 64 }, rot: 0, order: -2, out: 0.2 },
  { id: 'rim_band', mesh: { procedural: 'ring', inner: R * 0.93, outer: R * 0.99, segments: 64 }, rot: 0, order: -1, out: 0.2 },
  { id: 'fres', mesh: { procedural: 'ring', inner: R * 0.86, outer: R * 0.93, segments: 64 }, rot: 0, order: -2, out: 0.2 },
  { id: 'shine', mesh: { procedural: 'crescent', radius: R * 0.78, width: R * 0.11, arc: 46, segments: 16 }, rot: 120, order: 1, out: 0.2 },
];
const flatBands = (): Emitter[] => FLAT_BANDS.flatMap(({ id, mesh, rot, order, out }): Emitter[] => {
  const base = {
    anchor: 'source' as const, speed: 0, size: 1, shape: { type: 'point' as const }, space: 'local' as const,
    colorOverLifetime: [], rotation3d: [90, rot, 0] as [number, number, number],
    // A held full-alpha cell of `disc` (the ring's uvs run round and across it): a flat solid fill.
    textureSheet: { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 },
    render: { mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
  };
  return [
    // Reaches a hair into the loop, as the loop's first burst lands a step after the phase starts.
    { ...base, id: `${id}_in`, phase: 'intro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: LOOP.start + 0.03, sizeOverLifetime: POP },
    { ...base, id, phase: 'loop', loop: true, maxParticles: 2, rate: 0,
      bursts: [0, 1, 2, 3, 4].map((k) => ({ time: k * BAND_STEP, count: 1 })), lifetime: BAND_STEP + STEP },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, maxParticles: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
      lifetime: out, sizeOverLifetime: [[0, 1], [0.3, 0.96], [1, 1.06]] },
  ];
});

/** Unseen carriers fly to a point and fire their sub emitters there on death (FXIR has no spawn offset). */
const CARRIER = 0.04;
const carrier = (id: string, phase: 'intro' | 'loop' | 'outro', times: number[], to: number, subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 2, rate: 0,
  bursts: times.map((time) => ({ time, count: 1 })), lifetime: CARRIER, speed: 0, size: 0.01,
  shape: { type: 'point' }, space: 'world', velocity: carry([0, to, 0], CARRIER), colorOverLifetime: [],
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const solidMesh = (mesh: Emitter['render']['mesh'], rot: [number, number, number], order: number) => ({
  anchor: 'source' as const, sub: true, speed: 0, size: 1, shape: { type: 'point' as const }, space: 'world' as const,
  colorOverLifetime: [], rotation3d: rot, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
  textureSheet: { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 },
  render: { mode: 'mesh' as const, mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order },
});

/** Ground contact (critic round 2): two flat discs on the ground under the bubble (the rig point stands 1 m up), a dark
 * outer band round a lighter violet one. Opaque, so the back-to-back copies never stack visibly. */
const GROUND_Y = -0.98;
const groundDisc = (id: string, r: number, order: number) => solidMesh({ procedural: 'ring', inner: 0, outer: r, segments: 48 }, [0, 0, 0], order);
const groundCopies = (suffix: string, life: number, sizeOverLifetime?: [number, number][]): Emitter[] =>
  ([['ground_ol', 0.82, -6], ['ground', 0.6, -5]] as const).map(([id, r, order]) => ({
    ...groundDisc(id, r, order), id: `${id}${suffix}`, loop: false, lifetime: life, ...(sizeOverLifetime ? { sizeOverLifetime } : {}),
  }));
const ground: Emitter[] = [
  carrier('ground_c_in', 'intro', [0], GROUND_Y, ['ground_ol_in', 'ground_in']),
  carrier('ground_c', 'loop', [0, 1, 2, 3, 4].map((k) => k * BAND_STEP), GROUND_Y, ['ground_ol', 'ground']),
  carrier('ground_c_out', 'outro', [0], GROUND_Y, ['ground_ol_out', 'ground_out']),
  ...groundCopies('_in', LOOP.start + 0.06, POP),
  ...groundCopies('', BAND_STEP + 0.04),
  ...groundCopies('_out', 0.34, [[0, 1], [0.35, 1], [1, 0]]),
];

/** Hold life (critic round 2): a thin light latitude band that rises over the shell once per loop. It is born at the
 * bottom (a carrier takes it there), tilted toward the camera so it reads as a ring round a hemisphere, and its size
 * follows the sphere's chord, so it grows out of the bottom point and shrinks into the top: no pop at either end. */
const SHIMMER_LIFE = LOOP.end - LOOP.start - 0.06;
const chord: [number, number][] = [0, 0.06, 0.15, 0.3, 0.5, 0.7, 0.85, 0.94, 1].map((u) => [u, Math.round(0.93 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * 1e3) / 1e3]);
const shimmer: Emitter[] = [
  carrier('shimmer_c', 'loop', [0], -R * 0.98, ['shimmer']),
  {
    ...solidMesh({ procedural: 'ring', inner: R * 0.83, outer: R * 0.97, segments: 64 }, [22, 0, 0], 0),
    id: 'shimmer', loop: false, lifetime: SHIMMER_LIFE, sizeOverLifetime: chord,
    velocity: [0, (2 * R * 0.98) / SHIMMER_LIFE, 0],
  },
];

const emitters: Emitter[] = [
  // Intro: the rim line pops in on the same scale curve as the flat bands.
  {
    id: 'rim_in', phase: 'intro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: LOOP.start + 0.03, speed: 0, size: (2 * R) / 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1, material: 'rim' },
  },
  {
    // The ring texture peaks at 0.8 of the half size: size = 2 * R / 0.8 puts the line on the silhouette. Back to back
    // burst copies (the rate copies left a one-frame gap).
    id: 'rim', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2,
    lifetime: BAND_STEP + STEP, speed: 0, size: (2 * R) / 0.8, rate: 0,
    bursts: [0, 1, 2, 3, 4].map((k) => ({ time: k * BAND_STEP, count: 1 })),
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1, material: 'rim' },
  },
  {
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.6, 0.9], speed: [0.05, 0.2], size: [0.06, 0.09], rate: 12, bursts: [],
    shape: { type: 'sphere', radius: R * 0.95 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0], [0.2, 1.3], [0.4, 1], [1, 0]],
    velocity: [0, 0.4, 0],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
  ...flatBands(),
  ...ground,
  ...shimmer,
  // Outro: the rim flashes and the bubble breaks into flat shards that fly out, fall and shrink to nothing.
  {
    id: 'break_flash', phase: 'outro', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.16, speed: 0, size: (2 * R) / 0.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.96], [0.4, 1.04], [1, 1.06]],
    render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.6, material: 'rim' },
  },
  {
    id: 'break_shards', phase: 'outro', anchor: 'source', loop: false, maxParticles: 40,
    lifetime: [0.7, 0.76], speed: [0.8, 1.4], size: [0.26, 0.36], rate: 0, bursts: [{ time: 0.1, count: 30 }],
    rotation3d: [[0, 360], [0, 360], [0, 360]],
    // The held full-alpha cell of `disc`: flat solid chips.
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 5 },
    shape: { type: 'sphere', radius: R * 0.95 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.08, 1], [0.35, 1], [1, 0]],
    gravity: 2.2,
    render: {
      mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: 0.45, radiusTop: 0, height: 1, segments: 3 },
      texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none',
    },
  },
  // Proc (hit): flash at the front of the shell, one ripple ring spreading to the rim, sparks that shrink away.
  {
    id: 'hit_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.12, speed: 0, size: 0.9, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'banded' },
  },
  {
    id: 'hit_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 4,
    lifetime: 0.28, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
    rotation3d: [90, 0, 0],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.45, 0.8], [1, 1]],
    render: {
      mode: 'mesh', mesh: { procedural: 'ring', inner: R * 0.88, outer: R, segments: 64 },
      texture: 'noise', blend: 'additive', intensity: 1,
    },
  },
  {
    id: 'hit_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: [0.3, 0.42], speed: [1.6, 2.6], size: [0.09, 0.13], rate: 0, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'cone', angle: 60, radius: 0.1 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  },
];

const arcane = gradients(ARCANE);
export default defineEffect({
  id: 'shield/dome',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'compound', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: LOOP.start },
    { name: 'loop', start: LOOP.start, end: LOOP.end },
    { name: 'outro', start: LOOP.end, end: END },
    { name: 'proc', start: 0, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: arcane }, neutral: { gradients: gradients(NEUTRAL, NEUTRAL[1], 0.3, NEUTRAL[2], 0.6) } },
  materials: materials(ARCANE),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: arcane[e.id]! })),
});
