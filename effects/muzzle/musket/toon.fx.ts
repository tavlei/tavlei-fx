// muzzle/musket, toon: the firing of a black-powder musket at the barrel (basic intensity), pointing at `to`. A short
// dirty pop thrown forward: an outlined flame tongue (teardrop, head forward) with ragged flame lobes blown ahead of
// it, held two frames with a scale pop, then burning down to dark red (no star, no ring); a few embers fly forward and fall; then the hero: a
// large slow cloud of flat banded powder smoke rolls out forward, swells until about two thirds of the way, then holds
// and drifts up and on, thinning and shrinking away at the end. The cloud is two-tone toon shading: a lower layer of mid slate-grey puffs under a lit top layer that is
// a light grey only in its first band and then greys down, so the smoke stays well below the pop in value and saturation.
// One look, recoloured per element (fire, physical, neutral slate); the cloud greys are shared except neutral's.
// Light-background read: the pop is alpha with the ramp's darkest stop as the outline, the cloud's shade layer carries
// its edge; the only additive layer is a small low glow. Numbers are art, tuned by eye on the factory renders; none is
// a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; neutral is a cool slate (pure grey reads colourless). */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  neutral: ['#1c2430', '#46566c', '#8496ae', '#c6d3e3', '#f4f8fc'],
};

/** Powder smoke, cool grey-blue, dark to light (lit top well below the flash): [shade dark, shade, lit, lit light]. */
const CLOUD = ['#545c67', '#6f7884', '#88919c', '#a8b0ba'] as const;
const CLOUD_NEUTRAL = ['#4a5568', '#66738a', '#7f8ca1', '#a0adc0'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const c = el === 'neutral' ? CLOUD_NEUTRAL : CLOUD;
  // The cloud's first frames are lit by the pop: warm on fire; on the others the lit top starts light grey.
  const warm = el === 'fire';
  return {
    glow: [{ t: 0, color: p[2], a: 0.3 }, { t: 1, color: p[1], a: 0 }],
    shade: bandsAt([[0, warm ? p[1] : c[1], 0.85], [0.12, c[1], 0.8], [0.42, c[0], 0.6], [0.75, c[0], 0.32]]),
    cloud: bandsAt([[0, warm ? p[2] : c[3], 0.85], [0.12, c[3], 0.8], [0.32, c[2], 0.7], [0.68, c[1], 0.4]]),
    embers: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    tongue_outline: bandsAt([[0, p[0], 1]]),
    tongue: bandsAt([[0, p[4], 1], [0.6, p[3], 1], [0.85, p[2], 1]]),
    lobes: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** The pop holds two frames: a scale pop past full size, a short settle, then it burns down. */
const TONGUE: [number, number][] = [[0, 0.6], [0.12, 1.2], [0.3, 1.0], [0.65, 0.9], [1, 0.3]];
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: glow, cloud shade, lit cloud, embers; order 1 the tongue
// outline, order 2 the tongue and lobe fills (outline and fill share texture and blend, so they need separate orders).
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
    lifetime: [1.3, 1.45], speed: [0.2, 0.55], size: [0.62, 0.76], bursts: [{ time: 0.01, count: 10 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.16 }, space: 'local', velocity: [0.7, 0.16, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 0.9], [0.4, 1.25], [0.62, 1.34], [0.86, 1.26], [1, 0.7]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Lit cloud: light grey puffs over the shade, rising a little more, so the top of the cloud reads lit.
    id: 'cloud', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 12,
    lifetime: [1.3, 1.45], speed: [0.15, 0.45], size: [0.5, 0.64], bursts: [{ time: 0.02, count: 10 }],
    rotation: [0, 360], shape: { type: 'sphere', radius: 0.14 }, space: 'local', velocity: [0.85, 0.24, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.1, 0.9], [0.4, 1.2], [0.62, 1.28], [0.86, 1.2], [1, 0.65]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    // Embers: a few burning flecks of powder thrown forward, arcing down (no outline: sparks).
    id: 'embers', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.35, 0.6], speed: [0.6, 1.4], size: [0.045, 0.06], bursts: [{ time: 0.01, count: 6 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'local', velocity: [2.6, 1.1, 0], gravity: 5,
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // The pop: a flame tongue stabbing forward out of the muzzle (streak, round head leading at +X, tail at the
    // barrel), outlined, stretching and burning down in ~2 frames.
    id: 'tongue_outline', phase: 'impact', ...at, ...once(),
    lifetime: 0.3, size: 1.63, velocity: [1.6, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: TONGUE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'tongue', phase: 'impact', ...at, ...once(),
    lifetime: 0.3, size: 1.55, velocity: [1.6, 0, 0], shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [], sizeOverLifetime: TONGUE,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
  },
  {
    // Lobes: four ragged flame puffs blown forward ahead of the tongue, a dirty irregular front instead of a
    // star; no outline (they burn out dark red instead).
    id: 'lobes', phase: 'impact', ...at, loop: false, rate: 0, maxParticles: 4,
    lifetime: 0.24, speed: [0.8, 1.6], size: 0.5, rotation: [0, 360], bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'local', velocity: [3.2, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.6, 0.9], [1, 0.25]],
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
