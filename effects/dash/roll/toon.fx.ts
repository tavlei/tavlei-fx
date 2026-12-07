// dash/roll, toon (earth, neutral; basic): a dodge roll from `from` to `to`. Anticipation: the feet push off and a fan
// of lobed dust kicks backward along the ground (a dark backing under lighter puffs). Travel: the body tumbles forward,
// shown as four fat crescent smears dropped along the path, each turned a quarter further (a tan core band over a dark
// rim), so the chain reads the roll and its direction; a few low streaks and small ground puffs blur the path behind
// it. Arrival: the feet land and kick a second dust fan forward, a small star pops at the body and the dust settles
// last. Basic tier: small, low saturation, simple silhouette. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];
const NEUTRAL: Palette = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** `bandsAt`, but the last band's alpha ramps to 0 by t = 1: a fade-out over the last band, never a one-frame cut. */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'projectile', loop: false, maxParticles: 8, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}

const TRAVEL = { start: 0.12, end: 0.52 };
const SPAN = TRAVEL.end - TRAVEL.start;
/** Puffs dropped from the body (y = 1) to the ground: a fast fall, hidden for its ~0.1 s, then a slide along it. */
const DROP = { gravity: 200, collision: { plane: 'ground' as const, bounce: 0, dampen: 0.08, lifetimeLoss: 0 } };
const puff = (order = 0) => ({ mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, order });
/** Roll smears: seconds into the travel and the turn of each crescent (clockwise as the body rolls toward +X). */
const SMEARS = [[0.02, 90], [0.12, 0], [0.22, -90], [0.32, -180]] as const;

const look = (p: Palette): Record<string, Gradient> => {
  // Dust: dark backing (reads on the light ground) under a mid tan / grey; hidden while it drops, shrinks out at the end.
  // Shrinks to a third and fades over its last band (no tiny specks left behind).
  const back = bandsFade([[0, p[1], 0], [0.2, p[1], 0.95], [0.55, p[1], 0.9], [0.86, p[1], 0.85]]);
  const front = bandsFade([[0, p[2], 0], [0.2, p[3], 1], [0.45, p[2], 0.95], [0.86, p[2], 0.9]]);
  const g: Record<string, Gradient> = {
    kick_back: back, kick: front, land_back: back, land: front,
    path_dust: bandsFade([[0, p[2], 0], [0.25, p[2], 0.95], [0.55, p[1], 0.9], [0.86, p[1], 0.85]]),
    // Speed bands: mid / dark tan so they hold on a light ground too.
    blur: bandsAt([[0, p[2], 0.9], [0.4, p[1], 0.8], [0.75, p[1], 0.55]]),
    pop_back: bandsAt([[0, p[0], 1], [0.55, p[1], 0.85], [0.8, p[1], 0.7]]),
    pop: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.9]]),
  };
  SMEARS.forEach((_, i) => {
    // Solid bands to the end (the crescent shrinks out instead of going see-through), so no pale ghost on a light ground.
    g[`smear_back_${i}`] = bandsAt([[0, p[1], 1], [0.5, p[0], 0.95], [0.8, p[0], 0.8]]);
    // Smears stay mid-ramp tan (no white mass; they read on a light ground); the arrival star keeps the near-white value.
    g[`smear_${i}`] = bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.8, p[2], 0.85]]);
  });
  return g;
};

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  const dust = (id: string, phase: 'anticipation' | 'travel', anchor: 'source' | 'target', time: number, dir: number, backing: boolean) => em({
    id, phase, anchor, lifetime: backing ? [0.55, 0.65] : [0.5, 0.6], size: backing ? [0.34, 0.42] : [0.24, 0.3], maxParticles: 6,
    bursts: [{ time, count: 3 }, { time: time + 0.04, count: 1 }], shape: { type: 'sphere', radius: 0.12 },
    velocity: [dir * 2.2, 0, 0], speed: [0.2, 0.5], rotation: [0, 360], ...DROP, colorOverLifetime: g[id]!,
    sizeOverLifetime: [[0, 0.2], [0.2, 0.6], [0.35, 1.05], [0.6, 1.1], [0.86, 0.6], [1, 0.3]], render: puff(backing ? -1 : 0),
  });
  return [
    // Anticipation: push-off dust kicked backward.
    dust('kick_back', 'anticipation', 'source', 0, -1, true),
    dust('kick', 'anticipation', 'source', 0.01, -1, false),
    // Travel: low path blur, ground puffs dropped behind the body.
    em({
      id: 'path_dust', phase: 'travel', loop: true, lifetime: [0.5, 0.55], size: [0.34, 0.4], maxParticles: 5, rate: 7,
      bursts: [], shape: { type: 'sphere', radius: 0.1 }, velocity: [-0.5, 0, 0], speed: [0.1, 0.3], rotation: [0, 360], ...DROP,
      colorOverLifetime: g.path_dust!, sizeOverLifetime: [[0, 0.3], [0.25, 0.75], [0.5, 1], [0.86, 0.6], [1, 0.3]], render: puff(-1),
    }),
    em({
      id: 'blur', phase: 'travel', aim: true, loop: true, lifetime: [0.16, 0.2], size: [0.26, 0.3], maxParticles: 5, rate: 10,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.3 }, space: 'local', velocity: [1, 0, 0],
      colorOverLifetime: g.blur!, sizeOverLifetime: [[0, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.7, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // Travel: the tumble, crescent smears dropped along the path, each a quarter turn on (dark rim, light core).
    ...SMEARS.flatMap(([time, rot], i) => ([[`smear_back_${i}`, 0.7, 0], [`smear_${i}`, 0.62, 1]] as const).map(([id, size, order]) => em({
      // The last smear lives longer so it shrinks out over ~2 frames after the travel instead of popping off.
      id, phase: 'travel', lifetime: i === SMEARS.length - 1 ? 0.42 : 0.3, size, maxParticles: 1, bursts: [{ time, count: 1 }],
      rotation: rot, colorOverLifetime: g[id]!, sizeOverLifetime: i === SMEARS.length - 1
        ? [[0, 0.6], [0.09, 1.15], [0.2, 1], [0.45, 0.9], [1, 0]]
        : [[0, 0.6], [0.12, 1.15], [0.28, 1], [0.5, 0.85], [1, 0]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order },
    }))),
    // Arrival dust: dropped late in the travel so it lands with the feet, kicked forward.
    dust('land_back', 'travel', 'target', SPAN - 0.1, 1, true),
    dust('land', 'travel', 'target', SPAN - 0.09, 1, false),
    // Arrival pop at the body.
    ...([['pop_back', 0.62, 0], ['pop', 0.46, 1]] as const).map(([id, size, order]) => em({
      id, phase: 'impact', anchor: 'target', lifetime: 0.34, size, maxParticles: 1, rotation: 12, colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.4], [0.13, 1.2], [0.3, 1], [0.5, 0.85], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
    })),
  ];
};

export default defineEffect({
  id: 'dash/roll',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 5,
  phases: [
    { name: 'anticipation', start: 0, end: TRAVEL.start },
    { name: 'travel', start: TRAVEL.start, end: TRAVEL.end },
    { name: 'impact', start: TRAVEL.end, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.1 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'earth',
  elements: { earth: { gradients: look(EARTH) }, neutral: { gradients: look(NEUTRAL) } },
  emitters: build(EARTH),
});
