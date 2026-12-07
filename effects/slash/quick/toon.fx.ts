// slash/quick, toon (physical, wind; basic): a thin fast flick of an arc. A one-beat dark wind-up sliver, then one thin crescent (outline,
// muted body, hot edge) is redrawn at three yaw angles a step apart as it sweeps across the target, then thins away in
// two steps (narrower, shorter crescents), all inside a few frames. Accents at the end of the cut: a small outlined
// star tick, a few short sparks (physical) or curved swirl ticks (wind), and two small lobed puffs.
// Basic intensity: small, low saturation, simple; the band colours stay in the ramp's middle stops.
// Light-background read: alpha-blended flat bands with the element's darkest stop as the outline band; no additive layer.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};
/** Puffs: the ramp's hue pulled toward grey (basic intensity, low saturation). */
const PUFF: Record<string, readonly [string, string]> = {
  physical: ['#9a8572', '#685a4e'],
  wind: ['#9cbcbc', '#6a8c8e'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const off = (g: Gradient): Gradient => g.map((k) => ({ ...k, a: 0 }));

const look = (p: Palette, q: readonly [string, string], wind: boolean): Record<string, Gradient> => {
  const [ink, mid, sat, warm, hot] = p;
  return {
    puffs_outline: bandsAt([[0, ink, 1]]),
    puffs: bandsAt([[0, q[0], 1], [0.5, q[1], 1]]),
    outline: bandsAt([[0, ink, 1]]),
    body: bandsAt([[0, sat, 1], [0.6, mid, 1]]),
    lead: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    thin_outline: bandsAt([[0, ink, 1]]),
    thin: bandsAt([[0, sat, 1]]),
    windup_outline: bandsAt([[0, ink, 1]]),
    windup: bandsAt([[0, mid, 1], [0.5, sat, 1]]),
    ring_outline: bandsAt([[0, ink, 1]]),
    ring: bandsAt([[0, hot, 1], [0.4, warm, 1]]),
    stars_outline: bandsAt([[0, ink, 1]]),
    stars: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.7, sat, 1]]),
    tick_outline: bandsAt([[0, ink, 1]]),
    tick: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    sparks: wind ? off(bandsAt([[0, hot, 1]])) : bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, sat, 1]]),
    swirl_outline: wind ? bandsAt([[0, ink, 0.9], [0.6, ink, 0.6]]) : off(bandsAt([[0, ink, 1]])),
    swirl: wind ? bandsAt([[0, warm, 1], [0.4, sat, 1], [0.75, mid, 1]]) : off(bandsAt([[0, hot, 1]])),
  };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, PUFF[k]!, k === 'wind')]));
const BASE = ELEMENTS.physical!;
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });

