// muzzle/musket, toon: the firing of a black-powder musket at the barrel (basic intensity), pointing at `to`. A short
// dirty pop thrown forward: an outlined flame tongue (teardrop, head forward) with ragged flame lobes blown ahead of
// it, held two frames with a scale pop, then burning down to dark red (no star, no ring); a few embers fly forward and fall; then the hero: a
// large slow cloud of flat banded powder smoke rolls out forward, swells until about two thirds of the way, then holds
// and drifts up and on, thinning and shrinking away at the end. The cloud is two-tone toon shading: a lower layer of mid slate-grey puffs under a lit top layer that is
// a light grey only in its first band and then greys down, so the smoke stays well below the pop in value and saturation.
// One look, recoloured per element (fire, physical, neutral slate); the cloud greys are shared except neutral's.
// Light-background read: the pop is alpha with the ramp's darkest stop as the outline, the cloud's shade layer carries
// its edge: every smoke lobe has a dark outline shell and two flat grey bands, no soft alpha. Numbers are art, tuned by eye on the factory renders; none is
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
/** Dark outline shell under the smoke puffs. */
const SHELL = '#262a31';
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
    glow: bandsAt([[0, p[1], 1]]),
    shade: bandsAt([[0, warm ? p[1] : c[1], 1], [0.12, c[1], 1], [0.5, c[0], 1]]),
    shade_o: bandsAt([[0, SHELL, 1]]),
    cloud_o: bandsAt([[0, SHELL, 1]]),
    cloud: bandsAt([[0, warm ? p[2] : c[3], 1], [0.12, c[3], 1], [0.5, c[2], 1]]),
    embers: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 1]]),
    tongue_outline: bandsAt([[0, p[0], 1]]),
    tongue: bandsAt([[0, p[4], 1], [0.6, p[3], 1], [0.85, p[2], 1]]),
    lobes: bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;
/** The pop holds two frames: a scale pop past full size, a short settle, then it burns down. */
/** Smoke puffs: swell, hold from about two thirds of the way, then shrink to nothing together (frames 10-12). */
const SMOKE: [number, number][] = [[0, 0.3], [0.1, 0.9], [0.4, 1.2], [0.62, 1.28], [0.76, 1.2], [1, 0]];
const TONGUE: [number, number][] = [[0, 0.6], [0.12, 1.2], [0.3, 1.0], [0.65, 0.9], [1, 0.3]];
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Every emitter is aimed: local +X points at `to`, so "forward" is +X. */
const at = { anchor: 'source' as const, aim: true };

// Draw order: batches draw in the order of their first emitter: glow, cloud shade, lit cloud, embers; order 1 the tongue
// outline, order 2 the tongue and lobe fills (outline and fill share texture and blend, so they need separate orders).
const body: Emitter[] = [
  {
    // Backing burst behind the pop: a hard-edged dark-red lobed puff (one flat band, no soft glow), one beat.
    id: 'glow', phase: 'impact', ...at, ...once(),
    lifetime: 0.2, size: 0.9, velocity: [1.2, 0, 0], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.1], [0.6, 0.9], [1, 0]],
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
/**
 * Smoke: a few big lobed puffs on fixed paths (no random spread), each drawn twice: a dark outline shell a size larger
 * under everything (order -1), then the puff in two flat grey bands. Fixed paths keep shell and puff together.
 * Shade lobes are the lower, darker half; lit lobes sit higher. `[vx, vy, size, rotation, delay]`.
 */
type Lobe = [number, number, number, number, number];
const SHADE: Lobe[] = [[0.55, 0.02, 0.95, 10, 0.01], [0.9, -0.06, 0.85, 80, 0.02], [0.3, 0.1, 0.8, 150, 0.01], [1.15, 0.08, 0.72, 220, 0.03]];
const LIT: Lobe[] = [[0.72, 0.24, 0.8, 30, 0.02], [1.0, 0.3, 0.66, 120, 0.03], [0.42, 0.3, 0.7, 260, 0.02]];
const lobe = (kind: 'shade' | 'cloud', [vx, vy, size, rot, delay]: Lobe, i: number, shell: boolean): Emitter => ({
  id: `${kind}${shell ? '_o' : ''}_${i}`, phase: 'impact', ...at, ...once(delay),
  lifetime: 1.4 - delay, size: shell ? size * 1.14 : size, rotation: rot, velocity: [vx, vy, 0], shape: { type: 'point' },
  space: 'local', colorOverLifetime: [], sizeOverLifetime: SMOKE,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, ...(shell ? { order: -1 } : {}) },
});
const smoke: Emitter[] = [
  ...SHADE.map((l, i) => lobe('shade', l, i, true)), ...LIT.map((l, i) => lobe('cloud', l, i, true)),
  ...SHADE.map((l, i) => lobe('shade', l, i, false)), ...LIT.map((l, i) => lobe('cloud', l, i, false)),
];
const emitters: Emitter[] = [body[0]!, ...smoke, ...body.slice(1)];
const grad = (id: string): Gradient => BASE[id] ?? BASE[id.replace(/_\d+$/, '')]!;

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
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id] ?? g[e.id.replace(/_\d+$/, '')]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grad(e.id) })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 22, seconds: 0.14 }] },
});
