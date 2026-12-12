// splash/drip, realistic (water, poison): three heavy drops let go one after another from the same point overhead.
// Each one first gathers as a clear bead that swells and sags (anticipation), lets go and falls under real gravity,
// stretching with speed: a see-through body with a dark edge and a small specular glint, never a glowing dot. Where it
// lands: a connected crown sheet of water (the generated clip textures/flipbooks/k6lite/water_splash_r6_s802.png, kept
// white, its brightness mapped onto the element's ramp, its base eaten by noise and faded into the ground) with
// droplets thrown off its rim that arc out, fall back and bounce once, a rebound jet that pops straight up a beat later
// and falls back, and a soft, noise-warped ripple running out on the wet surface (no flat flash). A wet spot darkens the
// ground and grows a little with every drop; poison also lets a thin sickly vapour creep off the spot. Side rig view.
// Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const SPLASH = { file: 'textures/flipbooks/k6lite/water_splash_r6_s802.png' } as const;
/** Crown sheet: size, life (shorter than the gap between landings, so two sheets never overlap), and the lift that sets its base on the ground (the clip's base sits 0.24 of it below centre). */
const CROWN = 1.0;
const CROWN_LIFE = 0.45;
const LIFT = 0.02;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

/** Drop height over the ground, gravity, and the beat of the three drops. */
const H = 1.5;
const G = 9.8;
const FALL = Math.sqrt((2 * H) / G);
const CARRY = 0.02;
const HANG = [0.4, 0.28, 0.3];
const START = [0, 0.62, 1.2];
const LAND = START.map((s, i) => s + CARRY + HANG[i]! + FALL);
const T0 = LAND[0]!;
const AT = LAND.map((t) => +(t - T0).toFixed(3));
const END = LAND[2]! + 0.9;

interface Look { deep: string; body: string; light: string; glint: string; spot: string; sheen: string; fume: number; fumeC: string }
const LOOKS: Record<'water' | 'poison', Look> = {
  water: { deep: '#123150', body: '#4f8cc0', light: '#b4daf2', glint: '#f4fbff', spot: '#22476a', sheen: '#9cc8e8', fume: 0, fumeC: '#8aa0b0' },
  // Poison: a restrained sickly green, never neon.
  poison: { deep: '#26341a', body: '#62803a', light: '#b4c88a', glint: '#f4f8e2', spot: '#46582a', sheen: '#b4c68c', fume: 0.1, fumeC: '#62803a' },
};

/** Crown clip brightness -> each element's ramp, dark edge to pale rim (separate emitters: a ramp replaces the colour). */
const RAMPS: Record<'water' | 'poison', Gradient> = {
  water: g([[0, '#0e2a46', 1], [0.35, '#2f6a9e', 1], [0.75, '#86b8de', 1], [1, '#e2f2fc', 1]]),
  poison: g([[0, '#1c2810', 1], [0.35, '#4a6428', 1], [0.75, '#86a058', 1], [1, '#d2deb0', 1]]),
};
const sheet = (on: boolean): Gradient => g([[0, '#ffffff', 0], [0.08, '#ffffff', on ? 0.95 : 0], [0.6, '#ffffff', on ? 0.85 : 0], [1, '#ffffff', 0]]);

