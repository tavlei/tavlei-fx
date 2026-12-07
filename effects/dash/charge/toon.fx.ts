// dash/charge, toon (fire, physical; basic): a shoulder rush from `from` to `to`. Anticipation: a small bow ")" forms
// in front of the body and swells in two pulses (the charge builds) while dust scuffs backward off the feet. Travel: a
// fat bow wave of air leads (a dark backing, a mid band and a thin light core, with a second thinner wave peeling off
// behind it), flame or dust streaks trail behind the body, dust plows forward along the ground at the feet (a dark
// backing cloud under lighter puffs) and sparks scrape up off the ground, fall and bounce. Impact: the bow wave slams
// out wide at the end point, a lobed pop (light over a dark backing) bursts there, sparks spray forward and dust skids
// on. Dissipation: the dust and smoke settle and thin out, last. Basic tier: small, low saturation. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light, plus each element's dust/smoke (outro: lower value and saturation). */
const LOOKS: Record<string, { p: Palette; dust: readonly [string, string, string] }> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], dust: ['#3a2a28', '#6e5650', '#a48e84'] },
  physical: { p: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'], dust: ['#3c342e', '#7a6a5c', '#b8a58e'] },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const em = (o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'projectile', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
});

const TRAVEL = { start: 0.16, end: 0.46 };
const SWEEP = TRAVEL.end - TRAVEL.start;
const CARRIER_LIFE = 0.04;
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A crescent (centred on +X in XZ, pointed tips) stood up facing the camera with `rotation3d` [90, 0, 0]: a ")" ahead
 * of the body along the dash (with `aim`). */
