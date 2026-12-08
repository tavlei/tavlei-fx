// movement/hover, toon (lightning, wind; basic): a steady cushion of air under a floating unit. A flat banded hover pad
// (dark outline band, muted mid band, near-white inner band: the brightest value) sits at the feet and pumps with a
// small squash on every gust. Every 0.4 s a banded ring of air pops off the pad with overshoot and drops to the ground,
// widening as it falls; where it lands it slaps a flat ripple ring out along the floor and kicks four lobed dust puffs
// (dark band under a light band) that roll outward and shrink away. Flavour: lightning flickers short arc crescents
// round the pad and pops crackle stars on its rim; wind whirls swirl crescents round the pad and carries a few leaves
// down and away. Intro: the pad pops in with an overshoot over a prewarmed cycle; outro: a last swell, one last ring.
// Basic tier: small (pad about a unit's footprint), muted, all below the feet. Numbers are art, tuned by eye on the
// factory renders; none is a target.
//
// The rig plays a loop at the unit's middle-height point (y = 1), which here is the hovering unit's feet; the ground is
// 1 m below. Each falling ring is the carrier of its own ground hit: it dies at the floor and fires the ripple and the
// puffs there (death sub emitters), so every hit sits exactly under its ring.
import { carry, reachSteps, STEP } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'lightning' | 'wind';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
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
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
const HIDDEN = flat('#ffffff', 0);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringMesh = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
});
const arcMesh = (radius: number, width: number, deg: number, order: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
});
const sprite = (texture: 'puff' | 'star' | 'streak', order: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order,
});

const INTRO = 0.15;
const LOOP_END = 2.55;
const END = 2.7;
/** Loop period: every loop layer repeats a whole number of times per period, so frames one period apart match. */
const P = LOOP_END - INTRO;
/** One gust (falling ring) every GUST seconds: six per period. */
const GUST = P / 6;
/** Gust phase in the loop: the intro ring leaves at 0, the loop rings keep the 0.4 s cadence after it. */
const SHIFT = GUST - INTRO;
/** Pad radius (m): about a unit's footprint. */
const R = 0.42;
/** Feet to floor (m), less a hair so the ripple does not z-fight the ground. */
const DROP = 0.97;
/** Falling ring life; its speed lands it exactly on the floor on the step it dies. */
const FALL = 0.4;
/** Unseen carrier life (two steps). */
const CL = 0.04;
const FALL_V = -DROP / (reachSteps(FALL) * STEP);

/** Pad pump: a squash on every gust (6 per period), stepped back up with a small overshoot. */
const PUMP: Curve = [0, 1, 2, 3, 4, 5].flatMap((k): [number, number][] => [
  [k / 6, 1], [(k + 0.12) / 6, 0.9], [(k + 0.3) / 6, 1.07], [(k + 0.5) / 6, 1],
]).concat([[1, 1]]) as Curve;

type Colours = { ink: string; shade: string; mid: string; hi: string; core: string };
const colours = (p: Palette): Colours => ({
  ink: p[0], shade: mute(p[1], 0.25), mid: mute(p[2], 0.3), hi: mute(p[3], 0.15), core: p[4],
});