const look = (l: Look, el: 'water' | 'poison'): Record<string, Gradient> => ({
  crown_lift: g([[0, l.body, 0], [1, l.body, 0]]),
  crown_water: sheet(el === 'water'),
  crown_poison: sheet(el === 'poison'),
  carrier: g([[0, l.body, 0], [1, l.body, 0]]),
  carrier_late: g([[0, l.body, 0], [1, l.body, 0]]),
  carrier_drop_late: g([[0, l.body, 0], [1, l.body, 0]]),
  carrier_drop: g([[0, l.body, 0], [1, l.body, 0]]),
  wet_spot: g([[0, l.spot, 0], [0.04, l.spot, 0.5], [0.8, l.spot, 0.45], [1, l.spot, 0]]),
  ripple: g([[0, l.body, 0.75], [0.4, l.body, 0.45], [1, l.body, 0]]),
  fume: g([[0, l.fumeC, 0], [0.25, l.fumeC, l.fume], [0.6, l.fumeC, l.fume * 0.6], [1, l.fumeC, 0]]),
  // Clear bead and drop: a dark edge, a see-through body, a small glint.
  bead_rim: g([[0, l.deep, 0.4], [0.4, l.deep, 0.9], [1, l.deep, 0.95]]),
  bead: g([[0, l.body, 0.2], [0.4, l.body, 0.3], [1, l.body, 0.3]]),
  bead_glint: g([[0, l.glint, 0.2], [0.5, l.glint, 0.85], [1, l.glint, 0.95]]),
  drop_rim: g([[0, l.deep, 0.95], [1, l.deep, 0.95]]),
  drop: g([[0, l.body, 0.3], [1, l.body, 0.3]]),
  drop_glint: g([[0, l.glint, 0.95], [1, l.glint, 0.95]]),
  // The impact is the brightest moment: pale crown droplets that darken as they fall back.
  crown: g([[0, l.body, 0.6], [0.2, l.body, 0.95], [0.8, l.spot, 0.95], [1, l.spot, 0]]),
  jet: g([[0, l.body, 0.7], [0.4, l.light, 0.75], [1, l.body, 0]]),
  flecks: g([[0, l.light, 1], [0.3, l.body, 1], [0.85, l.deep, 0.9], [1, l.deep, 0]]),
});
const ELEMENTS = { water: look(LOOKS.water, 'water'), poison: look(LOOKS.poison, 'poison') };

const sub = { sub: true, phase: undefined, anchor: 'target' as const, loop: false, rate: 0 };
/** Ground layers run on the impact phase, which spans the three landings, bursting at each one. */
const hit = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0 };
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const carrier = (id: string, times: number[], subs: string[]): Omit<Emitter, 'colorOverLifetime'>[] =>
  (['anticipation', 'impact'] as const).map((phase) => ({
    id: phase === 'anticipation' ? id : id + '_late', phase, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0,
    lifetime: CARRY, size: 0.01, velocity: [0, H / CARRY, 0], bursts: times.filter(t => (t < T0) === (phase === 'anticipation'))
      .map(t => ({ time: +(phase === 'anticipation' ? t : t - T0).toFixed(3), count: 1 })),
    shape: { type: 'point' }, space: 'world', subEmitters: deathOf(...subs),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }));
/** One burst per landing (plus a delay). */
const landings = (count: number, delay = 0) => AT.map((time) => ({ time: +(time + delay).toFixed(3), count }));
const swell: [number, number][] = [[0, 0.15], [0.6, 0.85], [0.9, 1.08], [1, 1]];
const bead = (id: string, size: number, blend: 'alpha', order?: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...sub, maxParticles: 3, speed: 0, lifetime: [0.28, 0.4], size, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', sizeOverLifetime: swell,
  render: { mode: 'billboard', texture: 'soft_circle', blend, intensity: 1, ...(order === undefined ? {} : { order }) },
});
const drop = (id: string, size: number, stretch: number, order?: number): Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...sub, maxParticles: 3, speed: 0, lifetime: FALL, size, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', gravity: G,
  render: { mode: 'stretched', stretch, texture: 'soft_circle', blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) },
});

/** The crown sheet clip for one element (the other element's copy has zero alpha). */
const crownSheet = (id: 'crown_water' | 'crown_poison'): Omit<Emitter, 'colorOverLifetime'> => ({
  id, ...sub, maxParticles: 3, speed: 0, lifetime: CROWN_LIFE, size: CROWN,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
  sizeOverLifetime: [[0, 0.55], [0.3, 0.95], [1, 1.05]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
  render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 1, material: id },
});

