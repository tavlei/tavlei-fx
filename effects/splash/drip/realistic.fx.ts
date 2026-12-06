// splash/drip, realistic (water, poison): three heavy drops let go one after another from the same point overhead.
// Each one first gathers as a bead that swells and sags (anticipation), lets go and falls under real gravity,
// stretching with speed, and lands in a small contact splash (generated clip, textures/flipbooks/k6lite/
// water_splash_r6_s802.png: a crown of separate droplets, kept white, its brightness mapped onto a muted ramp per
// element) with a few flecks thrown up that fall back and skip. A wet spot darkens the ground and
// grows a little with every drop; poison also lets a thin sickly vapour creep off the spot. Bead and drop carry a dark rim, a lit
// body and a specular glint; a bright flash stretched along the ground marks each contact. Side rig view. Numbers are art, tuned by eye on the renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const SPLASH = { file: 'textures/flipbooks/k6lite/water_splash_r6_s802.png' } as const;
/** Splash brightness -> colour, one ramp per element (the clip stays white): dark edges, a muted body, pale highlights. */
const ramp = (stops: string[]): Gradient => stops.map((color, i) => ({ t: [0, 0.3, 0.7, 1][i]!, color, a: 1 }));
const WATER_RAMP = ramp(['#0e2236', '#2c5a84', '#7fb0d4', '#e2f2fc']);
// Poison: a restrained sickly green, never neon.
const POISON_RAMP = ramp(['#1c240e', '#4a5f2c', '#9cb072', '#e8eecc']);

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

/** Contact splash: its life and how far it rises so the clip's base sits on the ground. */
const SPLASH_LIFE = 0.55;
const SPLASH_SIZE = 0.58;
const RISE = 0.24 * SPLASH_SIZE;

interface Look { deep: string; body: string; light: string; glint: string; spot: string; fume: number; fumeC: string }
const LOOKS: Record<'water' | 'poison', Look> = {
  water: { deep: '#1a3a5c', body: '#3a73a6', light: '#a9d2ee', glint: '#f2fbff', spot: '#1f3a55', fume: 0, fumeC: '#8aa0b0' },
  // Poison: a restrained sickly green, never neon.
  poison: { deep: '#2c3a18', body: '#64813a', light: '#bfd296', glint: '#f2f6dc', spot: '#3a4a20', fume: 0.2, fumeC: '#8a9a68' },
};

const look = (l: Look): Record<string, Gradient> => ({
  carrier: g([[0, l.body, 0], [1, l.body, 0]]),
  carrier_drop: g([[0, l.body, 0], [1, l.body, 0]]),
  wet_spot: g([[0, l.spot, 0], [0.04, l.spot, 0.45], [0.8, l.spot, 0.4], [1, l.spot, 0]]),
  fume: g([[0, l.fumeC, 0], [0.25, l.fumeC, l.fume], [0.6, l.fumeC, l.fume * 0.6], [1, l.fumeC, 0]]),
  bead_rim: g([[0, l.deep, 0.6], [0.4, l.deep, 1], [1, l.deep, 1]]),
  bead: g([[0, l.body, 0.6], [0.4, l.body, 1], [1, l.body, 1]]),
  bead_glint: g([[0, l.glint, 0.3], [0.5, l.glint, 0.9], [1, l.glint, 1]]),
  drop_rim: g([[0, l.deep, 1], [1, l.deep, 1]]),
  drop: g([[0, l.body, 1], [1, l.body, 1]]),
  drop_glint: g([[0, l.glint, 1], [1, l.glint, 1]]),
  splash_water: g([[0, '#ffffff', l.fume ? 0 : 1], [0.75, '#ffffff', l.fume ? 0 : 0.95], [1, '#ffffff', 0]]),
  splash_poison: g([[0, '#ffffff', l.fume ? 1 : 0], [0.75, '#ffffff', l.fume ? 0.95 : 0], [1, '#ffffff', 0]]),
  flecks: g([[0, l.light, 1], [0.3, l.body, 1], [0.85, l.deep, 0.9], [1, l.deep, 0]]),
  contact: g([[0, l.glint, 1], [0.5, l.glint, 0.8], [1, l.light, 0]]),
});
const ELEMENTS = { water: look(LOOKS.water), poison: look(LOOKS.poison) };

const sub = { sub: true, phase: undefined } as const;
/** Ground layers run on the impact phase, which spans the three landings, bursting at each one. */
const hit = { phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0 };
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const carrier = (id: string, times: number[], subs: string[]): Omit<Emitter, 'colorOverLifetime'> => ({
  id, phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0,
  lifetime: CARRY, size: 0.01, velocity: [0, H / CARRY, 0], bursts: times.map((time) => ({ time: +time.toFixed(3), count: 1 })),
  shape: { type: 'point' }, space: 'world', subEmitters: deathOf(...subs),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});
/** One burst per landing. */
const landings = (count: number) => AT.map((time) => ({ time, count }));

