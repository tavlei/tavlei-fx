// movement/wall_run, toon (earth, wind; basic): four running steps along a wall. The wall is the plane through the
// anchor facing the camera (+z); the body runs along it toward +x, so each step lands a little further on and higher or
// lower than the last. Each step: a near-white kick mark pops on the wall with overshoot inside a dark rim (the
// brightest beat of the step), a capsule speed streak (dark band under a mid band) slides back along the wall behind
// the foot, and three lobed dust puffs (dark band under a mid band) kick off the wall back and down. Flavour: earth
// cracks the mark (a dark star) and knocks off a rock chip that hops back and drops; wind whirls a flat swirl crescent round the foot.
// Steps fade in turn, each mark steps down band by band and shrinks to a dot, the last step's puffs go last. Basic
// tier: small, low saturation, never over the body. Numbers are art, tuned by eye on the factory renders; none is a
// target.
//
// Each step is one invisible carrier (`carry`) that flies to the foot and fires the step's parts there on death; the
// puffs fly on fixed spokes, so each puff's two bands share one velocity and stay concentric. Each streak band has its
// own carrier to its `capsule` head, so the dark band shows on every side of the mid band.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'earth' | 'wind';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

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
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const crescent = (radius: number, width: number, deg: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
});
const sprite = (texture: 'disc' | 'puff' | 'star', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});

