// projectile/disc, realistic: a flat spinning blade of element energy thrown from `from` to `to` (damage intensity).
// The head is not a solid disc: it is a whirl of motion-blurred blade edges (crescent sprites lying flat, tilted toward
// the camera and re-rolled at a new spin angle every frame) round a small white-hot hub, so it reads as a buzzing saw
// blade seen at an angle, never as a coin. A thin dark rim blur keeps the blade readable on a light background.
// Spin-up: a short hot streak and a few edge sparks at the hand. Travel: a narrow tapered streak ribbon behind the
// blade (dimmer than the head), a soft element wake (soot, ozone haze, frost mist, toxic gas, spray) and the blade's
// own shed: fire throws embers off its rim and leaves flame licks, lightning crackles with a generated arc flipbook
// (textures/flipbooks/k6lite/electric_arc_s562.png) and blue sparks, ice sheds falling needles, poison and water fling
// drops that arc under gravity. Impact: the blade bites into the target: a soft flash stretched along the cut for two
// frames (the brightest frame), a glowing scar that cools, dense directional sparks or drops flung off the spin side,
// angular chips that fall and bounce once, and a puff thrown back that lingers and drifts. Numbers are art, tuned by eye
// on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

const SPIN = 0.14;
const HIT = 0.6;
const FLIGHT = HIT - SPIN;
const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_s562.png' } as const;

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const hot = el === 'fire' || el === 'lightning';
  // Wake / puff tint: soot, ozone haze, frost mist, toxic gas, spray; all darker and greyer than the blade.
  const smoke = { fire: '#4a403a', lightning: '#3a3c54', ice: '#3e5a6c', poison: '#3a4a24', water: '#34506c' }[el]!;
  // Rim blur: the element's darkest stop, so the whirl keeps an edge on a light background.
  const rim = p[0];
  // Scar: what stays in the cut (glowing metal for fire, charge for lightning, frost, acid, wet).
  return {
    spin_streak: g([[0, p[4], 0.9], [0.5, p[3], 0.6], [1, p[2], 0]]),
    spin_sparks: hot ? g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]]) : g([[0, p[3], 1], [0.5, p[2], 1], [1, p[1], 0]]),
    wake: g([[0, smoke, 0], [0.12, smoke, el === 'fire' ? 0.5 : 0.42], [0.55, smoke, 0.28], [1, smoke, 0]]),
    licks: only(el, ['fire'], g([[0, p[4], 0.9], [0.2, p[3], 0.85], [0.5, '#b8743a', 0.55], [0.8, '#5a4a40', 0.25], [1, '#3a3430', 0]])),
    gas: only(el, ['poison'], g([[0, p[2], 0], [0.15, p[2], 0.55], [0.5, p[1], 0.4], [1, smoke, 0]])),
    streak: g([[0, p[2], 0], [0.03, p[2], 0.7], [0.97, p[2], 0.7], [1, p[2], 0]]),
    streak_core: g([[0, p[3], 0], [0.03, p[3], 0.75], [0.97, p[3], 0.75], [1, p[3], 0]]),
    rim: g([[0, rim, 0.8], [1, rim, 0.8]]),
    blade: g([[0, p[2], 1], [1, p[2], 1]]),
    edge: g([[0, p[3], 1], [1, p[3], 1]]),
    body: g([[0, p[2], 0.55], [1, p[2], 0.55]]),
    glow: g([[0, p[2], 0.22], [1, p[2], 0.22]]),
    hub: g([[0, p[4], 1], [1, p[4], 1]]),
    arc: only(el, ['lightning'], white([[0, 0], [0.1, 0.9], [0.9, 0.9], [1, 0]])),
    shed_hot: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]])),
    shed_drops: only(el, ['ice', 'poison', 'water'], el === 'ice'
      ? g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]])
      : g([[0, p[3], 1], [0.5, p[2], 1], [1, p[1], 0]])),
    hit_smoke: g([[0, smoke, 0], [0.06, smoke, 0.85], [0.35, smoke, 0.6], [1, smoke, 0]]),
    hit_burst: el === 'fire'
      ? g([[0, p[4], 1], [0.2, p[3], 0.9], [0.45, '#b07a4a', 0.6], [0.75, '#5a4a40', 0.3], [1, '#3a3430', 0]])
      : g([[0, p[2], 0.85], [0.3, p[1], 0.6], [0.7, smoke, 0.25], [1, smoke, 0]]),
    // A darker element body under the flash: the burst keeps its shape on a light background.
    hit_shell: g([[0, p[1], 0.85], [0.5, p[1], 0.6], [1, p[0], 0]]),
    hit_arc: only(el, ['lightning'], white([[0, 1], [0.5, 0.8], [1, 0]])),
    scar: g([[0, p[4], 0], [0.08, p[4], 1], [0.3, p[3], 0.85], [0.7, p[2], 0.4], [1, p[1], 0]]),
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [0.8, p[3], 0.3], [1, p[2], 0]]),
    hit_sparks: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]])),
    // Alpha streaks with a darker tail, so the spray reads on a light background too: ice glints, poison and water
    // drops; for fire and lightning, cooling embers and spent sparks beside the additive ones.
    hit_drops: hot ? g([[0, p[2], 1], [0.5, p[1], 1], [1, p[0], 0]]) : g([[0, p[3], 1], [0.4, p[2], 1], [1, p[1], 0]]),
    hit_chips: el === 'fire'
      ? g([[0, '#6a5a50', 1], [0.8, '#4a3e36', 1], [1, '#4a3e36', 0]])
      : el === 'lightning'
        ? g([[0, '#5a5c74', 1], [0.8, '#3c3e52', 1], [1, '#3c3e52', 0]])
        : g([[0, p[3], 1], [0.6, p[2], 1], [1, p[1], 0]]),
  };
};

