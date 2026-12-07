// projectile/needle, realistic (damage; physical, ice, poison): a loose volley of seven thin needles flicked from
// `from` that strike around `to` one after another. Anticipation: a pale flick of air stretched along the throw.
// Travel: each needle is a world-space physical flight (FXIR gravity: a faint sag, each its own length, depth, spread
// and launch time, so the volley is ragged, never a mirrored fan): a thin dark-cored shaft stretched along its speed,
// a hot point at its tip and short specular glints (the whole needle flares along its length for a frame or two at a different
// moment of each needle's flight, as it turns into the light). Almost no trail: invisible pacers riding each needle die
// at random points and leave its element there: physical a rare metal spark and a breath of dust; ice frost mist
// and falling glitter; poison green drips that fall and a thin green gas wisp. Impact: every needle lands with its own
// small flash, a fan of stretched wisps (dust, frost or gas) and its element (physical: steel sparks skipping, ice:
// frost glitter and angular frost chips (textures/procedural/rock_chips.png, tinted), poison: drips splashing down); the spent needle slides on out of the hit and
// drops nose-down. Each
// element switches on its own layers; the others keep them at zero alpha. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'physical' | 'ice' | 'poison';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;

const ANTIC = 0.1;
const DURATION = 1.7;
/** Rig: from [-1, 1, 0] to [1, 1, 0]; the needles fly world-space arcs sized to it (local +X = the throw). */
const SPAN = 2;

/**
 * The needles: `at` launch time into travel (s), `land` where it strikes off `to` (m: along, up, depth), `t` flight
 * time (s), `h` bulge off its chord (m, - sags), `s` size factor, `gl` the glint times (fraction of its flight).
 */
const NEEDLES = [
  { at: 0.0, land: [0.0, 0.06, 0.05], t: 0.27, h: -0.04, s: 1, gl: [0.35] },
  { at: 0.025, land: [-0.08, -0.12, -0.18], t: 0.3, h: -0.06, s: 0.85, gl: [0.2, 0.72] },
  { at: 0.04, land: [0.05, 0.2, 0.12], t: 0.25, h: 0.02, s: 0.95, gl: [0.55] },
  { at: 0.07, land: [-0.04, -0.02, 0.3], t: 0.29, h: -0.05, s: 0.8, gl: [0.42] },
  { at: 0.085, land: [0.1, -0.24, -0.06], t: 0.26, h: -0.08, s: 1.05, gl: [0.15, 0.62] },
  { at: 0.12, land: [-0.1, 0.14, -0.28], t: 0.28, h: -0.03, s: 0.9, gl: [0.5] },
  { at: 0.14, land: [0.02, -0.08, 0.16], t: 0.24, h: -0.05, s: 0.95, gl: [0.3, 0.8] },
] as const;
const lastHit = Math.max(...NEEDLES.map((n) => n.at + n.t));

/** Velocity and gravity for a gravity arc over displacement `d` in `life` s bulging `h` off its chord (spec/src/bands.ts). */
function arc(d: Vec3, life: number, h: number): { v: Vec3; g: number } {
  const n = reachSteps(life);
  const T = n * STEP;
  const gr = (8 * h) / (T * T);
  return { v: [d[0] / T, d[1] / T + (gr * STEP * (n + 1)) / 2, d[2] / T], g: gr };
}

/** A glint: dark most of the flight, a sharp flash over ~2 frames at each `times` fraction. */
function glint(times: readonly number[], hot: string, edge: string): Gradient {
  const keys: [number, string, number][] = [[0, edge, 0]];
  for (const t of times) keys.push([t - 0.1, edge, 0], [t, hot, 1], [t + 0.12, edge, 0]);
  keys.push([1, edge, 0]);
  return g(keys);
}

