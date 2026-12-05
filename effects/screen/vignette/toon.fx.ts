// screen/vignette, toon (blood, neutral; basic): a full-view edge cue, played at the centre of the view and facing the
// camera. Intro: two flat ring bands snap in from outside the frame (overshoot, then settle): a dark outer band that
// fills every corner and a mid band round all four edges. Then the splat: round drops of the mid colour pop out of the
// band's inner edge at fixed places (lobes of the band) with a few loose satellite drops inside, each with a thin
// lighter lip on its inner side. Loop: twice per loop the bands beat inward (a heartbeat) and the drops splat again;
// blood drips run down from the upper lobes and flecks flick off the lower ones, neutral twinkles small clean sparks at
// the lobe tips. Outro: the bands let go outward and fade; the drops sag back.
//
// The two bands are mesh rings (only the band's own pixels are drawn), not filled quads: the old version stacked 3-4
// full-view ring quads and read 15.6 view areas of overdraw.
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

const INTRO = 0.25;
const LOOP_END = 2.05;
const END = 2.55;
/** Loop period: the bands and lobes are re-issued, with a beat, once per PERIOD (two per loop). */
const PERIOD = 0.9;
/** Dark outer band (m): past the corners even at the deepest beat. */
const DARK: [number, number] = [2.04, 3.6];
/** Mid band (m): reaches every edge of the view. */
const BODY: [number, number] = [1.7, 2.12];

/** Stands a flat (XZ) mesh up facing the camera, spun `yaw` degrees counter-clockwise from +X (3 o'clock). */
const stand = (yaw: number): [number, number, number] => [90, yaw, 0];
/** Samples the opaque middle of the disc mask (tile 5 of 4x4), so the whole mesh draws: only its geometry shapes it. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const mesh = (m: { procedural: 'ring'; inner: number; outer: number; segments: number }) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});
/** A unit ring (outer radius 1) scaled by `size` to the band [r0, r1]. */
const ringMesh = ([r0, r1]: [number, number]) => mesh({ procedural: 'ring', inner: r0 / r1, outer: 1, segments: 96 });

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  } as Emitter;
}

/** Heartbeat: each re-issued copy closes in a little and settles (the copy under it holds the old edge). */
const BEAT: [number, number][] = [[0, 1], [0.06, 0.95], [0.18, 0.99], [0.28, 1], [1, 1]];
/** One band: snaps in during the intro, re-issued every PERIOD in the loop, lets go in the outro. */
const band = (id: string, r: [number, number]): Emitter[] => {
  const base = { size: r[1], rotation3d: stand(0), ...ringMesh(r) };
  return [
    em({ id: `${id}_in`, phase: 'intro', lifetime: INTRO + 0.04, ...base, sizeOverLifetime: [[0, 1.35], [0.5, 0.95], [0.75, 1.01], [1, 1]] }),
    em({ id, phase: 'loop', loop: true, lifetime: PERIOD + 0.04, rate: 1 / PERIOD, ...base, sizeOverLifetime: BEAT }),
    em({ id: `${id}_off`, phase: 'outro', lifetime: 0.45, ...base, sizeOverLifetime: [[0, 1], [0.12, 0.96], [1, 1.35]] }),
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
/** Drop `i`: a carrier per beat for the lip (under) and one for the drop (over, order 1), each to its own centre. */
const drop = ([deg, r, d]: [number, number, number], i: number): Emitter[] =>
  ([[`lip${i}`, d, LIP * Math.min(1, d / 0.4), 0], [`drop${i}`, d, 0, 1]] as const).flatMap(([id, size, inward, order]) => [
    em({
      id: `${id}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry(at(deg, r, inward), CARRIER),
      bursts: [{ time: 0.01, count: 1 }, { time: PERIOD + 0.01, count: 1 }], subEmitters: [{ trigger: 'death', emitter: id }],
      render: disc(),
    }),
    sub({ id, lifetime: PERIOD + 0.04, size: quad(size), sizeOverLifetime: SPLAT, render: disc(order) }),
  ]);

/** Glint: a small near-white fleck on each big drop, up and in from its centre (a wet toon highlight). */
const GLINTS = DROPS.filter(([, , d]) => d > 0.4);
const glints: Emitter[] = GLINTS.flatMap(([deg, r, d], i) => {
  const [x, y] = at(deg, r, d * 0.22);
  return [
    em({
      id: `glint${i}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry([x - d * 0.12, y + d * 0.14, 0], CARRIER),
      bursts: [{ time: 0.06, count: 1 }, { time: PERIOD + 0.06, count: 1 }], subEmitters: [{ trigger: 'death', emitter: `glint${i}` }],
      render: disc(),
    }),
    sub({ id: `glint${i}`, lifetime: PERIOD - 0.03, size: quad(d * 0.17), sizeOverLifetime: [[0, 0.3], [0.08, 1.2], [0.16, 1], [0.85, 1], [1, 0.5]], render: disc(1) }),
  ];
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
  // Back to front: the dark corner band, the mid band, the drop lips, then (order 1) the drops and the small bits.
  ...band('dark', DARK),
  ...band('body', BODY),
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
  const off = (c: string) => bandsAt([[0, c, 1], [0.35, c, 0.6], [0.7, c, 0.25]]);
  const out: Record<string, Gradient> = {
    dark_in: flat(p[0]), dark: flat(p[0]), dark_off: off(p[0]),
    body_in: flat(p[1]), body: flat(p[1]), body_off: off(p[1]),
    drips: blood ? bandsAt([[0, p[2], 1], [0.7, p[1], 1]]) : flat(p[2], 0),
    flecks: blood ? bandsAt([[0, p[2], 1], [0.6, p[1], 1]]) : flat(p[2], 0),
    sparks: blood ? flat(p[4], 0) : bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[3], 0.5]]),
  };
  DROPS.forEach((_, i) => {
    out[`lip${i}`] = flat(p[blood ? 2 : 3]);
    out[`drop${i}`] = flat(p[1]);
    out[`lip${i}_go`] = flat(p[0], 0);
    out[`drop${i}_go`] = flat(p[0], 0);
  });
  GLINTS.forEach((_, i) => {
    out[`glint${i}_go`] = flat(p[0], 0);
    out[`glint${i}`] = flat(p[blood ? 3 : 4]);
  });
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
