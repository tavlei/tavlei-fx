// screen/vignette, toon (blood, neutral; basic): a full-view edge cue, played at the centre of the view and facing the
// camera. Three opaque stepped bands, darkest outward (a dark outer step that fills every corner, a mid step, a lighter
// inner step) frame the view; round drops of the mid colour sit on the inner edge with a few loose satellite drops
// inside, each with a thin lighter lip on its inner side. Intro: the bands close in from outside and the drops gather,
// in three fading-in steps (the mirror of the outro, so the first frame matches the last). Twice per loop the bands
// beat, the outer step breathes in over the mid step in two held steps, and the drops splat again; blood drips run down
// from the upper lobes and flecks flick off the lower ones, neutral twinkles small clean sparks at the lobe tips.
// Outro: the bands let go outward and the drops sag, both fading in three steps.
//
// The bands are mesh rings, edge to edge (only the band's own pixels are drawn, each once), not filled quads.
//
// Sized for the render rig (camera 6 m from the effect, 40 degree vertical fov, a square view: the view's half-height is
// 2.19 m, its corners 3.09 m from the centre). In a game, play it at a point on the camera's view axis at that distance
// (or scale it to the view). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (dark outline, mid body, near-white core). */
const RAMPS: Record<string, Palette> = {
  blood: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'],
  neutral: ['#141a26', '#2e4560', '#4f7aa6', '#9cc0e2', '#eef5fc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Intro (the bands close in from outside the view and the drops gather, in three steps: the mirror of the outro, so
 * the first sheet frame matches the last), the loop, then the outro. */
const INTRO = 0.42;
const LOOP_LEN = 1.95;
const LOOP_END = INTRO + LOOP_LEN;
const OUTRO = 0.6;
const END = LOOP_END + OUTRO;
/** Loop period: the drops are re-issued, with a beat, once per PERIOD (two per loop). */
const PERIOD = LOOP_LEN / 2;
/** Stepped vignette bands (m) [inner, outer radius], all opaque (a translucent step washes out to grey on a light
 * view): a lighter inner step, a mid step, a darkest outer step that fills every corner (corners at 3.09 m) even at its
 * deepest breath (4.1 x 0.86 = 3.5 m). Edge to edge at rest; the outer step draws last, so its breath closes over the
 * mid step. */
const BANDS: [id: string, r0: number, r1: number][] = [
  ['inner', 1.7, 2.08],
  ['mid', 2.08, 2.5],
  ['edge', 2.5, 4.1],
];

/** Stands a flat (XZ) mesh up facing the camera, spun `yaw` degrees counter-clockwise from +X (3 o'clock). */
const stand = (yaw: number): [number, number, number] => [90, yaw, 0];
/** Samples the opaque middle of the disc mask (tile 5 of 4x4), so the whole mesh draws: only its geometry shapes it. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const mesh = (m: { procedural: 'ring'; inner: number; outer: number; segments: number }) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});
/** A unit ring (outer radius 1) scaled by `size` to the band [r0, r1]. */
const ringMesh = (r0: number, r1: number) => mesh({ procedural: 'ring', inner: r0 / r1, outer: 1, segments: 96 });

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  } as Emitter;
}

/** Size keys in seconds over a life of `life` s. */
const secs = (life: number, keys: [number, number][]): [number, number][] => keys.map(([t, v]) => [Math.min(1, t / life), v]);
/** Heartbeat, twice per loop: the bands close in a little and settle. One band particle per loop cycle (no overlapping
 * copies, so the translucent steps never double up). */
const BAND_LIFE = LOOP_LEN + 0.04;
const beat = (t: number): [number, number][] => [[t, 1], [t + 0.06, 0.95], [t + 0.18, 0.99], [t + 0.28, 1]];
const BEAT = secs(BAND_LIFE, [...beat(0), ...beat(PERIOD), [BAND_LIFE, 1]]);
/** Breath of the outer step, on each beat: it snaps in a deep step over the mid step, holds, lets go half, holds, and
 * opens again (stepped: each step lands in about 0.03 s and holds for a sheet frame). */