const look = (p: Palette, el: El): Record<string, Gradient> => {
  const phys = el === 'physical';
  const ice = el === 'ice';
  const pois = el === 'poison';
  // Shaft: blued steel, frosted ice-blue or a dark venom-green, always darker than the tip.
  const shaft = phys ? '#3e3a38' : ice ? '#2a5a80' : '#2c4a14';
  const mist = phys ? '#5e5248' : ice ? '#22496e' : '#3e6a20';
  const out: Record<string, Gradient> = {
    flick: g([[0, p[4], 0.8], [1, p[3], 0]]),
    shed_spark: only(phys, g([[0, '#ffffff', 1], [0.3, p[4], 1], [1, p[3], 0]])),
    shed_mist: g([[0, mist, 0], [0.15, mist, phys ? 0.16 : ice ? 0.36 : 0.26], [0.6, mist, phys ? 0.1 : ice ? 0.22 : 0.16], [1, mist, 0]]),
    shed_glitter: only(ice, g([[0, p[4], 1], [0.5, p[3], 0.9], [1, p[2], 0]])),
    shed_drip: only(pois, g([[0, p[3], 1], [0.4, p[2], 1], [1, p[1], 0]])),
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    hit_sparks: phys
      ? g([[0, '#ffffff', 1], [0.15, '#fff0c8', 1], [0.5, '#f2b060', 1], [1, '#9a4a1c', 0]])
      : ice
        ? g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]])
        : only(false, g([[0, p[4], 1], [1, p[2], 0]])),
    hit_puff: g([[0, mist, 0], [0.08, mist, 0.75], [0.45, mist, 0.48], [1, mist, 0]]),
    hit_chips: only(ice, g([[0, p[4], 1], [0.15, p[3], 1], [0.8, p[2], 1], [1, p[2], 0]])),
    hit_drops: only(pois, g([[0, p[3], 1], [0.3, p[2], 1], [0.85, p[1], 1], [1, p[1], 0]])),
    pacer: g([[0, '#000000', 0], [1, '#000000', 0]]),
    hit_stuck: g([[0, shaft, 1], [0.8, shaft, 1], [1, shaft, 0]]),
    hit_core: g([[0, '#ffffff', 1], [0.5, p[4], 0.8], [1, p[3], 0]]),
  };
  NEEDLES.forEach((n, i) => {
    out[`edge_${i}`] = g([[0, p[0], 0.6], [1, p[0], 0.6]]);
    out[`shaft_${i}`] = g([[0, shaft, 1], [1, shaft, 1]]);
    out[`tip_${i}`] = g([[0, ice ? p[3] : p[3], 0.9], [1, p[4], 0.9]]);
    out[`glint_${i}`] = glint(n.gl, '#ffffff', p[3]);
  });
  return out;
};
const ELEMENTS = Object.fromEntries((Object.keys(RAMPS) as El[]).map((k) => [k, look(RAMPS[k], k)]));
const colorIn = (el: string, id: string): Gradient => ELEMENTS[el]![id] ?? ELEMENTS[el]![id.replace(/_\d+$/, '')]!;
const colorOf = (id: string): Gradient => colorIn('physical', id);

const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 3, bursts: [{ time, count: 1 }] });
const PACERS = 10;
const SHED = ['shed_spark', 'shed_mist', 'shed_glitter', 'shed_drip'].map((emitter) => ({ trigger: 'death' as const, emitter }));
const HIT = ['hit_flash', 'hit_sparks', 'hit_puff', 'hit_chips', 'hit_drops', 'hit_stuck', 'hit_core'].map((emitter) => ({ trigger: 'death' as const, emitter }));

