// muzzle/musket, toon: the firing of a black-powder musket at the barrel (basic intensity), pointing at `to`. A short
// dirty pop (lobed flame puffs with a dark outline, no crisp star) bursts out of the muzzle for ~2 frames and burns
// down; a few embers fly forward and fall; then the hero: a LARGE slow cloud of flat banded powder smoke rolls out
// forward, swells and drifts up and on, and is still there, thinning, at the end. The cloud is two-tone toon shading: a
// shade layer of lower slate puffs under a lit layer of off-white puffs that rise a little more. Its first frames are
// lit by the pop (warm on fire), then it goes cool grey-blue / off-white, low saturation, below the pop in value.
// One look, recoloured per element (fire, physical, neutral slate); the cloud greys are shared except neutral's.
// Light-background read: the pop and embers are alpha with the ramp's darkest stop as the outline, the cloud's shade
// layer carries its edge; the only additive layer is a small low glow. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (pure grey reads colourless). */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  neutral: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'],
};

/** Powder smoke, cool grey-blue / off-white, dark to light: [shade dark, shade, lit, lit light]. */
const CLOUD = ['#6b7480', '#848e9b', '#b3bcc6', '#d8dde3'] as const;
const CLOUD_NEUTRAL = ['#5a667a', '#73819a', '#a6b3c5', '#d2dbe7'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const c = el === 'neutral' ? CLOUD_NEUTRAL : CLOUD;
  // The first band of the cloud is lit by the pop: warm on fire, a pale cream on physical, white slate on neutral.
  const lit = el === 'fire' ? p[3] : p[4];
  const litShade = el === 'fire' ? p[2] : p[3];
  return {
    glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
    shade: bandsAt([[0, litShade, 0.9], [0.15, c[1], 0.85], [0.45, c[0], 0.6], [0.78, c[1], 0.35]]),
    cloud: bandsAt([[0, lit, 0.95], [0.15, c[3], 0.9], [0.42, c[2], 0.75], [0.76, c[2], 0.42]]),
    embers: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    pop_outline: bandsAt([[0, p[0], 1]]),
    pop: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1]]),
    lobes: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: glow, cloud shade, lit cloud, embers; order 1 the pop
// outline, order 2 the pop and lobe fills (outline and fill share texture and blend, so they need separate orders).
const emitters: Emitter[] = [
  {
    // Low glow at the muzzle: additive, one beat.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.16, size: 1.3, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0.5 },
  },
  {
    // Cloud shade: the lower, darker half of the cloud, big puffs rolled out forward, slowly drifting, swelling.
    id: 'shade', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [1.3, 1.45], speed: [0.3, 0.85], size: [0.8, 1.0], bursts: [{ time: 0.01, count: 11 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.22 }, space: 'local', velocity: [0.95, 0.08, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 0.9], [0.5, 1.25], [1, 1.4]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Lit cloud: off-white puffs over the shade, rising a little more, so the top of the cloud reads lit.
    id: 'cloud', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [1.3, 1.45], speed: [0.25, 0.7], size: [0.66, 0.84], bursts: [{ time: 0.02, count: 11 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 }, space: 'local', velocity: [1.15, 0.3, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 0.9], [0.5, 1.2], [1, 1.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Embers: a few burning flecks of powder thrown forward, arcing down (no outline: sparks).
    id: 'embers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.35, 0.6], speed: [0.6, 1.4], size: [0.06, 0.08], bursts: [{ time: 0.01, count: 6 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [2.6, 1.1, 0], gravity: 5,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The pop: one fat lobed flame puff at the muzzle, outlined, swelling and burning down in ~2 frames.
    id: 'pop_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.2, size: 1.55, rotation: 15, velocity: [1.6, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.2, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'pop', phase: 'impact', ...at, ...once(),
    lifetime: 0.2, size: 1.35, rotation: 15, velocity: [1.6, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.2, 1.05], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Lobes: three smaller ragged flame puffs blown forward off the pop, a dirty irregular edge instead of
    // a star; no outline (they burn out dark red instead)
    id: 'lobes', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 3,
    lifetime: 0.24, speed: [1.5, 2.5], size: 0.62, rotation: [0, 360], bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'local', velocity: [7, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.05], [1, 0.25]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 2 },
  },
];

export default defineEffect({
  id: 'muzzle/musket',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'dissipation', start: 0.2, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 22, seconds: 0.14 }] },
});
