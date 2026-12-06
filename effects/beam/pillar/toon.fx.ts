// beam/pillar, toon, holy: a pillar of holy light slams down on the target. The caster's hand charges and a thin guide
// ray drops onto the target while a ring marks the ground under it. Then a banded column of light (dark outline, gold
// sleeve, dark line, pale body, white core; its top breaks into ragged rays) hits down to the ground with a flash and
// halos that slide down the column, holds while light streaks rise along it, then thins band by band (sleeve, body,
// core) while the core breaks up. The column stays inside the view (factory bounds check). Numbers are art, tuned by
// eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: a cool slate ramp (a pure grey reads as colourless), same value order. */
const NEUTRAL: Palette = ['#1a2230', '#4a5b74', '#8ea4c2', '#cddaea', '#f6f9fd'];

/** Hard-stop ramp over lifetime: one flat band per entry, equal widths, no blending between bands (toon). */
/** Hard steps at given times: each band holds its colour until the next key. */
function bandsAt(keys: [t: number, color: string, a: number][]): Gradient {
  return keys.flatMap(([t, color, a], i) => {
    const end = i + 1 < keys.length ? keys[i + 1]![0] - 1e-4 : 1;
    return [{ t, color, a }, { t: Math.round(end * 1e4) / 1e4, color, a }];
  });
}

function bands(stops: [color: string, a: number][]): Gradient {
  const n = stops.length;
  const at = (i: number) => Math.round((i / n) * 1e4) / 1e4;
  return stops.flatMap(([color, a], i) => [
    { t: at(i), color, a },
    { t: at(i + 1), color, a },
  ]);
}

/** Column above the target (m): its top stays a few pixels inside the frame (target y = 1, frame top near y = 3.1), clear of the edge. */
const UP = 1.62;
/** Column below the target down to the ground (target y = 1, ground y = 0). */
const DOWN = 1;
/** Flat white strips for the column (tools/textures/pillar_band.py): `TOP` breaks the top into hard-edged rays. */
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const TOP = { file: 'textures/toon/pillar_top.png' } as const;
const cone = (radius: number, height: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height, segments: 32 });

/** The core erodes in flowing streaks as light runs down it (dissolve threshold rises over age). */
const materials: Record<string, MaterialStack> = {
  core: {
    nodes: [
      { node: 'noise', scale: 1, scroll: [0, 0.9], octaves: 2, seed: 9 },
      { node: 'dissolve', from: 0, to: 0.5, edge: 0, edgeColor: '#000000' },
    ],
  },
};

const gradients = (p: Palette): Record<string, Gradient> => {
  // The column flashes white-hot on the hit, settles to its bands, then each band dims a step before it goes out.
  const column = {
    outline: bandsAt([[0, p[0], 0.85], [0.84, p[0], 0.45]]),
    sleeve: bandsAt([[0, p[4], 0.75], [0.1, p[2], 0.5], [0.84, p[1], 0.3]]),
    inner: bandsAt([[0, p[0], 0.8], [0.86, p[0], 0.4]]),
    body: bandsAt([[0, p[4], 0.85], [0.1, p[3], 0.6], [0.86, p[2], 0.35]]),
    core: bandsAt([[0, '#ffffff', 1], [0.1, p[4], 1], [0.88, p[3], 0.6]]),
  };
  return {
    charge_outline: bands([[p[1], 0.8], [p[0], 0.85]]),
    charge: bands([[p[3], 0.7], [p[4], 1]]),
    charge_motes: bands([[p[4], 1], [p[3], 1], [p[2], 0.8]]),
    guide_ray: bands([[p[3], 0.15], [p[3], 0.5], [p[4], 1]]),
    guide_ray_base: bands([[p[3], 0.15], [p[3], 0.5], [p[4], 1]]),
    telegraph: bands([[p[2], 0.25], [p[3], 0.6], [p[4], 0.9]]),
    flash: bands([['#ffffff', 1], [p[4], 0.6]]),
    outline: column.outline,
    outline_base: column.outline,
    sleeve: column.sleeve,
    sleeve_base: column.sleeve,
    inner: column.inner,
    inner_base: column.inner,
    body: column.body,
    body_base: column.body,
    core: column.core,
    core_base: column.core,
    halo: bands([[p[4], 1], [p[3], 0.95], [p[2], 0.7]]),
    ground_ring: bands([[p[3], 0.8], [p[2], 0.55], [p[2], 0.3], [p[1], 0.15]]),
    halo_pulse: bands([[p[3], 0.9], [p[2], 0.75], [p[1], 0.5]]),
    rising: bands([[p[4], 1], [p[3], 1], [p[2], 0.6]]),
    sparks: bands([[p[4], 1], [p[3], 1], [p[2], 0.6]]),
  };
};

