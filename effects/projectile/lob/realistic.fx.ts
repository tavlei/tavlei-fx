// projectile/lob, realistic (damage; fire, poison, water): a heavy glob lobbed on a high arc from `from` to `to`.
// Wind-up: the glob gathers at the hand (a dark lump that swells, a few drips falling off). Travel: a lumpy dark shell
// (noise-eroded, stretched a little along the flight) round a small hot core that is the brightest thing in the air
// (fire: a white-yellow ember; poison: a pale lime core; water: a white glint), drawing a tapered ribbon behind it and
// leaving its element hanging on the arc (fire: flame licks that turn to grey-brown smoke and falling embers; poison:
// sickly green gas and falling drips; water: thin spray mist and falling droplets). Impact (its own silhouette: a low,
// wide splat, no ring, no star): a short ragged flash; a burst thrown up and out low (fire: ragged blackbody flame
// lumps, pale yellow to dull orange-brown to soot, with a dark red-brown edge; water: a crown of droplets and thin
// sheet tongues thrown up that fall back, no ground disc; poison: lumpy green gas) over soft body lumps in the
// element colour; gobs and drops thrown up in arcs that fall and skip; and a cloud that hangs
// and thins out last (soot, green gas, mist). Each element switches on its own flavour layers; the others keep them at
// zero alpha. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));

const RELEASE = 0.16;
const HIT = 0.82;
const FLIGHT = HIT - RELEASE;

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const water = el === 'water';
  // Shell: the glob's body (fire: charred pitch with a red glow; poison: dark green slime; water: deep blue water).
  const shell = fire ? '#4a1a0e' : water ? p[1] : '#2f5a12';
  // Cloud tint: soot (fire), sickly grey-green gas (poison), pale blue-grey mist (water); low saturation.
  const cloud = fire ? '#4a423c' : water ? '#3e5a74' : '#4a5c36';
  const cloudLit = fire ? '#6e6660' : water ? '#56728c' : '#62744a';
  return {
    swell: g([[0, shell, 0], [0.3, shell, 0.95], [1, shell, 1]]),
    swell_core: g([[0, p[3], 0], [0.5, p[3], 0.8], [1, p[4], 1]]),
    wind_drips: g([[0, p[2], 1], [0.7, p[1], 1], [1, p[1], 0]]),
    wake: g([[0, cloud, 0], [0.12, cloudLit, fire ? 0.5 : water ? 0.38 : 0.55], [0.5, cloud, fire ? 0.35 : water ? 0.22 : 0.4], [1, cloud, 0]]),
    licks: only(el, ['fire'], g([[0, p[4], 0.95], [0.25, p[3], 0.9], [0.55, '#c47a3e', 0.6], [0.8, '#5a4a40', 0.3], [1, '#4a403a', 0]])),
    ribbon: g([[0, p[2], 0], [0.03, fire ? '#b0603a' : p[2], 0.85], [0.97, fire ? '#b0603a' : p[2], 0.85], [1, p[2], 0]]),
    shell: g([[0, shell, 1], [1, shell, 1]]),
    core: g([[0, fire ? p[4] : p[3], 1], [1, fire ? p[4] : p[3], 1]]),
    glint: g([[0, p[4], 0.9], [1, p[4], 0.9]]),
    drops: fire
      ? g([[0, p[4], 1], [0.3, p[3], 1], [0.8, p[2], 0.9], [1, p[1], 0]])
      : g([[0, p[3], 1], [0.3, p[2], 1], [0.8, p[1], 1], [1, p[1], 0]]),
    hit_smoke: g([[0, cloud, 0], [0.08, cloudLit, fire ? 0.75 : water ? 0.6 : 0.75], [0.4, cloud, fire ? 0.55 : water ? 0.4 : 0.55], [1, cloud, 0]]),
    hit_body: fire
      ? g([[0, p[3], 0.95], [0.25, '#d0763a', 0.9], [0.5, '#7a4a30', 0.7], [1, '#4a403a', 0]])
      : water
        ? g([[0, p[4], 0.9], [0.3, p[3], 0.8], [0.6, '#6a9cc8', 0.5], [1, '#6a9cc8', 0]])
        : g([[0, p[3], 0.95], [0.25, p[2], 0.9], [0.55, '#4e7a24', 0.7], [1, '#4e6a3a', 0]]),
    hit_burst: only(el, ['fire'], g([[0, p[4], 1], [0.15, '#f0cc94', 1], [0.4, '#b8845e', 0.9], [0.7, '#5e4436', 0.7], [1, '#3e3430', 0]])),
    hit_crown: only(el, ['water'], g([[0, '#cfe6f4', 1], [0.2, '#7fa8c8', 1], [0.6, '#46729a', 0.95], [1, '#2a4a6e', 0]])),
    hit_sheet: only(el, ['water'], g([[0, '#dcecf6', 0.85], [0.3, '#7ea6c6', 0.8], [0.7, '#4e769a', 0.5], [1, '#3e5a76', 0]])),
    hit_flash: fire ? g([[0, p[4], 1], [0.5, p[3], 0.7], [1, p[2], 0]]) : g([[0, water ? p[3] : p[2], 0.7], [0.5, p[2], 0.45], [1, p[1], 0]]),
    hit_gobs: fire
      ? g([[0, p[4], 1], [0.3, p[3], 1], [0.75, p[2], 0.9], [1, p[1], 0]])
      : g([[0, p[3], 1], [0.25, p[2], 1], [0.8, p[1], 1], [1, p[1], 0]]),
  };
};