const arc = (radius: number, width: number, deg: number, order = 0) => ({
  textureSheet: FLAT, rotation3d: [90, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});
const puff = (order = 0) => ({ mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, order });
/** Puffs dropped from the body to the ground (fast fall, hidden for the fall), then slid along it. */
const DROP = { gravity: 200, collision: { plane: 'ground' as const, bounce: 0, dampen: 0.06, lifetimeLoss: 0 } };

const build = ({ p, dust: d }: (typeof LOOKS)[string]): Emitter[] => [
  // Anticipation: the bow forms in front of the body and swells in two pulses, on a dark backing.
  ...([['brace_o', 0.42, 0.15, 130, p[0], -1], ['brace', 0.4, 0.1, 120, p[3], 0]] as const).map(([id, r, w, deg, c, order]) => em({
    id, phase: 'anticipation', anchor: 'source', aim: true, lifetime: 0.17, size: 1, maxParticles: 1,
    colorOverLifetime: order < 0 ? bandsAt([[0, c, 1]]) : bandsAt([[0, p[2], 1], [0.5, c, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 0.9], [0.45, 0.8], [0.75, 1.15], [0.88, 1.05], [1, 1.2]], ...arc(r, w, deg, order),
  })),
  // Scuff: dust kicked backward off the feet (dropped to the ground, hidden while it falls).
  em({
    id: 'scuff', phase: 'anticipation', anchor: 'source', space: 'world', lifetime: [0.5, 0.6], size: [0.3, 0.4], maxParticles: 6,
    bursts: [{ time: 0.05, count: 3 }, { time: 0.11, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [-2.2, 0, 0],
    speed: [0.2, 0.5], rotation: [0, 360], ...DROP,
    colorOverLifetime: bandsAt([[0, d[1], 0], [0.18, d[2], 0.95], [0.5, d[1], 0.8], [0.78, d[1], 0.4]]),
    sizeOverLifetime: [[0, 0.2], [0.18, 0.55], [0.4, 1], [1, 1.2]], render: puff(-1),
  }),
  // Travel: the bow wave, three bands (dark backing, mid band, thin light core), leads the body.
  ...([['bow_o', 0.6, 0.24, 150, -1], ['bow', 0.57, 0.17, 140, 0], ['bow_in', 0.53, 0.07, 110, 1]] as const).map(([id, r, w, deg, order]) => em({
    id, phase: 'travel', aim: true, lifetime: SWEEP + 0.02, size: 1, maxParticles: 1,
    colorOverLifetime: id === 'bow_o' ? bandsAt([[0, p[0], 1]]) : id === 'bow' ? bandsAt([[0, p[2], 1]]) : bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    sizeOverLifetime: [[0, 0.95], [0.12, 1.2], [0.25, 1], [0.85, 1.05], [1, 0.9]], ...arc(r, w, deg, order),
  })),
  // A second, thinner wave peels off behind the bow every few frames and is left behind, shrinking (world space).
  ...([['wake_o', 0.5, 0.12, 120, -1], ['wake', 0.48, 0.07, 110, 0]] as const).map(([id, r, w, deg, order]) => em({
    id, phase: 'travel', aim: true, space: 'world', lifetime: 0.2, size: 1, maxParticles: 4,
    bursts: [0.02, 0.1, 0.18, 0.26].map((time) => ({ time, count: 1 })),
    colorOverLifetime: id === 'wake_o' ? bandsAt([[0, p[0], 1], [0.6, p[0], 0.6]]) : bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0]], ...arc(r, w, deg, order),
  })),
  // Streaks: flame or dust tongues trail behind the body, laid in world space and stepping down the ramp.
  em({
    id: 'streaks', phase: 'travel', aim: true, loop: true, space: 'world', lifetime: [0.16, 0.22], size: [0.12, 0.16], rate: 45,
    maxParticles: 16, bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.32 }, velocity: [-0.6, 0, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.65, p[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.85], [1, 0]],
    render: { mode: 'stretched', stretch: 0.9, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Plow: dust at the feet shoved forward along the ground: a darker backing cloud, then lighter puffs over it.
  ...([['plow_back', [0.4, 0.5], d[1], d[0]], ['plow', [0.28, 0.36], d[2], d[1]]] as const).map(([id, size, c0, c1]) => em({
    id, phase: 'travel', loop: true, space: 'world', lifetime: id === 'plow_back' ? [0.3, 0.36] : [0.34, 0.42], size: [size[0], size[1]],
    rate: 18, maxParticles: 12,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [2.6, 0, 0], speed: [0.2, 0.6],
    rotation: [0, 360], ...DROP,
    colorOverLifetime: bandsAt([[0, c0, 0], [0.2, c1, 1]]),
    sizeOverLifetime: [[0, 0.2], [0.2, 0.55], [0.4, 1], [0.85, 1.1], [1, 0]], render: puff(id === 'plow_back' ? -1 : 0),
  })),
  // Sparks scrape up off the ground at the feet, fall and bounce: invisible carriers drop from the body to the ground
  // below it and fire them there.
  em({
    id: 'scrape_seed', phase: 'travel', loop: true, space: 'world', lifetime: CARRIER_LIFE, size: 0.01, rate: 20, maxParticles: 4,
    bursts: [{ time: 0, count: 1 }], velocity: carry([0, -0.98, 0], CARRIER_LIFE), colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
    subEmitters: [{ trigger: 'death', emitter: 'scrape' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'scrape', sub: true, phase: undefined, space: 'world', lifetime: [0.3, 0.4], size: [0.09, 0.12], maxParticles: 18,
    bursts: [{ time: 0, count: 2 }], shape: { type: 'cone', angle: 35, radius: 0.08 }, velocity: [-1.2, 1.6, 0], speed: [0.6, 1.2],
    gravity: 12, collision: { plane: 'ground', bounce: 0.4, dampen: 0.4, lifetimeLoss: 0 }, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1.1], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Impact: the bow wave slams out wide at the end point (dark backing, light band), thinning as it spreads.
  ...([['slam_o', 0.6, 0.26, 160, -1], ['slam', 0.57, 0.18, 150, 0]] as const).map(([id, r, w, deg, order]) => em({
    id, phase: 'impact', anchor: 'target', aim: true, lifetime: 0.45, size: 1, maxParticles: 1,
    // It dies over ~3 frames (shrinks to about half, alpha steps down) instead of popping out.
    colorOverLifetime: id === 'slam_o'
      ? bandsAt([[0, p[0], 1], [0.7, p[0], 0.55], [0.86, p[0], 0.25]])
      : bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 0.6], [0.84, p[1], 0.25]]),
    sizeOverLifetime: [[0, 1], [0.17, 1.35], [0.5, 1.5], [0.75, 0.95], [1, 0.45]], ...arc(r, w, deg, order),
  })),
  // A lobed pop (light over a dark backing) bursts at the end point: the brightest, biggest moment.
  // Both shrink to about half over the last third and step their alpha down, so the pop dies before the smoke.
  ...([['pop_back', 1.05, [[0, p[2], 1], [0.35, p[1], 1], [0.62, p[0], 0.55], [0.84, p[0], 0.2]]],
    ['pop', 0.82, [[0, p[4], 1], [0.25, p[3], 1], [0.58, p[2], 0.6], [0.84, p[1], 0.25]]]] as const).map(
    ([id, size, stops]) => em({
      id, phase: 'impact', anchor: 'target', lifetime: 0.45, size, maxParticles: 1, rotation: 25,
      colorOverLifetime: bandsAt(stops.map(([t, c, a]) => [t, c, a])),
      sizeOverLifetime: [[0, 0.4], [0.13, 1.15], [0.37, 0.9], [0.72, 0.65], [1, 0.45]],
      render: puff(id === 'pop' ? 2 : 1),
    })),
  // Sparks spray forward off the slam, fall and bounce.
  em({
    id: 'spray', phase: 'impact', anchor: 'target', space: 'world', lifetime: [0.4, 0.55], size: [0.1, 0.14], maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [2.4, 1.6, 0], speed: [1, 2.2],
    gravity: 11, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0 }, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    sizeOverLifetime: [[0, 1.15], [0.6, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Dust skids on past the end point and settles, thinning out last (dark backing under light puffs).
  ...([['skid_back', [0.5, 0.65], d[0], d[1], 4], ['skid', [0.38, 0.5], d[1], d[2], 4]] as const).map(([id, size, c0, c1, n]) => em({
    id, phase: 'impact', anchor: 'target', space: 'world', lifetime: id === 'skid_back' ? [0.32, 0.4] : [0.38, 0.46],
    size: [size[0], size[1]], maxParticles: 8,
    bursts: [{ time: 0.01, count: n }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0.9, 0, 0], speed: [0.3, 0.7],
    rotation: [0, 360], ...DROP,
    colorOverLifetime: bandsAt([[0, c1, 0], [0.18, c1, 1]]),
    sizeOverLifetime: [[0, 0.2], [0.18, 0.6], [0.4, 1], [0.8, 1.15], [1, 0]], render: puff(id === 'skid_back' ? -1 : 0),
  })),
];

const grads = (l: (typeof LOOKS)[string]) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'dash/charge',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: TRAVEL.start },
    { name: 'travel', start: TRAVEL.start, end: TRAVEL.end },
    { name: 'impact', start: TRAVEL.end, end: 0.58 },
    { name: 'dissipation', start: 0.58, end: 1.1 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.fire!),
});