const breath = (t: number): [number, number][] => [
  [t, 1], [t + 0.04, 0.86], [t + 0.33, 0.86], [t + 0.36, 0.93], [t + 0.6, 0.93], [t + 0.63, 1],
];
const BREATH = secs(BAND_LIFE, [...breath(0), ...breath(PERIOD), [BAND_LIFE, 1]]);
/** One band: closes in from outside over the intro in three steps, holds (beats) through the loop, then lets go outward
 * over the outro in three fading steps. */
const band = ([id, r0, r1]: (typeof BANDS)[number]): Emitter[] => {
  const base = { size: r1, rotation3d: stand(0), ...ringMesh(r0, r1) };
  return [
    em({ id: `${id}_in`, phase: 'intro', lifetime: INTRO, ...base, sizeOverLifetime: [[0, 1.25], [0.88, 0.97], [1, 1]] }),
    em({ id, phase: 'loop', loop: true, lifetime: BAND_LIFE, ...base, sizeOverLifetime: id === 'edge' ? BREATH : BEAT }),
    em({ id: `${id}_off`, phase: 'outro', lifetime: OUTRO, ...base, sizeOverLifetime: [[0, 1], [0.12, 0.97], [1, 1.25]] }),
  ];
};

/** The splat: round drops on the band's inner edge (a lobe of the band) and a few loose satellite drops inside the view.
 * [angle (deg, counter-clockwise from 3 o'clock), distance of the drop's centre from the view centre (m), drop
 * diameter (m)]. Big lobes at upper right, left and lower right, small ones between: an uneven splatter, not a gear. */
const DROPS: [number, number, number][] = [
  [40, 1.73, 0.74], [48, 1.24, 0.17], [74, 1.72, 0.3], [102, 1.73, 0.22], [128, 1.75, 0.48], [122, 1.38, 0.12],
  [163, 1.7, 0.82], [196, 1.72, 0.26], [233, 1.75, 0.46], [226, 1.36, 0.14], [262, 1.72, 0.24], [297, 1.72, 0.76],
  [306, 1.25, 0.19], [337, 1.72, 0.3], [10, 1.71, 0.2],
];
/** Lip: the lighter disc under each drop sits this much (m) further in, so it shows as a thin light crescent on the
 * drop's inner side only (its outer side hides under the drop and the band). */
const LIP = 0.07; // at a drop of 0.4 m and up; smaller drops shift in proportion
/** Drop life within a beat: splat out (squash past its size), settle, hold, then sag back into the band as the next one
 * lands (on stop, the last ones sag away). */
const SPLAT: [number, number][] = [[0, 0.55], [0.05, 1.14], [0.12, 0.95], [0.2, 1], [0.86, 1], [1, 0.62]];
/** The disc mask draws radius 0.9 of the half-quad: a drop of diameter d needs a quad of d / 0.9. */
const quad = (d: number) => d / 0.9;

/** Carrier life (s): an unseen disc that flies to a point and fires its sub emitters there (spec/src/bands.ts). */
const CARRIER = 0.05;
const at = (deg: number, r: number, inward = 0): [number, number, number] => {
  const a = (deg * Math.PI) / 180;
  return [(r - inward) * Math.cos(a), (r - inward) * Math.sin(a), 0];
};
/** Sub emitter: fires once per carrier death, where the carrier died. */
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};
const disc = (order = 0) => ({ mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });
/** On stop the splat does not vanish: a copy of every drop, lip and glint takes over and shrinks and fades in three
 * steps over the outro (full, then 0.6, then 0.28 alpha on frames 10-12 of the sheet), sagging into the band. */
const SAG: [number, number][] = [[0, 1], [0.3, 0.84], [0.65, 0.58], [1, 0.3]];
/** Intro: the mirror of SAG, the drops gather from small ghosts (the next beat splats them). */
const GATHER: [number, number][] = [[0, 0.3], [0.35, 0.58], [0.7, 0.84], [1, 1]];
/** A carrier to `pos` and its sub: in the loop one per beat, in the intro and the outro one at its start (the `_in` and
 * `_off` copies). */
