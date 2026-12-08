// dash/zigzag, toon (lightning, wind): a blink dash that hops from `from` to `to` in a sharp zigzag of quick hops.
// Anticipation: the body squashes into a small banded charge dot (dark rim, mid body) while speed lines snap inward,
// then pops. Travel: every ~0.05 s the dash lands on the next corner of the zigzag (up, down, up, down, target); the
// hop it just made appears as a flat toon stroke in three hard bands (dark outline, mid body, near-white core) with
// round joint caps, and a bright mark pops on the turn (lightning: a six-ray star on a dark backing star and crackle
// sparks; wind: a crescent swish over the turn and a couple of leaves blown off). Impact: on the target a white star
// on a dark backing star, a hard ring snaps out, short sparks (lightning) or a crescent swirl and leaves (wind).
// Dissipation: the strokes die oldest first in stepped cuts (core goes out, body darkens, width steps down, gone),
// with late crackles (lightning) or drifting leaves (wind) along the path. Basic tier: small, low saturation.
//
// Placement: every corner is where an unseen carrier dies (`carry`), and its sub emitters fire there: the stroke from
// the previous corner (`capsule` with flush ends, all bands on one axis), the caps and the turn marks. Every emitter is
// aimed (local +X at `to`); the zigzag is laid out for the rig span (2 m). Numbers are art, tuned by eye; none a target.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
const WIND: Palette = ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'];
type El = 'lightning' | 'wind';
const PAL: Record<El, Palette> = { lightning: LIGHTNING, wind: WIND };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A layer that only one element shows: its own bands there, fully transparent elsewhere. */
const only = (el: El, want: El, g: Gradient): Gradient => (el === want ? g : g.map((k) => ({ ...k, a: 0 })));

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};

/** Zigzag corners from the source (local, +X toward the target): up, down, up, down, then the target. */
const J: Vec3[] = [[0, 0, 0], [0.4, 0.36, 0], [0.8, -0.3, 0], [1.2, 0.36, 0], [1.6, -0.28, 0], [2, 0, 0]];
const LAST = J.length - 1;
const UP = [1, 3];
const DOWN = [2, 4];
const SPAWN = 0.05; // carrier flight: an unseen point flies from the source to its corner and fires there
const HOP = 0.045; // one hop per corner
const STROKE_LIFE = 0.5;
/** Stroke bands, outside in: [id, width, draw order]. */
const BANDS: [string, number, number][] = [['out', 0.17, 0], ['body', 0.115, 1], ['core', 0.048, 2]];
/** Untapered segments: one inner cell of a 4 x 4 sheet over `disc` is a flat fill, so a stretched quad is a hard bar. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Width: a fat pop on landing, hold, then two hard steps down and out. */
const STROKE_SIZE: [number, number][] = [[0, 1.6], [0.06, 1.6], [0.07, 1], [0.6, 1], [0.61, 0.62], [0.82, 0.62], [0.83, 0.3], [1, 0.3]];

const bandGrad = (el: El, band: string): Gradient => {
  const p = PAL[el];
  const flick = el === 'lightning';
  if (band === 'out') return bandsAt([[0, p[0], 1], [0.82, p[0], 0.7]]);
  if (band === 'body') return flick
    ? bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.22, p[3], 1], [0.3, p[1], 1]])
    : bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.5, p[1], 1]]);
  // Core: near white, cools a band, then goes out (lightning blinks off and on once on the way).
  return flick
    ? bandsAt([[0, p[4], 1], [0.2, p[4], 0], [0.27, p[3], 1], [0.55, p[3], 0]])
    : bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.6, p[3], 0]]);
};

const TURN_SUBS = ['turn_back', 'turn_flash', 'turn_star_back', 'turn_star', 'crackle', 'late_crackle', 'leaves', 'late_leaves'];

