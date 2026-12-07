// teleport/vanish, toon (dark, neutral; basic): a puff of smoke hides the body and it is gone when the smoke thins;
// the arrive point plays the same puff, so leave and arrive read as one move. Anticipation: a dark-edged ring snaps
// shut on the body. Release (the leave): a near-white star pops over a dark backing star, a cloud of five lobed puffs
// pops out round the body with overshoot (each lobe a dark outline band under a mid band under a light inner band), a
// thin ring snaps out and a few sparks fly. A short trail of wisps and streaks runs from the leave to the arrive point,
// where the same ring pinches shut and the same star, cloud, ring and sparks pop on impact. Dissipation: each cloud
// thins from the inside out (the light inner band shrinks away first), steps down in value, drifts up and shrinks
// away. Flavour: dark adds a dark halo behind each cloud (inverted glow) and curling tendrils; neutral keeps only the
// clean sparks and rings. Small and low saturation (basic tier). Numbers are art, tuned by eye on the factory renders;
// none is a target.
//
// The lobes sit around the anchor, so each lobe is fired by an invisible carrier (`carry`) at its centre.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'dark' | 'neutral';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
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

type Anchor = 'source' | 'target';
type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'streak';
const R = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});

const T_LEAVE = 0.1;
const T_ARRIVE = 0.42;
const DUR = 1.35;
const CL = 0.04; // carrier life (two steps)

/** Lobes round the body centre, bottom-heavy so the cloud sits like smoke: x, y, size, rotation, delay, life. Outer
 * lobes thin first, the centre lobe last. */
const LOBES: [x: number, y: number, s: number, rot: number, delay: number, life: number][] = [
  [0, 0.08, 0.92, 10, 0, 0.8],
  [-0.36, -0.1, 0.66, 60, 0.01, 0.7],
  [0.37, -0.06, 0.64, 140, 0.02, 0.66],
  [-0.14, -0.34, 0.62, 100, 0.015, 0.74],
  [0.2, -0.32, 0.6, 320, 0.025, 0.68],
  [-0.24, 0.38, 0.56, 200, 0.03, 0.62],
  [0.22, 0.42, 0.52, 280, 0.04, 0.6],
];
/** Pop in with overshoot, hold, then thin and shrink away over several frames. */
const POP: [number, number][] = [[0, 0.2], [0.06, 1.25], [0.13, 0.92], [0.2, 1.03], [0.27, 1], [0.55, 0.94], [0.8, 0.6], [1, 0]];
/** The inner band thins first: the cloud empties from the inside. */
const INNER: [number, number][] = [[0, 0.2], [0.06, 1.25], [0.13, 0.92], [0.2, 1.03], [0.27, 1], [0.5, 0.85], [0.72, 0]];