const placed = (id: string, pos: [number, number, number], delay: number, s: Omit<Parameters<typeof em>[0], 'id' | 'phase' | 'lifetime'> & { lifetime: number }, order: number): Emitter[] => [
  em({
    id: `${id}_ingo`, phase: 'intro', lifetime: CARRIER, size: 0.01, velocity: carry(pos, CARRIER),
    bursts: [{ time: 0, count: 1 }], subEmitters: [{ trigger: 'death', emitter: `${id}_in` }], render: disc(),
  }),
  sub({ ...s, id: `${id}_in`, lifetime: INTRO - CARRIER, sizeOverLifetime: GATHER, render: disc(order) }),
  em({
    id: `${id}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry(pos, CARRIER),
    bursts: [{ time: delay, count: 1 }, { time: PERIOD + delay, count: 1 }], subEmitters: [{ trigger: 'death', emitter: id }],
    render: disc(),
  }),
  sub({ ...s, id, render: disc(order) }),
  em({
    id: `${id}_offgo`, phase: 'outro', lifetime: CARRIER, size: 0.01, velocity: carry(pos, CARRIER),
    bursts: [{ time: 0, count: 1 }], subEmitters: [{ trigger: 'death', emitter: `${id}_off` }], render: disc(),
  }),
  sub({ ...s, id: `${id}_off`, lifetime: OUTRO - CARRIER, sizeOverLifetime: SAG, render: disc(order) }),
];
/** Drop `i`: the lip (under) and the drop (over, order 1), each on its own carrier to its own centre. */
const drop = ([deg, r, d]: [number, number, number], i: number): Emitter[] => [
  ...placed(`lip${i}`, at(deg, r, LIP * Math.min(1, d / 0.4)), 0.01, { lifetime: PERIOD + 0.04, size: quad(d), sizeOverLifetime: SPLAT }, 0),
  ...placed(`drop${i}`, at(deg, r), 0.01, { lifetime: PERIOD + 0.04, size: quad(d), sizeOverLifetime: SPLAT }, 1),
];

/** Glint: a small near-white fleck on each big drop, up and in from its centre (a wet toon highlight). */
const GLINTS = DROPS.filter(([, , d]) => d > 0.4);
const glints: Emitter[] = GLINTS.flatMap(([deg, r, d], i) => {
  const [x, y] = at(deg, r, d * 0.22);
  return placed(`glint${i}`, [x - d * 0.12, y + d * 0.14, 0], 0.06, {
    lifetime: PERIOD - 0.03, size: quad(d * 0.17), sizeOverLifetime: [[0, 0.3], [0.08, 1.2], [0.16, 1], [0.85, 1], [1, 0.5]],
  }, 1);
});

/** The big lobes drip (blood) or twinkle (neutral) from their inner tip, between beats. */
const TIPS = DROPS.filter(([, r, d]) => r > 1.6 && d > 0.4);
const tipCarriers: Emitter[] = TIPS.map(([deg, r, d], i) =>
  em({
    id: `tip${i}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry(at(deg, r, d / 2 - 0.04), CARRIER),
    bursts: [0.2 + 0.11 * i, PERIOD + 0.2 + 0.11 * i].map((time) => ({ time: +time.toFixed(3), count: 1 })),
    subEmitters: [{ trigger: 'death', emitter: deg > 20 && deg < 200 ? 'drips' : 'flecks' }, { trigger: 'death', emitter: 'sparks' }],
    render: disc(),
  }),
);