const build = (el: El): Emitter[] => {
  const p = PAL[el];
  const L = (g: Gradient) => only(el, 'lightning', g);
  const W = (g: Gradient) => only(el, 'wind', g);
  return [
    // ---- Anticipation: the body squashes into a banded dot (dark rim, mid fill, light core) and pops.
    ...([['charge_out', 0.4, p[0], p[0], 3], ['charge', 0.31, p[1], p[2], 4], ['charge_core', 0.15, p[3], p[4], 5]] as const).map(
      ([id, size, c0, c1, order]) => em({
        id, phase: 'anticipation', lifetime: 0.13, size, maxParticles: 1,
        colorOverLifetime: bandsAt([[0, c0, 1], [0.6, c1, 1]]),
        // grow, squash small, then overshoot as the dash leaves
        sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.55, 0.65], [0.7, 1.45], [0.86, 1.45], [0.87, 0.6], [1, 0.6]],
        render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
      })),
    // Speed lines snap inward to the body.
    em({
      id: 'gather', phase: 'anticipation', lifetime: [0.09, 0.11], size: [0.04, 0.055], speed: -5, maxParticles: 10,
      bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.55 },
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.4, p[2], 1], [0.75, p[3], 1]]),
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
    }),
    // ---- Travel: carriers, one per corner, fire the stroke that just landed there, its caps and the turn marks.
    ...J.map((at, j) => em({
      id: `hop${j}`, phase: 'travel', lifetime: SPAWN, size: 0.01, maxParticles: 1, bursts: [{ time: j * HOP, count: 1 }],
      velocity: carry(at, SPAWN),
      subEmitters: [
        ...(j > 0 ? BANDS.map(([band]) => `seg${j - 1}_${band}`) : []),
        ...BANDS.map(([band]) => `cap_${band}`),
        ...(j > 0 && j < LAST ? TURN_SUBS : []),
        ...(UP.includes(j) ? ['gust_up'] : DOWN.includes(j) ? ['gust_dn'] : []),
        ...(j === 0 ? ['launch_back', 'launch'] : []),
        ...(j === LAST ? ['leaves', 'late_leaves', 'late_crackle'] : []),
      ].map((emitter) => ({ trigger: 'death' as const, emitter })),
      colorOverLifetime: bandsAt([[0, p[2], 0]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
    })),
    // Strokes: three flat bars per hop that span exactly the previous corner to this one (flush ends).
    ...J.slice(1).flatMap((_, j) => BANDS.map(([band, width, order]) => {
      const bar = capsule(J[j]!, J[j + 1]!, width, { drift: 0.1, reach: 0 });
      return sub({
        id: `seg${j}_${band}`, lifetime: STROKE_LIFE, size: width, maxParticles: 1, velocity: bar.velocity,
        colorOverLifetime: bandGrad(el, band), sizeOverLifetime: STROKE_SIZE, textureSheet: FLAT,
        render: { mode: 'stretched', stretch: bar.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
      });
    })),
    // Round caps of each band on every corner, so the bars join into one unbroken zigzag.
    ...BANDS.map(([band, width, order]) => sub({
      id: `cap_${band}`, lifetime: STROKE_LIFE, size: width, maxParticles: J.length,
      // the caps go at the first width cut: from there the strokes break into flat dashes (no dots left floating)
      colorOverLifetime: bandGrad(el, band), sizeOverLifetime: [[0, 1.6], [0.06, 1.6], [0.07, 1], [0.6, 1], [0.61, 0], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
    })),
    // Launch: a small star pops on the source as the dash leaves.
    sub({
      id: 'launch_back', lifetime: 0.13, size: 0.66, rotation: [12, 12],
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.7]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.25], [0.5, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id: 'launch', lifetime: 0.13, size: 0.5, rotation: [12, 12],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.25], [0.5, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
    }),
    // Turn marks (lightning): a near-white six-ray star on a dark backing star pops on every turn.
    sub({
      id: 'turn_back', lifetime: 0.14, size: [0.42, 0.48], rotation: [-25, 25], maxParticles: 6,
      colorOverLifetime: L(bandsAt([[0, p[0], 1], [0.6, p[0], 0.7]])),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.25], [0.45, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id: 'turn_flash', lifetime: 0.14, size: [0.3, 0.34], rotation: [-25, 25], maxParticles: 6,
      colorOverLifetime: L(bandsAt([[0, '#ffffff', 1], [0.25, p[4], 1], [0.5, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.25], [0.45, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
    }),
    // Turn marks (wind): a four-point star pop on a dark backing star, and two gust streaks blown off the turn.
    sub({
      id: 'turn_star_back', lifetime: 0.15, size: [0.4, 0.44], rotation: [-10, 10], maxParticles: 6,
      colorOverLifetime: W(bandsAt([[0, p[0], 1], [0.6, p[0], 0.7]])),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.3], [0.45, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id: 'turn_star', lifetime: 0.15, size: [0.29, 0.32], rotation: [-10, 10], maxParticles: 6,
      colorOverLifetime: W(bandsAt([[0, '#ffffff', 1], [0.25, p[4], 1], [0.5, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.3], [0.45, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
    }),
    ...(['up', 'dn'] as const).map((side) => sub({
      id: `gust_${side}`, lifetime: [0.16, 0.22], size: [0.05, 0.065], speed: [0.2, 0.5], maxParticles: 6,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.05 },
      velocity: [2.4, side === 'up' ? 0.9 : -0.9, 0],
      colorOverLifetime: W(bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 1], [0.7, 1], [1, 0.4]],
      render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
    })),
    // Crackle (lightning): short sparks snap off each turn, then a late crackle as the stroke dies.
    sub({
      id: 'crackle', lifetime: [0.1, 0.15], size: [0.04, 0.05], speed: [1.8, 2.8], maxParticles: 24,
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.02 },
      colorOverLifetime: L(bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1]])),
      render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
    }),
    sub({
      id: 'late_crackle', lifetime: [0.08, 0.12], size: [0.1, 0.14], rotation: [-30, 30], maxParticles: 12,
      bursts: [{ time: 0.22, count: 1 }, { time: 0.34, count: 1 }], shape: { type: 'sphere', radius: 0.06 },
      colorOverLifetime: L(bandsAt([[0, p[3], 1], [0.5, p[2], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [1, 0.3]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
    }),
    // Leaves (wind): a couple of crescent leaves blown off each turn, drifting along the dash.
    sub({
      id: 'leaves', lifetime: [0.4, 0.55], size: [0.14, 0.18], speed: [0.3, 0.7], rotation: [0, 360], maxParticles: 16,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.05 }, velocity: [0.7, 0.25, 0],
      noise: { strength: 0.8, frequency: 1.5, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: W(bandsAt([[0, p[2], 1], [0.3, p[1], 1], [0.8, p[1], 0.6]])),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.3, 1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 3 },
    }),
    sub({
      id: 'late_leaves', lifetime: [0.35, 0.45], size: [0.12, 0.16], speed: [0.2, 0.5], rotation: [0, 360], maxParticles: 8,
      bursts: [{ time: 0.25, count: 1 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0.5, 0.35, 0],
      noise: { strength: 0.8, frequency: 1.5, scrollSpeed: 0.6, octaves: 1 },
      colorOverLifetime: W(bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.5]])),
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 3 },
    }),
    // ---- Impact on the target: the brightest moment, a white star on a dark backing star and a hard ring.
    em({
      id: 'land_back', phase: 'impact', anchor: 'target', lifetime: 0.16, size: 0.72, rotation: [8, 8],
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[0], 0.7]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.3], [0.45, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 3 },
    }),
    em({
      id: 'land', phase: 'impact', anchor: 'target', lifetime: 0.16, size: 0.56, rotation: [8, 8],
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.25, p[4], 1], [0.5, p[3], 1], [0.75, p[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.3], [0.45, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 4 },
    }),
    em({
      id: 'land_ring', phase: 'impact', anchor: 'target', lifetime: 0.22, size: 0.75,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 0.9], [1, 1.15]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 3 },
    }),
    em({
      id: 'land_sparks', phase: 'impact', anchor: 'target', lifetime: [0.16, 0.24], size: [0.04, 0.055], speed: [2.4, 3.8], maxParticles: 8,
      bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0.8, 0, 0],
      colorOverLifetime: L(bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 1], [1, 0.4]],
      render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 4 },
    }),
    // Wind: lobed dust puffs kicked out of the landing (alpha, flat bands).
    em({
      id: 'land_puffs', phase: 'impact', anchor: 'target', lifetime: [0.36, 0.44], size: [0.22, 0.3], speed: [0.6, 1.1], rotation: [0, 360], maxParticles: 4,
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0.5, 0.2, 0],
      colorOverLifetime: W(bandsAt([[0, p[2], 1], [0.35, p[1], 0.85], [0.7, p[1], 0.45]])),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.4, 1], [1, 0.85]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 3 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'dash/zigzag',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.85,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.08 },
    { name: 'travel', start: 0.08, end: 0.35 },
    { name: 'impact', start: 0.35, end: 0.43 },
    { name: 'dissipation', start: 0.43, end: 0.85 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: grads('lightning') }, wind: { gradients: grads('wind') } },
  emitters: build('lightning'),
});
