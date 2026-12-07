// movement/double_jump, toon (arcane, wind; basic): the second jump kicks off the air itself. Anticipation: a small
// banded star blinks at the feet (the brightest value of the effect). Release: a flat ring of air (dark under-band, mid
// band, light top) pops out under the feet with overshoot and is left behind, sinking and widening as the body rises;
// six lobed puffs (dark band under a light band) burst out round it and fall away; a few short streaks shoot down (the
// push) and two flat swirl crescents whirl round the feet. Flavour: arcane adds twinkling stars round the ring (sparkle
// field), wind adds two leaves carried off. Dissipation: the ring thins and fades over several frames, the puffs shrink
// away. Basic tier: small, low saturation, below the feet, gone in ~0.7 s. Numbers are art, tuned by eye on the factory
// renders; none is a target.
//
// The puffs fly on fixed spokes, so each puff's two bands are fired together by an invisible carrier (`carry`) and
// share one velocity: the dark band stays concentric under the light one.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'arcane' | 'wind';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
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
/** `bandsAt`, but the last band's alpha ramps to 0 by t = 1: a short fade-out instead of a one-frame cut. */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type M = { procedural: 'crescent'; radius: number; width: number; arc: number; segments: number } | { procedural: 'ring'; inner: number; outer: number; segments: number };
const mesh = (m: M, order?: number) => ({
  mode: 'mesh' as const, mesh: m, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});
const sprite = (texture: 'disc' | 'puff' | 'star' | 'streak', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});

const T = 0.05; // release: the kick
const DUR = 0.75;
const CL = 0.04; // carrier life (two steps)
const FEET = 0; // the ring and puffs sit a little under the feet

