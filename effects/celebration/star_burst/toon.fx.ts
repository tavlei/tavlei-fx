// celebration/star_burst, toon (neutral and fire; damage tier): a party star burst. Launch (anticipation): a pellet
// with a dark backing disc shoots up from the ground, slows near the top and swells. Burst: where it dies, a four-point
// flash pops past full size over a dark backing star (the brightest thing, gone first), a fat ring snaps out one band
// lower, short spark streaks fly, and two shells of four-point stars fly out on fixed paths: big outer stars and small
// inner ones, each over its own dark backing star (same path, drawn one order lower) so it reads on both backgrounds.
// The stars scale-pop at birth, arc and fall under gravity, twinkle (a quick size flare and dip, out of step per star),
// cool one band and shrink away in steps at staggered times. Palette only changes per element. Numbers are art, tuned
// by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const PALETTES: Record<string, P> = {
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
};
const DEF = 'neutral';

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Launch: the pellet rises at `RISE` m/s, slowed by `PULL`, to its apex near 1.05 m at `FLIGHT`, and dies there. */
const FLIGHT = 0.27;
const RISE = 7.6;
const PULL = 28;
const END = 1.5;

type V3 = [number, number, number];
const em = (o: Omit<Layer, 'anchor' | 'loop' | 'maxParticles' | 'speed' | 'rate' | 'bursts' | 'shape' | 'space'> & Partial<Layer>): Layer => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'ring_hard' | 'streak', order: number, stretch?: number): Emitter['render'] =>
  ({ mode: stretch ? 'stretched' : 'billboard', ...(stretch ? { stretch } : {}), texture, blend: 'alpha', intensity: 1, ...(order ? { order } : {}) });

/** Deterministic jitter (LCG), so each star pair is fixed in the source and its two bands share one path. */
let s = 7;
const rnd = (a: number, b: number) => {
  s = (s * 1103515245 + 12345) % 2147483648;
  return a + (b - a) * (s / 2147483648);
};

type Star = { id: string; v: V3; life: number; size: number; rot: number; tw: number; gravity: number; pop: number };
/** A shell of `n` stars on a ring of directions in the view plane, with a little depth and an upward bias. */
function shell(name: string, n: number, o: { speed: [number, number]; life: [number, number]; size: number; turn: number; gravity: number; pop: number }): Star[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + o.turn + rnd(-0.25, 0.25)) / n) * Math.PI * 2;
    const sp = rnd(...o.speed);
    return {
      id: `${name}_${i}`,
      v: [Math.cos(a) * sp * 0.78, Math.sin(a) * sp * 0.75 + 1.1, rnd(-0.5, 0.5)] as V3,
      life: rnd(...o.life),
      size: o.size * rnd(0.85, 1.12),
      rot: rnd(-25, 25),
      tw: rnd(0.28, 0.4) + o.pop,
      gravity: o.gravity,
      pop: o.pop,
    };
  });
}

/** Size over life: scale pop at birth, one twinkle (flare and dip) at `tw` and a smaller one later, then a stepped
 * shrink at the end. Backing and face share it, so the outline stays around the face. */
const twinkle = (tw: number, pop: number): [number, number][] => [
  ...([
  ...(pop ? [[0, 0], [pop, 0], [pop + 0.001, 0.3]] as [number, number][] : [[0, 0.3]] as [number, number][]),
  [pop + 0.05, 1.4], [pop + 0.12, 1],
  [tw, 1], [tw + 0.04, 1.35], [tw + 0.09, 0.6], [tw + 0.15, 1],
  [tw + 0.3, 0.95], [tw + 0.33, 1.2], [tw + 0.37, 0.75], [tw + 0.42, 0.9],
  ] as [number, number][]).filter(([t]) => t < 0.82),
  [0.84, 0.85], [0.86, 0.55], [0.93, 0.5], [0.95, 0.25], [1, 0.2],
];
const BACK = 1.5;
function star(st: Star): Layer[] {
  const common = {
    sub: true, lifetime: st.life, velocity: st.v, gravity: st.gravity, rotation: [st.rot, st.rot] as [number, number],
    sizeOverLifetime: twinkle(st.tw, st.pop),
  };
  return [
    em({ id: `${st.id}_back`, ...common, size: st.size * BACK, render: sprite('star', 0),
      col: (p) => bandsAt(p === PALETTES.neutral ? [[0, p[0], 1]] : [[0, p[1], 1], [0.55, p[0], 1]]) }),
    em({ id: st.id, ...common, size: st.size, render: sprite('star', 1),
      col: (p) => bandsAt([[0, p[3], 1], [0.62, p[2], 1]]) }),
  ];
}
const STARS: Star[] = [
  ...shell('star', 14, { speed: [2.0, 2.5], life: [0.92, 1.1], size: 0.27, turn: 0, gravity: 3.2, pop: 0 }),
  ...shell('starlet', 10, { speed: [1.0, 1.4], life: [0.8, 1.0], size: 0.19, turn: 0.5, gravity: 2.6, pop: 0.2 }),
];