/** Gob jets thrown up and out of the splat (the glob comes in along +X, so most splash forward and up). */
const JETS: [string, Vec3][] = [
  ['hit_gobs', [0.9, 2.9, 0.4]],
  ['hit_gobs_b', [-1.2, 3.2, -0.3]],
  ['hit_gobs_c', [0.6, 2.2, 1.2]],
];
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const l = look(p, k);
  for (const [id] of JETS.slice(1)) l[id] = l.hit_gobs!;
  return [k, l];
}));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** A sprite re-spawned every step on the glob, so it rides the flight (aimed: local +X is the flight). */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };

// Draw order: clouds (-1) under the ribbon and glob; the glob shell; core and impact flash on top (1-2).
const emitters: Emitter[] = [
  {
    // Wake: smoke (fire), green gas (poison) or spray mist (water) left hanging on the arc, widening and thinning.
    id: 'wake', phase: 'travel', anchor: 'projectile', loop: true, rate: 55, bursts: [], maxParticles: 70,
    lifetime: [0.7, 1.0], speed: [0.03, 0.12], size: [0.22, 0.32], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.15, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Hit cloud: soot, gas or mist that boils up out of the splat, hangs and thins out last.
    id: 'hit_smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 9,
    lifetime: [0.85, 1.05], speed: [0.2, 0.6], size: [0.55, 0.8], bursts: [{ time: 0.03, count: 5 }, { time: 0.1, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0.3, 0.45, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Wind-up: the glob gathers at the hand, a dark lump swelling before it is thrown.
    id: 'swell', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: RELEASE + 0.01, size: 0.32, shape: { type: 'point' }, space: 'local', colorOverLifetime: [], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.8, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    id: 'swell_core', phase: 'anticipation', anchor: 'source', ...once(),
    lifetime: RELEASE + 0.01, size: 0.12, shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.2], [0.8, 1], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Drips falling off the glob while it gathers.
    id: 'wind_drips', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.3, 0.4], speed: [0.1, 0.3], size: [0.025, 0.035], bursts: [{ time: 0.04, count: 2 }, { time: 0.1, count: 2 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', gravity: 7, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.1 },
  },
  {
    // Ribbon: a tapered streak behind the glob (smoky for fire), darker than the head.
    id: 'ribbon', phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + 0.2, size: 0.16,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    trail: { lifetime: 0.2 / (FLIGHT + 0.2), width: [[0, 1], [1, 0.2]], colorOverTrail: g([[0, '#ffffff', 0.8], [0.5, '#ffffff', 0.45], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Fire: flame licks peeling off the burning glob, rising and cooling to soot.
    id: 'licks', phase: 'travel', anchor: 'projectile', loop: true, rate: 50, bursts: [], maxParticles: 18,
    lifetime: [0.16, 0.26], speed: [0.1, 0.3], size: [0.18, 0.26], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'cloud' },
  },
  {
    // Shell: the lumpy glob itself, a little stretched along the flight (alpha: reads as a solid mass on light ground).
    id: 'shell', ...ride, size: 0.3, velocity: [1, 0, 0], rotation: [0, 360], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'lump' },
  },
  {
    // Drops: embers, drips or droplets shed off the glob, falling and stretched by their speed.
    id: 'drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 34, bursts: [], maxParticles: 26,
    lifetime: [0.3, 0.5], speed: [0.2, 0.6], size: [0.024, 0.036], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', gravity: 6, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    // Core: the hot heart of the glob, leading edge of the shell, the brightest thing in the air.
    id: 'core', ...ride, size: 0.13, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.08, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Glint: a small white-hot point at the front of the core.
    id: 'glint', ...ride, size: 0.05, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
  {
    // Impact body: soft lumps in the element colour thrown up and out low, under the atlases.
    id: 'hit_body', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.3, 0.42], speed: [0.6, 1.4], size: [0.4, 0.6], bursts: [{ time: 0, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0.4, 0.9, 0], gravity: 1.5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'cloud' },
  },
  {
    // Fire: ragged blackbody flame lumps thrown up and out low and wide, cooling to soot with dark red-brown edges.
    id: 'hit_burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.32, 0.5], speed: [0.8, 1.8], size: [0.28, 0.46], bursts: [{ time: 0, count: 6 }, { time: 0.03, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.5, 1.0, 0], gravity: 1, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.15, material: 'burst', order: 1 },
  },
  {
    // Water: a crown of droplets thrown up and out of the splat, falling back and skipping.
    id: 'hit_crown', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 30,
    lifetime: [0.45, 0.7], speed: [0.3, 1.1], size: [0.05, 0.085], bursts: [{ time: 0, count: 18 }, { time: 0.03, count: 10 }],
    shape: { type: 'circle', radius: 0.18 }, space: 'world', velocity: [0.2, 3.1, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.5, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.15, order: 1 },
  },
  {
    // Water: thin sheet tongues shooting up out of the splat, thinning to mist as they fall back.
    id: 'hit_sheet', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.3, 0.45], speed: [0.3, 0.9], size: [0.22, 0.32], bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.15, 2.3, 0], gravity: 5, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'stretched', stretch: 0.1, texture: 'soft_circle', blend: 'alpha', intensity: 1.1, material: 'cloud', order: 1 },
  },
  // Gobs: hot gobs, slime drops or water drops thrown up in arcs, falling and skipping.
  ...JETS.map(([id, v]) => ({
    id, phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.45, 0.65] as [number, number], speed: [0.3, 0.9] as [number, number], size: [0.04, 0.06] as [number, number],
    bursts: [{ time: 0.01, count: 8 }], shape: { type: 'sphere' as const, radius: 0.08 }, space: 'world' as const, velocity: v, gravity: 9.8,
    collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.6]] as [number, number][],
    render: { mode: 'stretched' as const, stretch: 0.05, texture: 'soft_circle', blend: 'alpha' as const, intensity: 1.2, order: 1 },
  })),
  {
    // Flash: a short ragged flash at the landing point, stretched back up along the fall.
    id: 'hit_flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.1, size: 0.42,
    shape: { type: 'point' }, space: 'world', velocity: [0.5, -0.9, 0], rotation: [0, 360], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'cloud', order: 2 },
  },
];