/** Ring pop: overshoot, settle, then keep widening while it sinks. */
const RING_POP: [number, number][] = [[0, 0.3], [0.1, 1.15], [0.2, 0.95], [0.3, 1.02], [1, 1.55]];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.3);
  const m3 = mute(p[3], 0.15);
  const ring = (id: string, inner: number, outer: number, c: Gradient, order: number) => em({
    id, phase: 'release', lifetime: 0.5, size: 1, textureSheet: FLAT, velocity: [0, -0.3, 0], colorOverLifetime: c,
    sizeOverLifetime: RING_POP, render: mesh({ procedural: 'ring', inner, outer, segments: 48 }, order),
  });
  const swirl = (id: string, back: boolean, yaw: number, delay: number, k: number): Emitter => em({
    id, phase: 'release', lifetime: 0.34, size: (back ? 1.06 : 1) * k, textureSheet: FLAT, rotation3d: [0, yaw, 0],
    bursts: [{ time: delay, count: 1 }], velocity: [0, -0.3, 0],
    colorOverLifetime: back
      ? bandsFade([[0, p[1], 1], [0.55, p[1], 0.7], [0.8, p[1], 0.35]])
      : bandsFade([[0, p[4], 1], [0.2, m3, 0.95], [0.5, m2, 0.85], [0.8, m2, 0.4]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.15], [0.5, 1], [1, 1.3]],
    render: mesh({ procedural: 'crescent', radius: 0.3, width: back ? 0.11 : 0.065, arc: 150, segments: 32 }, back ? 1 : 2),
  });
  // Six puffs on fixed spokes, slightly uneven.
  const puffs = [0, 1, 2, 3, 4, 5].flatMap((i) => {
    const a = (i * 60 + (i % 2) * 14) * (Math.PI / 180);
    const sp = 1.1 + (i % 3) * 0.15;
    const v: [number, number, number] = [Math.cos(a) * sp, -0.25, Math.sin(a) * sp];
    const start: [number, number, number] = [Math.cos(a) * 0.3, -FEET, Math.sin(a) * 0.3];
    const subs = [`puff${i}_back`, `puff${i}`];
    const life = 0.42 + (i % 3) * 0.04;
    const s = 0.24 + (i % 2) * 0.04;
    return [
      em({
        id: `puff${i}_seed`, phase: 'release', lifetime: CL, size: 0.01, bursts: [{ time: 0.01 + (i % 3) * 0.01, count: 1 }],
        velocity: carry(start, CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: sprite('disc'),
      }),
      em({
        id: subs[0]!, sub: true, lifetime: life, size: s + 0.07, rotation: i * 50, velocity: v,
        colorOverLifetime: bandsAt([[0, p[1], 1], [0.55, p[1], 0.75], [0.8, p[1], 0.4]]),
        sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.7, 0.85], [1, 0]], render: sprite('puff', 3),
      }),
      em({
        id: subs[1]!, sub: true, lifetime: life, size: s, rotation: i * 50, velocity: v,
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, m3, 1], [0.45, m2, 0.9], [0.8, m2, 0.5]]),
        sizeOverLifetime: [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.7, 0.85], [1, 0]], render: sprite('puff', 4),
      }),
    ];
  });
  return [
    // The ring of air under the feet: dark under-band, mid band, light top band; left behind, sinking and widening.
    ring('ring_back', 0.36, 0.52, bandsFade([[0, p[1], 1], [0.45, p[1], 0.9], [0.7, p[1], 0.7]]), 1),
    ring('ring', 0.39, 0.49, bandsFade([[0, p[4], 1], [0.15, m3, 1], [0.45, m2, 0.9], [0.7, m2, 0.65]]), 2),
    ring('ring_top', 0.43, 0.46, bandsFade([[0, p[4], 1], [0.3, p[4], 0.9], [0.5, m3, 0.6]]), 3),
    // The kick: a small banded star at the feet, the brightest beat.
    em({
      id: 'core_back', phase: 'anticipation', lifetime: 0.14, size: 0.62, rotation: 20, velocity: [0, -0.5, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]), sizeOverLifetime: [[0, 0.3], [0.35, 1.25], [1, 0.3]], render: sprite('star', 4),
    }),
    em({
      id: 'core', phase: 'anticipation', lifetime: 0.14, size: 0.48, rotation: 20, velocity: [0, -0.5, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, m3, 1]]), sizeOverLifetime: [[0, 0.3], [0.35, 1.25], [1, 0.3]], render: sprite('star', 5),
    }),
    swirl('swirl_back_a', true, 30, 0, 1.5),
    swirl('swirl_a', false, 30, 0, 1.5),
    swirl('swirl_back_b', true, 210, 0.03, 1.2),
    swirl('swirl_b', false, 210, 0.03, 1.2),
    ...puffs,
    em({
      // The push: short streaks shoot down from the feet.
      id: 'streaks', phase: 'release', lifetime: [0.2, 0.26], size: [0.06, 0.08], maxParticles: 6,
      bursts: [{ time: 0, count: 5 }], shape: { type: 'circle', radius: 0.22 }, velocity: [0, -4.2, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, m3, 1], [0.7, m2, 0.8]]), sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
    }),
    // Arcane: a sparkle field, stars twinkle round the ring.
    em({
      id: 'fl_sparkles', phase: 'release', lifetime: [0.3, 0.4], size: [0.14, 0.2], maxParticles: 8,
      bursts: [{ time: 0.03, count: 4 }, { time: 0.1, count: 3 }], shape: { type: 'circle', radius: 0.6 }, velocity: [0, -0.3, 0], rotation: [-20, 20],
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[4], 1], [0.25, m3, 1], [0.55, m2, 1], [0.8, p[1], 0.9]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [1, 0]], render: sprite('star', 5),
    }),
    // Wind: two leaves carried off the gust.
    em({
      id: 'fl_leaves', phase: 'release', lifetime: [0.55, 0.65], size: [0.3, 0.36], maxParticles: 3,
      bursts: [{ time: 0.03, count: 2 }], shape: { type: 'circle', radius: 0.4 }, speed: [0.8, 1.1], velocity: [0, -0.4, 0],
      gravity: 0.6, rotation: [0, 360], noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: only(el, 'wind', bandsAt([[0, m2, 1], [0.5, p[1], 0.9], [0.8, p[1], 0.5]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [1, 0.3]], render: sprite('streak', 5),
    }),
  ];
};

const ELS: El[] = ['arcane', 'wind'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/double_jump',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 4,
  phases: [
    { name: 'anticipation', start: 0, end: T },
    { name: 'release', start: T, end: 0.17 },
    { name: 'dissipation', start: 0.17, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('arcane'),
  rigView: 'elevated',
});