/** Near-white cream: only the kick mark reaches it, for its first frames. */
const HOT: Record<El, string> = { earth: '#fffbea', wind: '#fbfffe' };
const CL = 0.02; // carrier life (fires on the second step, so the first step shows on frame 1)
/** Steps: burst time, foot position on the wall. */
const STEPS: [number, Vec3][] = [
  [0, [-0.8, 1.02, 0]],
  [0.19, [-0.26, 0.84, 0]],
  [0.38, [0.28, 1.02, 0]],
  [0.57, [0.82, 0.84, 0]],
];
const DUR = 1.2;
const MARK_POP: [number, number][] = [[0, 0.4], [0.12, 1.3], [0.24, 0.92], [0.36, 1.02], [0.7, 0.85], [0.85, 0.5], [1, 0]];
const PUFF_POP: [number, number][] = [[0, 0.35], [0.14, 1.2], [0.28, 1], [0.6, 0.88], [0.85, 0.6], [1, 0.25]];
/** Three puffs per step: direction in the wall picture (x back, y down), speed scale, life, size. */
const SPOKES: [number, number, number, number, number][] = [
  [-1, 0.35, 1, 0.36, 0.24],
  [-0.75, -0.7, 0.9, 0.4, 0.27],
  [-0.1, -1, 0.75, 0.33, 0.21],
];
/** The streak: a capsule from just behind the foot back along the wall. Width per band. */
const STREAK_BACK = 0.11;
const STREAK = 0.06;

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.35);
  const m3 = mute(p[3], 0.25);
  const back = mute(p[1], 0.2);
  return STEPS.flatMap(([time, foot], i) => {
    const s = (id: string) => `${id}${i}`;
    const puffIds = SPOKES.flatMap((_, j) => [s(`puff${j}_back_`), s(`puff${j}_`)]);
    const parts = [...puffIds, ...['mark_back', 'mark', 'fl_crack', 'fl_chip_back', 'fl_chip', 'fl_swirl_back', 'fl_swirl'].map(s)];
    const puffs = SPOKES.flatMap(([dx, dy, k, life, size], j) => {
      const n = Math.hypot(dx, dy);
      const v: Vec3 = [(dx / n) * 0.95 * k - 0.35, (dy / n) * 0.95 * k - 0.15, 0.45];
      return ([['back', size + 0.07, 3], ['', size, 4]] as const).map(([band, sz, order]) => em({
        id: s(`puff${j}_${band ? 'back_' : ''}`), sub: true, lifetime: life, size: sz,
        rotation: i * 40 + j * 70, velocity: v,
        colorOverLifetime: band ? bandsAt([[0, back, 1]]) : bandsAt([[0, m3, 1], [0.35, m2, 1]]),
        sizeOverLifetime: PUFF_POP, render: sprite('puff', order),
      }));
    });
    // The streak slides back along the wall behind the foot; each band gets its own carrier to its capsule head.
    const dy = i % 2 ? 0.05 : -0.05;
    const a: Vec3 = [foot[0] - 0.08, foot[1] + dy, 0.01];
    const b: Vec3 = [foot[0] - 0.62, foot[1] + dy, 0.01];
    const streaks = ([['streak_back', STREAK_BACK, back, 1], ['streak', STREAK, m3, 2]] as const).flatMap(([id, w, c, order]) => {
      const cap = capsule(a, b, w, { drift: 1.4 });
      return [
        em({
          id: s(`${id}_seed`), phase: 'release', lifetime: CL, size: 0.01, bursts: [{ time: time + 0.02, count: 1 }],
          velocity: carry(cap.head, CL), subEmitters: [{ trigger: 'death', emitter: s(id) }], render: sprite('disc'),
        }),
        em({
          id: s(id), sub: true, lifetime: 0.3, size: w, velocity: cap.velocity,
          colorOverLifetime: id === 'streak' ? bandsAt([[0, c, 1], [0.4, m2, 1]]) : bandsAt([[0, c, 1]]),
          sizeOverLifetime: [[0, 1], [0.6, 0.9], [0.85, 0.6], [1, 0.2]],
          render: { mode: 'stretched', stretch: cap.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
        }),
      ];
    });
    return [
      em({
        id: s('seed'), phase: 'release', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
        velocity: carry(foot, CL), subEmitters: parts.map((emitter) => ({ trigger: 'death' as const, emitter })),
        render: sprite('disc'),
      }),
      ...streaks,
      ...puffs,
      // Core: the kick mark on the wall, a near-white disc with a scale pop inside a dark rim; steps down band by band.
      em({
        id: s('mark_back'), sub: true, lifetime: 0.34, size: 0.4,
        colorOverLifetime: bandsAt([[0, back, 1]]), sizeOverLifetime: MARK_POP, render: sprite('disc', 5),
      }),
      em({
        id: s('mark'), sub: true, lifetime: 0.34, size: 0.31,
        colorOverLifetime: bandsAt([[0, HOT[el], 1], [0.14, p[4], 1], [0.45, m3, 1], [0.72, m2, 1]]),
        sizeOverLifetime: MARK_POP, render: sprite('disc', 6),
      }),
      // Earth: the mark cracks (a dark star on the fill).
      em({
        id: s('fl_crack'), sub: true, lifetime: 0.3, size: 0.3, rotation: 15 + i * 33,
        colorOverLifetime: only(el, 'earth', bandsAt([[0, p[1], 1], [0.5, p[0], 1]])),
        sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [0.7, 0.9], [1, 0.2]], render: sprite('star', 7),
      }),
      // Earth: a rock chip knocked off the wall, hopping back and dropping (dark band under a mid band).
      ...([['fl_chip_back', 0.14, back, 3], ['fl_chip', 0.09, m2, 4]] as const).map(([id, sz, c, order]) => em({
        id: s(id), sub: true, lifetime: 0.32, size: sz, velocity: [-0.9, 1.3 - (i % 2) * 0.3, 0.6], gravity: 8,
        rotation: 20 + i * 45,
        colorOverLifetime: only(el, 'earth', bandsAt([[0, c, 1]])),
        sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.3, 1], [0.8, 0.9], [1, 0.4]], render: sprite('disc', order),
      })),
      // Wind: a flat swirl crescent whirls round the foot and opens out.
      ...([['fl_swirl_back', 0.11, back, 5], ['fl_swirl', 0.06, m3, 6]] as const).map(([id, w, c, order]) => em({
        id: s(id), sub: true, lifetime: 0.3, size: 1, textureSheet: FLAT, rotation3d: [90, 120 + i * 50, 0],
        colorOverLifetime: only(el, 'wind', id === 'fl_swirl' ? bandsAt([[0, c, 1], [0.4, m2, 1]]) : bandsAt([[0, c, 1]])),
        sizeOverLifetime: [[0, 0.45], [0.2, 1.15], [0.45, 1], [0.75, 1.12], [0.9, 0.8], [1, 0.3]],
        render: crescent(0.3, w, 150, order),
      })),
    ];
  });
};

const ELS: El[] = ['earth', 'wind'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/wall_run',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 7,
  phases: [
    { name: 'release', start: 0, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('earth'),
});