function needle(i: number): Emitter[] {
  const n = NEEDLES[i]!;
  const d: Vec3 = [SPAN + n.land[0], n.land[1], n.land[2]];
  const { v, g: gr } = arc(d, n.t, n.h);
  const base = { phase: 'travel' as const, anchor: 'source' as const, aim: true, lifetime: n.t, shape: { type: 'point' as const }, space: 'world' as const, velocity: v, gravity: gr, colorOverLifetime: [] };
  return [
    {
      id: `pacer_${i}`, ...base, ...once(n.at), bursts: [{ time: n.at, count: PACERS }], maxParticles: PACERS + 2,
      lifetime: [0.03, n.t], size: 0.01, subEmitters: SHED,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      // A dark edge round the shaft, so the needle keeps its body on a light background.
      id: `edge_${i}`, ...base, ...once(n.at), size: 0.085 * n.s,
      render: { mode: 'stretched', stretch: 0.062, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      id: `shaft_${i}`, ...base, ...once(n.at), size: 0.05 * n.s,
      render: { mode: 'stretched', stretch: 0.058, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    {
      id: `tip_${i}`, ...base, ...once(n.at), size: 0.032 * n.s, subEmitters: HIT,
      render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 3, order: 1 },
    },
    {
      // The whole needle flashes along its length for a frame or two as it catches the light.
      id: `glint_${i}`, ...base, ...once(n.at), size: 0.07 * n.s,
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 3, order: 2 },
    },
  ];
}

const sub = { sub: true, anchor: 'source' as const, loop: false, rate: 0 };
const emitters: Emitter[] = [
  {
    // Mist / dust / gas a pacer leaves: a faint wisp that hangs and swells.
    id: 'shed_mist', ...sub, bursts: [{ time: 0, count: 1 }], maxParticles: 60, lifetime: [0.7, 1.1], speed: [0.02, 0.1],
    size: [0.07, 0.11], rotation: [0, 360], shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [0.3, 0.05, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 2.2]],
    // Stretched along the flight, so the faint wake is a sheared streak, not a chain of puffs.
    render: { mode: 'stretched', stretch: 1.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Dust / frost / gas wisps puffed out of each strike in a loose fan, each stretched along its own throw.
    id: 'hit_puff', ...sub, bursts: [{ time: 0, count: 5 }], maxParticles: 40, lifetime: [0.7, 1.0], speed: [0.35, 0.8],
    size: [0.15, 0.24], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [-0.25, 0.2, 0],
    noise: { strength: 0.05, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2]],
    render: { mode: 'stretched', stretch: 0.8, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'flick', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.05), lifetime: 0.09, size: 0.05,
    shape: { type: 'point' }, space: 'local', velocity: [6, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'additive', intensity: 1.6 },
  },
  ...NEEDLES.flatMap((_, i) => needle(i)),
  {
    id: 'shed_spark', ...sub, bursts: [{ time: 0, count: 1 }], maxParticles: 60, lifetime: [0.08, 0.16], speed: [0.5, 1.2],
    size: [0.012, 0.02], shape: { type: 'sphere', radius: 0.01 }, space: 'world', velocity: [0.6, 0.3, 0], gravity: 4,
    colorOverLifetime: [], render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    id: 'shed_glitter', ...sub, bursts: [{ time: 0, count: 2 }], maxParticles: 100, lifetime: [0.35, 0.6], speed: [0.05, 0.25],
    size: [0.014, 0.022], shape: { type: 'sphere', radius: 0.03 }, space: 'world', gravity: 0.6, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  {
    // Poison drips: a teardrop falling off the flight line, stretched by its fall.
    id: 'shed_drip', ...sub, bursts: [{ time: 0, count: 1 }], maxParticles: 60, lifetime: [0.4, 0.6], speed: [0.05, 0.2],
    size: [0.024, 0.032], shape: { type: 'sphere', radius: 0.01 }, space: 'world', velocity: [0.4, 0, 0], gravity: 7,
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.8 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    // The strike flash: a few short hot streaks torn out at random angles (an irregular star, never a disc).
    id: 'hit_flash', ...sub, bursts: [{ time: 0, count: 4 }], maxParticles: 40, lifetime: [0.05, 0.09], speed: [0.8, 1.8],
    size: [0.035, 0.055], shape: { type: 'sphere', radius: 0.01 }, space: 'world', colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.12, texture: 'spark', blend: 'additive', intensity: 2.6, order: 2 },
  },
  {
    // A small white-hot point at the strike, inside the streaks, gone in two frames.
    id: 'hit_core', ...sub, bursts: [{ time: 0, count: 1 }], maxParticles: 10, lifetime: 0.05, speed: 0, size: 0.06,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 2 },
  },
  {
    id: 'hit_sparks', ...sub, bursts: [{ time: 0, count: 10 }], maxParticles: 60, lifetime: [0.15, 0.4], speed: [0.6, 2.0],
    size: [0.016, 0.028], shape: { type: 'sphere', radius: 0.02 }, space: 'world', velocity: [-1.4, 1.1, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    // Ice: angular frost chips knocked back off the hit, falling and bouncing once.
    id: 'hit_chips', ...sub, bursts: [{ time: 0, count: 4 }], maxParticles: 36, lifetime: [0.6, 0.85], speed: [0.6, 1.4],
    size: [0.06, 0.09], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [-0.9, 1.3, 0],
    gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Poison: drops splashed back off the hit, falling.
    id: 'hit_drops', ...sub, bursts: [{ time: 0, count: 8 }], maxParticles: 64, lifetime: [0.4, 0.7], speed: [0.5, 1.3],
    size: [0.024, 0.036], shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [-0.8, 1.2, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.8, lifetimeLoss: 0.8 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    // The spent needle slides on out of the hit and drops, turning nose-down as it falls.
    id: 'hit_stuck', ...sub, bursts: [{ time: 0, count: 1 }], maxParticles: 10, lifetime: [0.5, 0.75], speed: 0,
    size: 0.045, shape: { type: 'point' }, space: 'world', velocity: [0.9, 0.1, 0], gravity: 2.2, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.14, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/needle',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: ANTIC + lastHit },
    { name: 'impact', start: ANTIC + lastHit, end: ANTIC + lastHit + 0.3 },
    { name: 'linger', start: ANTIC + lastHit + 0.3, end: DURATION },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.keys(ELEMENTS).map((k) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, colorIn(k, e.id)])) }])),
  materials: {
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2420' },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: colorOf(e.id) })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.0], [1, 0]], range: 1.0 },
  ],
  feel: { hitstop: { seconds: 0.02 } },
});