const BURST_SUBS = ['ring_back', 'ring', 'sparks', ...STARS.flatMap((st) => [`${st.id}_back`, st.id]), 'flash_back', 'flash']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));
const pellet = { phase: 'anticipation' as const, lifetime: FLIGHT, velocity: [0, RISE, 0] as V3, gravity: PULL,
  sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.7, 0.9], [0.88, 1.35], [1, 1.5]] as [number, number][] };

// Orders: 0 = dark backing bands and sparks, 1 = faces, 2 = flash backing, 3 = flash.
const layers: Layer[] = [
  // Launch pellet: a pale disc over a dark backing disc on one path; it slows at the top and swells (anticipation).
  em({ id: 'pellet_back', ...pellet, size: 0.26, render: sprite('disc', 0), col: (p) => bandsAt([[0, p[0], 1]]) }),
  em({ id: 'pellet', ...pellet, size: 0.16, subEmitters: BURST_SUBS, render: sprite('disc', 1),
    col: (p) => bandsAt([[0, p[3], 1], [0.7, p[4], 1]]) }),
  // Ring: snaps out fast with a dark outer band, one value band below the flash, steps darker and is gone second.
  em({ id: 'ring_back', sub: true, lifetime: 0.22, size: 1.78, render: sprite('ring_hard', 0),
    sizeOverLifetime: [[0, 0.25], [0.35, 0.92], [1, 1.08]],
    col: (p) => bandsAt([[0, p[1], 1], [0.6, p[0], 1]]) }),
  em({ id: 'ring', sub: true, lifetime: 0.22, size: 1.7, render: sprite('ring_hard', 1),
    sizeOverLifetime: [[0, 0.25], [0.35, 0.92], [1, 1.08]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]) }),
  // Sparks: short streaks flung out with the stars, gone before the stars cool.
  em({ id: 'sparks', sub: true, lifetime: [0.3, 0.45], size: [0.08, 0.1], maxParticles: 18, bursts: [{ time: 0, count: 14 }],
    speed: [3.2, 4.4], shape: { type: 'sphere', radius: 0.05 }, gravity: 3, render: sprite('streak', 0, 0.05),
    sizeOverLifetime: [[0, 1], [0.55, 0.85], [0.75, 0.5], [1, 0.1]],
    col: (p) => bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]) }),
  ...STARS.flatMap(star),
  // Burst flash: a four-point star popped past full size over a dark backing star; the brightest thing, gone first.
  em({ id: 'flash_back', sub: true, lifetime: 0.15, size: 1.6, rotation: [45, 45], render: sprite('star', 2),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.2], [0.5, 1], [1, 0.15]],
    col: (p) => bandsAt([[0, p[1], 1], [0.6, p[0], 1]]) }),
  em({ id: 'flash', sub: true, lifetime: 0.15, size: 1.25, render: sprite('star', 3),
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [0.5, 1], [1, 0.15]],
    col: (p) => bandsAt([[0, p[4], 1], [0.55, p[3], 1]]) }),
];

export default defineEffect({
  id: 'celebration/star_burst',
  style: 'toon',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: FLIGHT },
    { name: 'impact', start: FLIGHT, end: 0.6 },
    { name: 'linger', start: 0.6, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: DEF,
  elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: Object.fromEntries(layers.map((l) => [l.id, l.col(p)])) }])),
  emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[DEF]!) })) as Emitter[],
});