/** Hit spark jets: id and velocity (m/s). The blade flies +X and spins, so the spray throws back and up off its edge. */
const JETS: [string, Vec3][] = [
  ['hit_sparks', [-3.6, 2.2, 0.4]],
  ['hit_sparks_b', [-2.0, 3.6, -0.5]],
  ['hit_sparks_c', [-3.2, 0.6, 0.8]],
  ['hit_sparks_d', [-0.6, 3.0, 0.2]],
  ['hit_sparks_e', [-2.6, -1.0, -0.6]],
];
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const l = look(p, k);
  for (const [id] of JETS.slice(1)) l[id] = l.hit_sparks!;
  for (const [id] of JETS) l[`wet_${id}`] = l.hit_drops!;
  delete l.hit_drops;
  return [k, l];
}));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the head, re-spawned every step; aimed, so local +X points at `to`. */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [],
  maxParticles: 6, lifetime: 0.025, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** The blade lies flat, tilted 68 degrees toward the camera, spun to a new angle every spawn (a motion-blurred whirl). */
const flat = { rotation3d: [-68, 0, [0, 360]] as [number, number, [number, number]] };
const ribbon = (id: string, size: number, len: number, blend: 'alpha' | 'additive'): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + len, size, shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [],
  trail: { lifetime: len / (FLIGHT + len), width: [[0, 1], [0.5, 0.6], [1, 0.1]], colorOverTrail: g([[0, '#ffffff', 1], [0.5, '#ffffff', 0.6], [1, '#ffffff', 0]]), minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'streak', blend, intensity: blend === 'additive' ? 1.3 : 1 },
});
const mesh = (blend: 'alpha' | 'additive', intensity: number, order: number, texture: 'ring' | 'soft_circle') =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture, blend, intensity, cull: 'none' as const, order });