/** One end of the jump: ring pinch, star pop, lobed cloud, ring snap, sparks and flavour. */
function end(el: El, pre: string, anchor: Anchor, pinchPhase: 'anticipation' | 'release', pinchAt: number, poofPhase: 'release' | 'impact'): Emitter[] {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.1);
  const m3 = mute(p[3], 0.05);
  const ol = p[0];
  const lobe = LOBES.flatMap(([x, y, s, rot, delay, life], i) => {
    const subs = [`${pre}_lobe${i}_ol`, `${pre}_lobe${i}`, `${pre}_lobe${i}_in`];
    return [
      em({
        id: `${pre}_lobe${i}_seed`, anchor, phase: poofPhase, lifetime: CL, size: 0.01, maxParticles: 1,
        bursts: [{ time: delay, count: 1 }], velocity: carry([x, y, 0], CL),
        subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: R('disc'),
      }),
      em({
        id: subs[0]!, sub: true, anchor, lifetime: life, size: s + 0.16, rotation: rot, velocity: [0, 0.3, 0],
        colorOverLifetime: bandsAt([[0, ol, 1], [0.55, ol, 0.85], [0.78, ol, 0.6]]), sizeOverLifetime: POP, render: R('puff', 1),
      }),
      em({
        id: subs[1]!, sub: true, anchor, lifetime: life, size: s, rotation: rot, velocity: [0, 0.3, 0],
        colorOverLifetime: bandsAt([[0, m3, 1], [0.1, m2, 1], [0.5, p[1], 0.95], [0.78, p[1], 0.7]]), sizeOverLifetime: POP, render: R('puff', 2),
      }),
      em({
        id: subs[2]!, sub: true, anchor, lifetime: life, size: s * 0.58, rotation: rot + 40, velocity: [0, 0.3, 0],
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.22, m3, 1], [0.5, m2, 1]]), sizeOverLifetime: INNER, render: R('puff', 3),
      }),
    ];
  });
  const pinch = (id: string, size: number, c: Gradient) => em({
    id, anchor, phase: pinchPhase, lifetime: 0.14, size, bursts: [{ time: pinchAt, count: 1 }], colorOverLifetime: c,
    sizeOverLifetime: [[0, 1.15], [0.7, 0.45], [1, 0.2]], render: R('ring_hard'),
  });
  const star = (id: string, size: number, c: Gradient, order: number) => em({
    id, anchor, phase: poofPhase, lifetime: 0.16, size, rotation: 15, colorOverLifetime: c,
    sizeOverLifetime: [[0, 0.4], [0.3, 1.25], [1, 0.5]], render: R('star', order),
  });
  const ring = (id: string, size: number, c: Gradient) => em({
    id, anchor, phase: poofPhase, lifetime: 0.2, size, bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: c,
    sizeOverLifetime: [[0, 0.3], [0.3, 1.05], [1, 1.2]], render: R('ring_hard'),
  });
  return [
    // Dark only: an inverted glow, a dark halo behind the cloud.
    em({
      id: `${pre}_fl_halo`, anchor, phase: poofPhase, lifetime: 0.6, size: 1.75, rotation: 30, velocity: [0, 0.2, 0],
      colorOverLifetime: only(el, 'dark', bandsAt([[0, p[0], 0.7], [0.5, p[0], 0.5], [0.8, p[0], 0.25]])),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.2, 1], [0.7, 0.9], [1, 0.3]], render: R('puff'),
    }),
    pinch(`${pre}_pinch_back`, 1.5, bandsAt([[0, ol, 1]])),
    pinch(`${pre}_pinch`, 1.38, bandsAt([[0, m2, 1], [0.5, m3, 1]])),
    ring(`${pre}_ring_back`, 1.74, bandsAt([[0, ol, 1], [0.5, ol, 0.7], [0.75, ol, 0.25]])),
    ring(`${pre}_ring`, 1.67, bandsAt([[0, p[4], 1], [0.25, m3, 1], [0.5, m2, 0.7], [0.75, m2, 0.25]])),
    ...lobe,
    star(`${pre}_star_back`, 1.15, bandsAt([[0, ol, 1], [0.6, p[1], 0.8]]), 4),
    star(`${pre}_star`, 0.92, bandsAt([[0, p[4], 1], [0.45, m3, 1]]), 5),
    em({
      id: `${pre}_sparks`, anchor, phase: poofPhase, lifetime: [0.3, 0.42], size: [0.07, 0.1], maxParticles: 8,
      bursts: [{ time: 0.03, count: 7 }], shape: { type: 'sphere', radius: 0.2 }, speed: [2.0, 2.8], velocity: [0, 0.6, 0], gravity: 2,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, m3, 1], [0.75, m2, 0.9]]), sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], render: R('disc', 5),
    }),
    // Dark only: tendrils curl up out of the thinning cloud.
    em({
      id: `${pre}_fl_tendrils`, anchor, phase: poofPhase, lifetime: [0.4, 0.5], size: [0.13, 0.17], maxParticles: 6,
      bursts: [{ time: 0.12, count: 5 }], shape: { type: 'sphere', radius: 0.4 }, speed: [0.3, 0.6], velocity: [0, 1.6, 0],
      noise: { strength: 1.4, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: only(el, 'dark', bandsAt([[0, m2, 1], [0.45, p[1], 1], [0.75, p[1], 0.6]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 0.9], [1, 0]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1, order: 5 },
    }),
  ];
}

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  return [
    ...end(el, 'out', 'source', 'anticipation', 0, 'release'),
    // The link: a few wisps and streaks run from the leave point toward the arrive point (x +2 m).
    em({
      id: 'link_wisps', phase: 'release', lifetime: [0.3, 0.36], size: [0.2, 0.26], maxParticles: 4, rotation: [0, 360],
      bursts: [{ time: 0.02, count: 2 }, { time: 0.07, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [5.2, 0.2, 0],
      colorOverLifetime: bandsAt([[0, mute(p[2], 0.3), 0.9], [0.5, p[1], 0.75], [0.8, p[1], 0.4]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.3]], render: R('puff'),
    }),
    em({
      id: 'link_streaks', phase: 'release', lifetime: [0.24, 0.3], size: [0.12, 0.16], maxParticles: 6,
      bursts: [{ time: 0.02, count: 3 }, { time: 0.06, count: 3 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [7, 0, 0],
      colorOverLifetime: bandsAt([[0, mute(p[3], 0.2), 1], [0.5, mute(p[2], 0.3), 1], [0.8, p[1], 0.7]]),
      sizeOverLifetime: [[0, 0.9], [0.4, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    ...end(el, 'in', 'target', 'release', T_ARRIVE - T_LEAVE - 0.13, 'impact'),
  ];
};

const ELS: El[] = ['dark', 'neutral'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'teleport/vanish',
  style: 'toon',
  taxonomy: { role: 'teleport', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_LEAVE },
    { name: 'release', start: T_LEAVE, end: T_ARRIVE },
    { name: 'impact', start: T_ARRIVE, end: T_ARRIVE + 0.18 },
    { name: 'dissipation', start: T_ARRIVE + 0.18, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('dark'),
});