export default defineEffect({
  id: 'projectile/lob',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: RELEASE },
    { name: 'travel', start: RELEASE, end: HIT },
    { name: 'impact', start: HIT, end: 1.1 },
    { name: 'linger', start: 1.1, end: 1.9 },
  ],
  motion: { kind: 'arc', height: 0.9 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.8, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.5, scroll: [0, 0.05], octaves: 2, seed: 9 },
      { node: 'dissolve', from: 0, to: 0.25, edge: 0.25, edgeColor: '#3a3430' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flame lump: warped, noise-eroded, with a dark red-brown burnt edge, so it keeps its shape on a light ground.
    burst: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.2], octaves: 2, seed: 4 },
      { node: 'dissolve', from: 0.05, to: 0.5, edge: 0.3, edgeColor: '#4a1c10' },
      { node: 'soft', distance: 0.3 },
    ] },
    // The glob: a soft sprite warped into an irregular lump (no erosion: it stays solid).
    lump: { nodes: [{ node: 'distortion', strength: 0.18, scale: 1.4, scroll: [0.2, 0.3] }, { node: 'soft', distance: 0.2 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'glob', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0.4], [1, 0.4]], range: 1.0 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.4], [0.4, 0.5], [1, 0]], range: 1.4 },
  ],
  feel: { hitstop: { seconds: 0.04 }, shake: [{ phase: 'impact', amplitude: 0.025, frequency: 22, seconds: 0.12 }] },
});