// Draw order: wake and puffs (-1); streak ribbons, sparks and drops (0); the flat blade meshes (1-3); hub, flash (4).
const emitters: Emitter[] = [
  {
    // Wake: soot, ozone haze, frost mist, gas or spray hanging along the flight line and drifting up.
    id: 'wake', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 60,
    lifetime: [0.7, 1.0], speed: [0.05, 0.2], size: [0.26, 0.4], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Poison: a thicker green gas peeling off the blade.
    id: 'gas', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 24,
    lifetime: [0.45, 0.7], speed: [0.1, 0.3], size: [0.22, 0.32], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Hit puff thrown back off the cut, hanging and drifting up long after the hit.
    id: 'hit_smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    lifetime: [1.0, 1.25], speed: [0.2, 0.5], size: [0.5, 0.75], bursts: [{ time: 0.01, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [-0.5, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fire: flame licks peeling off the rim, cooling to soot.
    id: 'licks', phase: 'travel', anchor: 'projectile', loop: true, rate: 50, bursts: [], maxParticles: 20,
    lifetime: [0.16, 0.26], speed: [0.1, 0.3], size: [0.16, 0.24], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.18 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  ribbon('streak', 0.11, 0.24, 'alpha'),
  ribbon('streak_core', 0.035, 0.12, 'additive'),
  {
    // Shed off the spinning rim: embers (fire) or crackle sparks (lightning), flung out and falling.
    id: 'shed_hot', phase: 'travel', anchor: 'projectile', loop: true, rate: 70, bursts: [], maxParticles: 40,
    lifetime: [0.25, 0.45], speed: [0.8, 1.6], size: [0.018, 0.03], shape: { type: 'circle', radius: 0.22 },
    space: 'world', gravity: 4, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    // Shed off the spinning rim: needles (ice) or drops (poison, water) flung out and arcing down.
    id: 'shed_drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 55, bursts: [], maxParticles: 34,
    lifetime: [0.3, 0.5], speed: [0.7, 1.3], size: [0.022, 0.034], shape: { type: 'circle', radius: 0.22 },
    space: 'world', gravity: 7, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Spin-up: the blade's edge whips forward off the hand, a short hot streak.
    id: 'spin_streak', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.04),
    lifetime: 0.1, size: 0.06, shape: { type: 'point' }, space: 'local', velocity: [6, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'additive', intensity: 1.6 },
  },
  {
    id: 'spin_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.18, 0.3], speed: [1.2, 2.0], size: [0.016, 0.024], bursts: [{ time: 0.06, count: 8 }],
    shape: { type: 'circle', radius: 0.15 }, space: 'world', gravity: 5, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  // The blade, flat and tilted: a translucent noise-broken saucer of element haze (spin flicker), a dark lip under the
  // leading rim, the hot leading rim (motion-blurred, so it is brightest at the front) and a dimmer trailing rim.
  { id: 'body', ...ride, size: 0.46, ...flat, render: { ...mesh('additive', 0.8, 1, 'soft_circle'), material: 'haze' } },
  { id: 'rim', ...ride, size: 0.64, ...flat, render: { ...mesh('alpha', 1, 1, 'ring'), material: 'broken_dark' } },
  { id: 'blade', ...ride, size: 0.56, ...flat, render: { ...mesh('alpha', 1, 2, 'ring'), material: 'broken' } },
  { id: 'edge', ...ride, size: 0.53, ...flat, render: { ...mesh('additive', 1.8, 3, 'ring'), material: 'broken_fine' } },
  {
    // A low glow round the blade (small, so it does not turn the head into an orb).
    id: 'glow', ...ride, size: 0.55,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    // Lightning: crackling arcs round the blade from the generated arc flipbook, every frame of it.
    id: 'arc', ...ride, rate: 0, loop: false, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: FLIGHT, size: 0.62,
    rotation: [0, 360], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.2, material: 'clip', order: 3 },
  },
  {
    // The hub: a small white-hot core, the brightest point of the head.
    id: 'hub', ...ride, size: 0.18, render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3, order: 4 },
  },
  {
    // Impact: the scar the blade cuts into the target, glowing and cooling, a little longer than the flash.
    id: 'scar', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.55, size: 0.07, shape: { type: 'point' },
    space: 'local', velocity: [0, 1, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.5, texture: 'streak', blend: 'additive', intensity: 1.8, order: 4 },
  },
  {
    // Fire: a blackbody burst off the cut; others: a coloured puff of the element (mist, gas, spray, ozone).
    id: 'hit_burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.22, 0.32], speed: [0.4, 0.9], size: [0.4, 0.55], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-0.7, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // Lightning: a short arc starburst where the blade bites.
    id: 'hit_arc', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.3, size: 0.8, rotation: [0, 360],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.4, material: 'clip', order: 4 },
  },
  {
    // Angular chips (soot-blackened metal, frost, gel) knocked off the cut: they arc down and bounce once.
    id: 'hit_chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.6, 0.9], speed: [0.8, 1.8], size: [0.03, 0.05], bursts: [{ time: 0.01, count: 10 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [-1.4, 1.4, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.5 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // Sparks (embers, crackle, frost glints, drops): dense jets flung off the spin side, falling and skipping.
  ...JETS.map(([id, v], i): Emitter => ({
    id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.25, 0.55], speed: [0, 0.6], size: [0.018, 0.032], bursts: [{ time: i % 2 ? 0.02 : 0, count: 8 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: v, gravity: 8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  })),
  // The same jets as alpha streaks with gravity: drops and shards (ice, poison, water), cooling embers (fire, lightning).
  ...JETS.map(([id, v], i): Emitter => ({
    id: `wet_${id}`, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    lifetime: [0.3, 0.6], speed: [0, 0.5], size: [0.024, 0.04], bursts: [{ time: i % 2 ? 0.02 : 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: v, gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.6 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  })),
  {
    id: 'hit_shell', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, lifetime: [0.22, 0.3],
    speed: [0.2, 0.5], size: [0.45, 0.6], bursts: [{ time: 0, count: 3 }], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-0.4, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: 3 },
  },
  {
    // The bite: a soft, noise-broken flash spread along the cut, two frames, the brightest moment.
    id: 'hit_flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.17, size: 0.5, shape: { type: 'point' },
    space: 'local', rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'cloud', order: 4 },
  },
];

export default defineEffect({
  id: 'projectile/disc',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: SPIN },
    { name: 'travel', start: SPIN, end: HIT },
    { name: 'impact', start: HIT, end: 0.9 },
    { name: 'linger', start: 0.9, end: 1.8 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2420' },
      { node: 'soft', distance: 0.3 },
    ] },
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    // The spinning blade: soft rings broken by noise into arcs; re-rolled at a new angle every spawn, so they flicker
    // like a motion-blurred saw edge, never a clean ring.
    haze: { nodes: [
      { node: 'noise', scale: 1.6, scroll: [0, 0], octaves: 2, seed: 9 },
      { node: 'dissolve', from: 0.3, to: 0.3, edge: 0.25, edgeColor: '#ffffff' },
    ] },
    broken: { nodes: [
      { node: 'noise', scale: 1.4, scroll: [0, 0], octaves: 2, seed: 3 },
      { node: 'dissolve', from: 0.4, to: 0.4, edge: 0.15, edgeColor: '#ffe0a0' },
    ] },
    broken_dark: { nodes: [
      { node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 2, seed: 4 },
      { node: 'dissolve', from: 0.35, to: 0.35, edge: 0.15, edgeColor: '#1a1410' },
    ] },
    broken_fine: { nodes: [
      { node: 'noise', scale: 2.2, scroll: [0, 0], octaves: 2, seed: 7 },
      { node: 'dissolve', from: 0.45, to: 0.45, edge: 0.12, edgeColor: '#ffffff' },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'blade', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0.3], [1, 0.3]], range: 0.9 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.6], [1, 0]], range: 1.2 },
  ],
  feel: { hitstop: { seconds: 0.03 } },
});