const emitters: Emitter[] = [
  // Back to front: the three stepped bands, the drop lips, then (order 1) the drops and the small bits.
  ...BANDS.flatMap(band),
  ...DROPS.flatMap(drop),
  ...glints,
  ...tipCarriers,
  // Blood: drips run down from the upper lobes, droplets flick off the lower ones. Neutral: sparks at the lobe tips.
  sub({
    id: 'drips', lifetime: [0.55, 0.7], size: [0.13, 0.17], maxParticles: 12, velocity: [0, -0.3, 0], gravity: 1.6,
    sizeOverLifetime: [[0, 0.4], [0.15, 1], [0.7, 0.85], [1, 0.15]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  sub({
    id: 'flecks', lifetime: [0.3, 0.45], size: [0.07, 0.11], maxParticles: 24, speed: [0.4, 0.7], bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.02 }, sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.4]], render: disc(1),
  }),
  sub({
    id: 'sparks', lifetime: 0.35, size: [0.16, 0.22], maxParticles: 12, rotation: [0, 90],
    sizeOverLifetime: [[0, 0.2], [0.25, 1.2], [0.45, 1], [1, 0.2]], render: { ...disc(1), texture: 'star' },
  }),
];

const look = (p: Palette, blood: boolean): Record<string, Gradient> => {
  const flat = (c: string, a = 1) => bandsAt([[0, c, a]]);
  /** Outro fade in three steps (frames 10, 11, 12 of the sheet land in one each). */
  const off = (c: string, a = 1) => bandsAt([[0, c, a], [0.35, c, a * 0.6], [0.7, c, a * 0.28]]);
  /** Intro fade in three steps, the mirror of `off` (frame 1 of the sheet lands in the first). */
  const on = (c: string, a = 1) => bandsAt([[0, c, a * 0.28], [0.3, c, a * 0.6], [0.65, c, a]]);
  /** The loop copy and its `_in` and `_off` copies; the carriers draw nothing. */
  const pair = (id: string, c: string, lip = false) => {
    out[id] = flat(c);
    out[`${id}_in`] = lip ? bandsAt([[0, c, 0], [0.65, c, 1]]) : bandsAt([[0, c, 0.5], [0.3, c, 0.85], [0.65, c, 1]]);
    out[`${id}_ingo`] = flat(p[0], 0);
    // Drops shrink (SAG) more than they fade. The lip goes after the first step: a translucent lip under a translucent
    // drop would show as a second, offset disc.
    out[`${id}_off`] = lip ? bandsAt([[0, c, 1], [0.35, c, 0]]) : bandsAt([[0, c, 1], [0.35, c, 0.85], [0.7, c, 0.5]]);
    out[`${id}_go`] = flat(p[0], 0);
    out[`${id}_offgo`] = flat(p[0], 0);
  };
  const out: Record<string, Gradient> = {
    drips: blood ? bandsAt([[0, p[2], 1], [0.7, p[1], 1]]) : flat(p[2], 0),
    flecks: blood ? bandsAt([[0, p[2], 1], [0.6, p[1], 1]]) : flat(p[2], 0),
    sparks: blood ? flat(p[4], 0) : bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[3], 0.5]]),
  };
  // Opaque steps, darkest outward: inner a step up from the drops' colour, mid the drops' colour, the edge darker.
  const steps: Record<string, string> = blood
    ? { inner: '#951026', mid: p[1], edge: '#45060e' }
    : { inner: '#3d5c80', mid: p[1], edge: '#202f44' };
  for (const [id] of BANDS) {
    out[id] = flat(steps[id]!);
    out[`${id}_in`] = on(steps[id]!);
    out[`${id}_off`] = off(steps[id]!);
  }
  DROPS.forEach((_, i) => {
    pair(`lip${i}`, p[blood ? 2 : 3], true);
    pair(`drop${i}`, p[1]);
  });
  GLINTS.forEach((_, i) => pair(`glint${i}`, p[blood ? 3 : 4]));
  TIPS.forEach((_, i) => {
    out[`tip${i}_go`] = flat(p[0], 0);
  });
  return out;
};

const ELEMENTS = { blood: look(RAMPS.blood!, true), neutral: look(RAMPS.neutral!, false) };
const BASE = ELEMENTS.blood;

export default defineEffect({
  id: 'screen/vignette',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: { blood: { gradients: ELEMENTS.blood }, neutral: { gradients: ELEMENTS.neutral } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