/** Rig: from/to are 2 units apart; the crescent is centred on the attacker and its apex lands just short of the target. */
const REACH = 1.85;
const LEAN = 84;
const arcMesh = (width: number, arc: number, radius = REACH) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 96 });
/** One thin crescent redrawn at STEPS yaw angles: cel animation of one fast stroke. */
const STEPS = 3;
const STEP_DT = 0.03;
const YAW_FROM = 30;
const YAW_TO = -22;
const yawAt = (i: number) => YAW_FROM + (YAW_TO - YAW_FROM) * (i / (STEPS - 1));
const SEG_ARC = 96;
const PARTS = [
  { id: 'outline', width: 0.28, arc: SEG_ARC + 8, radius: REACH + 0.035 },
  { id: 'body', width: 0.21, arc: SEG_ARC, radius: REACH },
  { id: 'lead', width: 0.07, arc: SEG_ARC - 16, radius: REACH - 0.07 },
];
const blade = (i: number): Emitter[] => {
  const last = i === STEPS - 1;
  return PARTS.map((q) => ({
    id: `${q.id}_${i}`, phase: 'impact' as const, anchor: 'source' as const, aim: true, ...once(i * STEP_DT),
    lifetime: last ? 0.055 : STEP_DT + 0.004, size: 1, rotation3d: [LEAN, yawAt(i), 0] as [number, number, number],
    shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [],
    sizeOverLifetime: (last ? [[0, 1.06], [0.25, 1], [1, 1]] : [[0, 1], [1, 1]]) as [number, number][],
    render: { mode: 'mesh' as const, mesh: arcMesh(q.width, q.arc, q.radius), texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
  }));
};
/** Thin-out: two narrower, shorter crescents at the last angle, so the flick shrinks away and never pops. */
const T_THIN = (STEPS - 1) * STEP_DT + 0.055;
const THIN: [w: number, arc: number][] = [[0.12, SEG_ARC - 20], [0.05, SEG_ARC - 44]];
const thin: Emitter[] = THIN.flatMap(([w, arc], k) => [['thin_outline', w + 0.07, arc + 6, REACH + 0.035], ['thin', w, arc, REACH]].map(
  ([id, width, a, r]): Emitter => ({
    id: `${id}_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(T_THIN + 0.03 * k), lifetime: 0.034, size: 1,
    rotation3d: [LEAN, YAW_TO - 6 - 8 * k, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 1]],
    render: { mode: 'mesh', mesh: arcMesh(width as number, a as number, r as number), texture: 'disc', blend: 'alpha', intensity: 1 },
  })));
const T_HIT = STEP_DT;
/** A deterministic billboard (fixed point, angle, drift) with its outline shell: a same-path copy `shell` larger. */
const pair = (key: string, k: number, t: number, life: number, size: number, shell: number, texture: 'puff' | 'crescent' | 'ring_hard' | 'star',
  velocity: [number, number, number], rotation: number, sol: [number, number][]): Emitter[] =>
  ([[`${key}_outline_${k}`, size + shell], [`${key}_${k}`, size]] as const).map(([id, sz]) => ({
    id, phase: 'impact', anchor: 'target', aim: true, ...once(t), lifetime: life, size: sz, rotation,
    shape: { type: 'point' }, space: 'world', velocity, colorOverLifetime: [], sizeOverLifetime: sol,
    render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1 },
  }));

const emitters: Emitter[] = [
  // Two small lobed puffs left where the cut ends (outline shell behind), the last layer to go.
  // Shrink-out (alpha held at 1): the outline shell and the body both go to zero together.
  ...pair('puffs', 0, T_HIT + 0.03, 0.4, 0.34, 0.08, 'puff', [-0.7, 0.45, 0], 30, [[0, 0.3], [0.2, 1], [0.6, 0.75], [1, 0]]),
  ...pair('puffs', 1, T_HIT + 0.05, 0.38, 0.28, 0.08, 'puff', [-0.35, 0.7, 0], 110, [[0, 0.3], [0.2, 1], [0.6, 0.75], [1, 0]]),
  // Wind-up: a thin crescent cocked above the swing for one beat, a mid-value body on a dark outline so it reads on both rigs.
  ...([['windup_outline', 0.17, 86, REACH + 0.03], ['windup', 0.1, 78, REACH]] as const).map(([id, w, a, r]): Emitter => ({
    id, phase: 'anticipation', anchor: 'source', aim: true, ...once(0),
    lifetime: 0.072, size: 1, rotation3d: [LEAN, YAW_FROM + 18, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.6, 1], [1, 1.02]],
    render: { mode: 'mesh', mesh: arcMesh(w, a, r), texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  // Contact flash ring: pops wide over ~1 frame, then shrinks out over the next two.
  ...pair('ring', 0, T_HIT, 0.14, 0.62, 0.1, 'ring_hard', [0, 0, 0], 0, [[0, 0.45], [0.3, 1.1], [0.65, 0.85], [1, 0]]),
  // Star sparks thrown along the swing (toward -x, up), shrinking out; smaller than the heavy slashes' bursts.
  ...([[-2.0, 1.2, 0.3, 15], [-2.4, 0.3, 0.25, 50], [-1.4, 1.8, 0.24, 80], [-1.8, -0.6, 0.22, 35], [-1.0, 0.8, 0.27, 65]] as const)
    .flatMap(([vx, vy, sz, rot], k) => pair('stars', k, T_HIT + 0.005 * k, 0.26 - 0.015 * k, sz, 0.08, 'star', [vx, vy, 0], rot,
      [[0, 0.6], [0.2, 1.15], [0.6, 0.8], [1, 0]])),
  ...Array.from({ length: STEPS }, (_, i) => blade(i)).flat(),
  ...thin,
  {
    // Contact tick: a small outlined four-point star, ~3 frames.
    id: 'tick_outline', phase: 'impact', anchor: 'target', aim: true, ...once(T_HIT),
    lifetime: 0.1, size: 0.62, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'tick', phase: 'impact', anchor: 'target', aim: true, ...once(T_HIT),
    lifetime: 0.1, size: 0.5, rotation: 20, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.2], [0.6, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Physical: a few short sparks thrown along the swing.
    id: 'sparks', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.18, 0.28], speed: [1.4, 2.4], size: [0.04, 0.055], bursts: [{ time: T_HIT + 0.01, count: 6 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-1.2, 0.9, 0], gravity: 8, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Wind: curved swirl ticks (small crescents) flicked off the end of the cut, drifting and shrinking.
  ...pair('swirl', 0, T_HIT + 0.01, 0.22, 0.34, 0.07, 'crescent', [-1.1, 0.7, 0], 140, [[0, 0.5], [0.25, 1.1], [1, 0.2]]),
  ...pair('swirl', 1, T_HIT + 0.02, 0.22, 0.26, 0.07, 'crescent', [-0.6, -0.5, 0], 230, [[0, 0.5], [0.25, 1.1], [1, 0.2]]),
  ...pair('swirl', 2, T_HIT + 0.03, 0.2, 0.22, 0.06, 'crescent', [-1.3, 0.1, 0], 170, [[0, 0.5], [0.25, 1.1], [1, 0.2]]),
];

const fan = (g: Record<string, Gradient>): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, g[keyOf(e.id)]!]));

export default defineEffect({
  id: 'slash/quick',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.07 },
    { name: 'impact', start: 0.07, end: 0.3 },
    { name: 'dissipation', start: 0.3, end: 0.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: fan(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(BASE)[e.id]! })),
  feel: { hitstop: { seconds: 0.03 } },
});