const build = (el: El): Emitter[] => {
  const c = colours(RAMPS[el]);

  // The pad: three concentric flat rings, each as intro (pop), loop (pump) and outro (shrink).
  const pad = (id: string, inner: number, outer: number, g: Gradient, order: number, out: number): Emitter[] => {
    const look = { ...ringMesh(inner, outer, order), colorOverLifetime: g, size: 1 };
    return [
      em({ ...look, id: `${id}_in`, phase: 'intro', lifetime: INTRO, bursts: [{ time: 0, count: 1 }],
        sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.55, 0.95], [0.75, 1], [1, 1]] }),
      em({ ...look, id, phase: 'loop', loop: true, lifetime: P, sizeOverLifetime: PUMP }),
      em({ ...look, id: `${id}_out`, phase: 'outro', lifetime: out, sizeOverLifetime: [[0, 1], [0.25, 1.15], [0.5, 0.8], [1, 0]] }),
    ];
  };

  // Ground hit of one falling ring: a flat ripple ring and four lobed dust puffs on fixed spokes (dark band under
  // a light band, same velocity, so they stay concentric). `turn` rotates the spokes per ring.
  const RIPPLE: Curve = [[0, 1.15], [0.2, 1.5], [0.5, 1.65], [1, 1.75]];
  const hit = (tag: string, turn: number): { ids: string[]; ems: Emitter[] } => {
    const ems: Emitter[] = [
      em({ id: `ripple_back_${tag}`, sub: true, lifetime: 0.3, size: 1, ...ringMesh(R * 0.87, R * 1.09, 3),
        colorOverLifetime: bandsAt([[0, c.ink, 0.6], [0.4, c.ink, 0.4], [0.7, c.ink, 0.2]]), sizeOverLifetime: RIPPLE }),
      em({ id: `ripple_${tag}`, sub: true, lifetime: 0.3, size: 1, ...ringMesh(R * 0.9, R * 1.06, 4),
        colorOverLifetime: bandsAt([[0, c.shade, 1], [0.4, c.shade, 0.7], [0.7, c.shade, 0.35]]), sizeOverLifetime: RIPPLE }),
    ];
    [0, 1, 2, 3].forEach((i) => {
      const a = ((turn + i * 90 + (i % 2) * 18) * Math.PI) / 180;
      const sp = 1.3 + (i % 2) * 0.25;
      const v: [number, number, number] = [Math.cos(a) * sp, 0.18 + (i % 2) * 0.08, Math.sin(a) * sp];
      const life = 0.36 + (i % 2) * 0.06;
      const s = 0.17 + (i % 2) * 0.03;
      const pop: Curve = [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.65, 0.8], [0.85, 0.45], [1, 0]];
      ems.push(
        em({ id: `dust_back_${tag}${i}`, sub: true, lifetime: life, size: s + 0.06, rotation: turn + i * 70, velocity: v,
          colorOverLifetime: bandsAt([[0, c.ink, 0.9], [0.5, c.ink, 0.7], [0.75, c.ink, 0.4]]), sizeOverLifetime: pop, render: sprite('puff', 1) }),
        em({ id: `dust_${tag}${i}`, sub: true, lifetime: life, size: s, rotation: turn + i * 70, velocity: v,
          colorOverLifetime: bandsAt([[0, c.hi, 1], [0.3, c.mid, 0.95], [0.6, c.shade, 0.8], [0.8, c.shade, 0.5]]), sizeOverLifetime: pop, render: sprite('puff', 2) }),
      );
    });
    return { ids: ems.map((e) => e.id), ems };
  };

  // A falling ring of air: dark under-band and a lighter top band, popped off the pad, widening as it drops.
  const FALL_SIZE: Curve = [[0, 0.6], [0.12, 1.15], [0.25, 1], [1, 1.45]];
  const gust = (tag: string, phase: 'intro' | 'loop' | 'outro', times: number[], turn: number, loop: boolean): Emitter[] => {
    const h = hit(tag, turn);
    const base = { phase, loop, maxParticles: 3, lifetime: FALL, size: 1, velocity: [0, FALL_V, 0] as [number, number, number],
      bursts: times.map((time) => ({ time, count: 1 })), sizeOverLifetime: FALL_SIZE };
    return [
      em({ ...base, id: `fall_back_${tag}`, ...ringMesh(R * 0.87, R * 1.09, 3),
        colorOverLifetime: bandsAt([[0, c.ink, 0.9], [0.5, c.ink, 0.7], [0.8, c.ink, 0.5]]) }),
      em({ ...base, id: `fall_${tag}`, ...ringMesh(R * 0.9, R * 1.06, 4),
        colorOverLifetime: bandsAt([[0, c.hi, 1], [0.2, c.mid, 1], [0.45, c.shade, 1]]),
        subEmitters: h.ids.map((emitter) => ({ trigger: 'death' as const, emitter })) }),
      ...h.ems,
    ];
  };

  const pre = hit('p', 20);
  return [
    // Pad, back to front: dark outline band, mid band, near-white inner band (the brightest).
    ...pad('pad_ink', R * 0.76, R * 1.08, flat(c.ink), 6, 0.36),
    ...pad('pad_mid', R * 0.8, R * 1.04, flat(c.mid), 7, 0.33),
    ...pad('pad_hi', R * 0.8, R * 0.9, flat(c.core), 8, 0.28),
    // Falling rings: two staggered sets (spokes turned 45 degrees), plus the first one in the intro.
    ...gust('a', 'loop', [0, 2, 4].map((k) => SHIFT + k * GUST), 0, true),
    ...gust('b', 'loop', [1, 3, 5].map((k) => SHIFT + k * GUST), 45, true),
    // Prewarm: the effect starts mid-cycle. An unseen carrier drops straight to the floor at once and fires a ground hit
    // there, while the first ring leaves the pad, so the first frame already holds the full stack (pad, falling ring,
    // ripple). The loop gusts are shifted so the last frame also sits mid-cycle.
    em({
      id: 'pre_seed', phase: 'intro', lifetime: CL, size: 0.01, velocity: carry([0, -DROP, 0], CL),
      subEmitters: pre.ids.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('puff', 1),
    }),
    ...pre.ems,
    ...gust('i', 'intro', [0], 20, false),
    // Flavour crescent pairs (dark band under a light one), one shared set: a new pair every 0.15 s, a quarter turn on
    // from the last. Wind: swirl lines whirling round the pad. Lightning: the same spots, but each arc shows for its
    // first steps only, so the arcs flicker and jump.
    ...[0, 1, 2, 3].flatMap((k): Emitter[] => {
      const base = {
        phase: 'loop' as const, loop: true, lifetime: 0.15, size: 1, maxParticles: 2, rotation3d: [0, 40 + k * 90, 0] as [number, number, number],
        bursts: [0, 1, 2, 3].map((j) => ({ time: j * 0.6 + k * 0.15, count: 1 })), sizeOverLifetime: [[0, 0.6], [0.25, 1.15], [0.5, 1], [1, 1.12]] as Curve,
      };
      const back = el === 'lightning'
        ? bandsAt([[0, c.shade, 1], [0.6, c.shade, 0]]) : bandsAt([[0, c.ink, 0.9], [0.55, c.ink, 0.65], [0.8, c.ink, 0.35]]);
      const front = el === 'lightning'
        ? bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.6, c.hi, 0]]) : bandsAt([[0, c.hi, 1], [0.4, c.mid, 0.9], [0.75, c.mid, 0.5]]);
      return [
        em({ ...base, id: `fl_arc_back${k}`, ...arcMesh(R * 1.35, 0.085, 90, 8), colorOverLifetime: back }),
        em({ ...base, id: `fl_arc${k}`, ...arcMesh(R * 1.35, 0.045, 84, 9), colorOverLifetime: front }),
      ];
    }),
    // Lightning: crackle stars pop on the pad rim.
    em({
      id: 'fl_sparks', phase: 'loop', loop: true, lifetime: [0.12, 0.18], size: [0.13, 0.18], maxParticles: 6, rate: 12, bursts: [],
      shape: { type: 'circle', radius: R * 1.1 }, speed: [0.3, 0.6], velocity: [0, -0.6, 0], rotation: [0, 90],
      colorOverLifetime: only(el, 'lightning', bandsAt([[0, c.core, 1], [0.35, c.mid, 1], [0.7, c.shade, 1]])),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.25], [0.45, 1], [1, 0.3]], render: sprite('star', 10),
    }),
    // Wind: leaves carried down and away by the draught.
    em({
      id: 'fl_leaves', phase: 'loop', loop: true, lifetime: [0.5, 0.6], size: [0.24, 0.3], maxParticles: 4, rate: 4, bursts: [],
      shape: { type: 'circle', radius: R * 1.2 }, speed: [0.25, 0.45], velocity: [0, -1.7, 0], rotation: [0, 360],
      noise: { strength: 0.5, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: only(el, 'wind', bandsAt([[0, c.mid, 1], [0.5, c.shade, 0.95], [0.8, c.shade, 0.5]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [1, 0.4]], render: sprite('streak', 9),
    }),
  ];
};

const ELS: El[] = ['lightning', 'wind'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/hover',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('lightning'),
  rigView: 'elevated',
});