const once = { loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0, size: 1, maxParticles: 2 } as const;
const still = { shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
const down = { rotation3d: [180, 0, 0] as [number, number, number] };
/** One band of the column: an up part (target to the top, ragged rays at the top) and a down part (to the ground). */
function band(id: string, radius: number, lifetime: number, blend: 'alpha' | 'additive', intensity: number, order: number, material?: string): Emitter[] {
  const common = { phase: 'impact' as const, anchor: 'target' as const, ...once, ...still, lifetime };
  const render = (h: number, texture: typeof SOLID | typeof TOP) => ({ mode: 'mesh' as const, mesh: cone(radius, h), texture, blend, intensity, order, ...(material ? { material } : {}) });
  return [
    { id, ...common, render: render(UP, TOP) },
    { id: `${id}_base`, ...common, ...down, render: render(DOWN, SOLID) },
  ];
}

const emitters: Emitter[] = [
  // Anticipation: the caster's hand charges (banded orb with a dark rim, motes drawn in); a thin guide ray drops onto
  // the target and a ring marks the ground under it.
  {
    id: 'charge_outline', phase: 'anticipation', anchor: 'source', ...once, ...still, lifetime: 0.4, size: 0.6,
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...once, ...still, lifetime: 0.4, size: 0.46,
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.3 },
  },
  {
    id: 'charge_motes', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 24,
    lifetime: 0.35, speed: -2.4, size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 14 }],
    shape: { type: 'sphere', radius: 0.75 }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
  },
  {
    id: 'guide_ray', phase: 'anticipation', anchor: 'target', ...once, ...still, lifetime: 0.4,
    render: { mode: 'mesh', mesh: cone(0.035, UP), texture: TOP, blend: 'additive', intensity: 2.2 },
  },
  {
    id: 'guide_ray_base', phase: 'anticipation', anchor: 'target', ...once, ...still, ...down, lifetime: 0.4,
    render: { mode: 'mesh', mesh: cone(0.035, DOWN), texture: SOLID, blend: 'additive', intensity: 2.2 },
  },
  {
    // Snaps to the ground under the target (strong gravity, ground collision that stops it) and shrinks onto the spot.
    id: 'telegraph', phase: 'anticipation', anchor: 'target', ...once, lifetime: 0.4, size: 1.5,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    gravity: 2000, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0], [0.08, 0], [0.12, 1], [1, 0.55]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'additive', intensity: 1.4 },
  },
  // Impact: a white flash and the banded column (dark outline, gold sleeve, dark line, pale body, white core); the bands
  // go out from the outside in (sleeve, then body, then core), so the column thins in steps before it vanishes.
  {
    id: 'flash', phase: 'impact', anchor: 'target', ...once, ...still, lifetime: 0.14, size: 2,
    sizeOverLifetime: [[0, 0.5], [0.35, 1.05], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'additive', intensity: 1.8, order: 2 },
  },
  ...band('outline', 0.53, 1.25, 'alpha', 1, -2),
  ...band('sleeve', 0.48, 1.25, 'additive', 1, -1),
  ...band('inner', 0.33, 1.4, 'alpha', 1, 0),
  ...band('body', 0.3, 1.4, 'additive', 1, 0),
  ...band('core', 0.12, 1.55, 'additive', 1.2, 0, 'core'),
  {
    // Halos slide down the column and stop on the ground.
    id: 'halo', phase: 'impact', anchor: 'target', loop: false, maxParticles: 4,
    lifetime: [0.45, 0.55], speed: 0, size: [1.4, 1.7], rate: 0, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, -2.6, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'ground_ring', phase: 'impact', anchor: 'target', ...once, lifetime: 0.6, size: 2,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    gravity: 2000, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0], [0.04, 0], [0.06, 0.45], [0.35, 0.9], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.4 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 32,
    lifetime: [0.3, 0.45], speed: [1.6, 2.6], size: [0.05, 0.08], rate: 0, bursts: [{ time: 0, count: 22 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    gravity: 5,
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 2 },
  },
  // Hold: halo pulses keep sliding down to the ground; light streaks rise along the column.
  {
    id: 'halo_pulse', phase: 'hold', anchor: 'target', loop: true, maxParticles: 6,
    lifetime: 0.42, speed: 0, size: 1.3, rate: 5, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], velocity: [0, -2.6, 0],
    collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    sizeOverLifetime: [[0, 0.5], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'rising', phase: 'hold', anchor: 'target', loop: true, maxParticles: 36,
    lifetime: [0.3, 0.42], speed: [0, 0.2], size: [0.06, 0.1], rate: 36, bursts: [{ time: 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.3]],
    velocity: [0, 2.4, 0],
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'additive', intensity: 1.5, order: 1 },
  },
];

const looks = { holy: gradients(HOLY), neutral: gradients(NEUTRAL) };
export default defineEffect({
  id: 'beam/pillar',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: 2,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.4 },
    { name: 'impact', start: 0.4, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: 2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(looks).map(([k, g]) => [k, { gradients: g }])),
  materials,
  lights: [
    { id: 'pillar_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 4], [1, 3]], range: 1.6 },
    { id: 'hold_light', anchor: 'target', phase: 'hold', color: 'element', intensity: [[0, 3], [1, 2]], range: 1.6 },
    { id: 'fade_light', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 2], [0.7, 0]], range: 1.6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.15, frequency: 20, seconds: 0.35 }], hitstop: { seconds: 0.06 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: looks.holy[e.id]! })),
});