// Draw order: the wet spot and vapour under everything (-1); glints and contact flash on top (1).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Wet spot: the ground darkens where the drops land, growing a step with every drop, staying to the end.
    id: 'wet_spot', ...hit, maxParticles: 1, speed: 0, lifetime: END - T0 - 0.02, size: 1.2, rotation: [0, 360],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.06, 0.62], [(AT[1]! + 0.05) / (END - T0), 0.66], [(AT[1]! + 0.12) / (END - T0), 0.84],
      [(AT[2]! + 0.05) / (END - T0), 0.87], [(AT[2]! + 0.12) / (END - T0), 1], [1, 1.04]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'stain', order: -1 },
  },
  {
    // Poison only: a thin sickly vapour creeping off the spot (zero alpha for water).
    id: 'fume', ...hit, maxParticles: 8, speed: [0.05, 0.15], lifetime: [1.4, 1.9], size: [0.4, 0.6], rotation: [0, 360],
    bursts: AT.map((t) => ({ time: +(t + 0.08).toFixed(3), count: 2 })),
    shape: { type: 'circle', radius: 0.15 }, space: 'world', velocity: [0.04, 0.22, 0],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'vapour', order: -1 },
  },
  // Carriers: invisible, they lift the bead and the drop to the drip height (a sub emitter is born where its carrier dies).
  carrier('carrier', START, ['bead_rim', 'bead', 'bead_glint']),
  carrier('carrier_drop', START.map((s, i) => s + HANG[i]!), ['drop_rim', 'drop', 'drop_glint']),
  {
    // Bead: gathers, swells and sags, then lets go (the drop takes over where it vanishes). A dark rim behind a lit body
    // and a specular glint give it a readable value structure on both backgrounds.
    id: 'bead_rim', ...sub, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0, lifetime: [0.28, 0.4], size: 0.3,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.15], [0.6, 0.85], [0.9, 1.08], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'bead', ...sub, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0, lifetime: [0.28, 0.4], size: 0.22,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.15], [0.6, 0.85], [0.9, 1.08], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'bead_glint', ...sub, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0, lifetime: [0.28, 0.4], size: 0.08,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.2], [0.5, 0.75], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // The drop: falls under gravity, stretching visibly with speed (dark rim, lit body, specular streak); it dies on the
    // ground as the splash starts.
    id: 'drop_rim', ...sub, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0, lifetime: FALL, size: 0.26,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', gravity: G,
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'drop', ...sub, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0, lifetime: FALL, size: 0.19,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', gravity: G,
    render: { mode: 'stretched', stretch: 0.07, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'drop_glint', ...sub, anchor: 'target', loop: false, rate: 0, maxParticles: 3, speed: 0, lifetime: FALL, size: 0.075,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', gravity: G,
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 1 },
  },
  {
    // Contact splash: the generated crown of droplets, small, rising so its base sits on the ground.
    id: 'splash_water', ...hit, maxParticles: 3, speed: 0, lifetime: [SPLASH_LIFE * 0.92, SPLASH_LIFE * 1.08], size: [SPLASH_SIZE * 0.9, SPLASH_SIZE * 1.1],
    rotation: [-8, 8], bursts: landings(1), shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.35], [0.25, 0.9], [1, 1.05]],
    velocity: [0, (2 * RISE) / SPLASH_LIFE, 0], gravity: (2 * RISE) / SPLASH_LIFE / SPLASH_LIFE,
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 0.95, material: 'splash_water' },
  },
  {
    // The same splash through the poison ramp (each element shows only its own copy).
    id: 'splash_poison', ...hit, maxParticles: 3, speed: 0, lifetime: [SPLASH_LIFE * 0.92, SPLASH_LIFE * 1.08], size: [SPLASH_SIZE * 0.9, SPLASH_SIZE * 1.1],
    rotation: [-8, 8], bursts: landings(1), shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.35], [0.25, 0.9], [1, 1.05]],
    velocity: [0, (2 * RISE) / SPLASH_LIFE, 0], gravity: (2 * RISE) / SPLASH_LIFE / SPLASH_LIFE,
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 0.95, material: 'splash_poison' },
  },
  {
    // Flecks: droplets thrown up and out in arcs, falling back and bouncing once.
    id: 'flecks', ...hit, maxParticles: 48, speed: [0.6, 1.4], lifetime: [0.7, 0.95], size: [0.05, 0.08],
    bursts: landings(14), shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 1.9, 0], gravity: G,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.4 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Contact flash: a bright glint stretched along the ground at the landing, two frames: the peak.
    id: 'contact', ...hit, maxParticles: 3, speed: 0, lifetime: 0.06, size: 0.08, velocity: [2.2, 0, 0],
    bursts: landings(1), shape: { type: 'point' }, space: 'world',
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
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
    // The splash clip: its brightness picks a slate-to-white value ramp; the particle colour adds the element's hue.
    splash_water: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: WATER_RAMP }, { node: 'soft', distance: 0.2 }] },
    splash_poison: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: POISON_RAMP }, { node: 'soft', distance: 0.2 }] },
    // Wet ground: a soft spot with a noise-broken, irregular edge.
    stain: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.4, scroll: [0, 0] },
      { node: 'noise', scale: 1.1, scroll: [0, 0], octaves: 3, seed: 11 },
    ] },
    // Vapour: soft and warped, thinning out by alpha.
    vapour: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.water[e.id]! }) as Emitter),
});