// Draw order: the wet spot, ripple and vapour under everything (-1); glints over the bead and drop (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Wet spot: the ground darkens where the drops land, growing a step with every drop, staying to the end.
    id: 'wet_spot', ...hit, maxParticles: 1, speed: 0, lifetime: END - T0 - 0.02, size: 1.6, rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.06, 0.62], [(AT[1]! + 0.05) / (END - T0), 0.66], [(AT[1]! + 0.12) / (END - T0), 0.84],
      [(AT[2]! + 0.05) / (END - T0), 0.87], [(AT[2]! + 0.12) / (END - T0), 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // Ripple: a soft ring running out on the wet surface from each contact, thinning as it goes.
    id: 'ripple', ...hit, maxParticles: 3, speed: 0, lifetime: 0.7, size: 1.4, rotation: [0, 360],
    bursts: landings(1, 0.02), shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.12], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1, material: 'ripple', order: -1 },
  },
  {
    // Poison only: a thin sickly vapour creeping off the spot (zero alpha for water).
    id: 'fume', ...hit, maxParticles: 8, speed: [0.05, 0.15], lifetime: [1.4, 1.9], size: [0.4, 0.6], rotation: [0, 360],
    bursts: landings(2, 0.08), shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0.04, 0.22, 0],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  },
  // Carriers: invisible, they lift the bead and the drop to the drip height (a sub emitter is born where its carrier dies).
  ...carrier('carrier', START, ['bead_rim', 'bead', 'bead_glint']),
  ...carrier('carrier_drop', START.map((s, i) => s + HANG[i]!), ['drop_rim', 'drop', 'drop_glint']),
  // Bead: gathers, swells and sags, then lets go (the drop takes over where it vanishes).
  bead('bead_rim', 0.11, 'alpha'),
  bead('bead', 0.095, 'alpha'),
  bead('bead_glint', 0.03, 'alpha', 1),
  // The drop: falls under gravity, stretching with speed; it dies on the ground as the crown starts.
  drop('drop_rim', 0.1, 0.03),
  drop('drop', 0.085, 0.03),
  drop('drop_glint', 0.03, 0.02, 1),
  {
    // Crown droplets: thrown off the sheet's rim, arcing over, falling back and bouncing once.
    id: 'crown', ...hit, maxParticles: 50, speed: [0.9, 1.5], lifetime: [0.6, 0.8], size: [0.04, 0.065],
    bursts: landings(14), shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.6, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 },
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Crown sheet: an invisible lift sets the clip's base on the ground at each landing.
    id: 'crown_lift', ...hit, maxParticles: 3, speed: 0, lifetime: LIFT, size: 0.01, velocity: [0, (0.24 * CROWN) / LIFT, 0],
    bursts: landings(1), shape: { type: 'point' }, space: 'world', subEmitters: deathOf('crown_water', 'crown_poison'),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  crownSheet('crown_water'),
  crownSheet('crown_poison'),
  {
    // Rebound jet: a short column pops straight up a beat after the contact and falls back.
    id: 'jet', ...hit, maxParticles: 3, speed: 0, lifetime: 0.36, size: 0.05,
    bursts: landings(1, 0.07), shape: { type: 'point' }, space: 'world', velocity: [0, 1.75, 0], gravity: G,
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Flecks: a few fine droplets flung wider and lower.
    id: 'flecks', ...hit, maxParticles: 30, speed: [1, 1.8], lifetime: [0.4, 0.6], size: [0.025, 0.04],
    bursts: landings(8), shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [0, 0.9, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'splash/drip',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: +END.toFixed(2),
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: +T0.toFixed(3) },
    { name: 'impact', start: +T0.toFixed(3), end: +(LAND[2]! + 0.15).toFixed(3) },
    { name: 'linger', start: +(LAND[2]! + 0.15).toFixed(3), end: +(LAND[2]! + 0.6).toFixed(3) },
    { name: 'dissipation', start: +(LAND[2]! + 0.6).toFixed(3), end: +END.toFixed(2) },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Crown sheets: the clip's brightness picks the element ramp; noise eats its base and it fades into the ground.
    crown_water: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 1.4, scroll: [0, 0], octaves: 2, seed: 9 },
      { node: 'ramp', input: 'luma', gradient: RAMPS.water }, { node: 'dissolve', from: 0.08, to: 0.45, edge: 0.15, edgeColor: '#0e2a46' }, { node: 'soft', distance: 0.25 }] },
    crown_poison: { nodes: [{ node: 'flipbook', blend: true }, { node: 'noise', scale: 1.4, scroll: [0, 0], octaves: 2, seed: 9 },
      { node: 'ramp', input: 'luma', gradient: RAMPS.poison }, { node: 'dissolve', from: 0.08, to: 0.45, edge: 0.15, edgeColor: '#1c2810' }, { node: 'soft', distance: 0.25 }] },
    // Wet ground: a soft spot with a noise-broken, irregular edge.
    stain: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0] },
      { node: 'noise', scale: 1.1, scroll: [0, 0], octaves: 3, seed: 11 },
    ] },
    // Ripple: a soft ring warped by noise so it reads as a disturbed surface, not a clean ring.
    ripple: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.6, scroll: [0, 0] },
      { node: 'soft', distance: 0.15 },
    ] },
    // Vapour: soft and warped, thinning out by alpha.
    vapour: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.water[e.id]! }) as Emitter),
});