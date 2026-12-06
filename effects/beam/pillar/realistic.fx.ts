// beam/pillar, realistic (fire, game_changer): a towering column of fire that erupts from the ground under the target
// and roars for a second and a half. Anticipation: the ground heats: a dull glow spreads under the spot, smoke and grit
// creep in along the ground and the first embers lift. Release: the ground bursts: a white-hot flash stretched up the
// column for two frames, a dust skirt rolls out along the ground (no ring), dark grit is thrown up at about 45 degrees
// and falls, and hot sparks jet out. Hold: a white-yellow heart flows up inside a body of lumpy flame puffs racing
// upward, cooling from white-yellow through orange to dull red as they climb; flame tongues lick out round the base,
// embers spiral up and thick soot smoke boils off the column. Dissipation: the column chokes off from the ground up and
// the base flames die down. Linger: the smoke column drifts and thins for about two seconds over a scorched, smoking
// patch with dying embers. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml fire ramp, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

const T_REL = 0.48;
const T_HOLD = 0.66;
const T_OFF = 2.2;
const T_LINGER = 2.8;
const END = 4.4;
/** Column height (m): the top stays above the frame; the half below the ground is hidden by it. */
const H = 9;
/** Rise speed of the column's flame (m/s). */
const UP = 5;

const look = (p: Palette): Record<string, Gradient> => {
  const flame = g([[0, p[4], 0.75], [0.15, '#f4c486', 0.8], [0.38, '#d08048', 0.7], [0.62, '#86503a', 0.5], [0.85, '#5a4c46', 0.28], [1, '#5a4c46', 0]]);
  return {
    // Ground and residue.
    ground_glow: g([[0, p[1], 0], [0.6, p[2], 0.55], [1, p[3], 0.8]]),
    scorch: g([[0, '#1c1412', 0], [0.04, '#1c1412', 0.85], [0.75, '#1c1412', 0.7], [1, '#1c1412', 0]]),
    smoulder: g([[0, p[3], 0.85], [0.2, p[2], 0.8], [0.5, '#7a2a10', 0.6], [1, '#2a1e1a', 0]]),
    creep: g([[0, '#5a504a', 0], [0.3, '#5a504a', 0.55], [1, '#5a504a', 0]]),
    skirt: g([[0, '#6a5e56', 0], [0.08, '#6a5e56', 0.65], [0.6, '#5e5650', 0.35], [1, '#5e5650', 0]]),
    soot: g([[0, '#5a4e48', 0], [0.25, '#5a4e48', 0.5], [0.55, '#5e5650', 0.36], [1, '#66605c', 0]]),
    soot_late: g([[0, '#4a3e38', 0], [0.08, '#4a3e38', 0.5], [0.5, '#504844', 0.34], [1, '#5c5652', 0]]),
    haze: g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.7], [0.85, '#ffffff', 0.7], [1, '#ffffff', 0]]),
    // Column.
    body: flame,
    body_rise: flame,
    licks: g([[0, p[4], 0.8], [0.2, '#f4c486', 0.85], [0.5, '#d08048', 0.7], [0.8, '#7a4430', 0.35], [1, '#3a2e2a', 0]]),
    licks_off: g([[0, '#f4c486', 0.75], [0.3, '#d08048', 0.65], [0.7, '#7a4430', 0.35], [1, '#3a2e2a', 0]]),
    hot: g([[0, '#ffffff', 0.8], [0.3, p[4], 0.6], [0.7, p[3], 0.3], [1, p[2], 0]]),
    // Eruption.
    flash_back: g([[0, '#7a2a10', 0.9], [0.5, '#5a2a18', 0.5], [1, '#3a2a24', 0]]),
    flash: g([[0, '#ffffff', 1], [0.35, p[4], 0.9], [0.7, p[3], 0.5], [1, p[2], 0]]),
    burst: g([[0, p[4], 1], [0.15, '#f6c27e', 1], [0.45, '#d07a44', 0.85], [0.75, '#7a4a36', 0.45], [1, '#3a2e2a', 0]]),
    sparks: g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    debris: g([[0, p[3], 1], [0.2, p[2], 1], [0.45, '#6a4a38', 1], [0.85, '#5a4638', 1], [1, '#5a4638', 0]]),
    embers: g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]]),
    embers_lift: g([[0, p[3], 0], [0.2, p[3], 0.9], [1, p[2], 0]]),
  };
};

const LOOK = look(FIRE);
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
const column = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius * 1.25, height: H, segments: 32 });

/** Spark jets thrown out of the eruption: id and velocity (m/s). */
const JETS: [string, Vec3][] = [['sparks', [2.2, 4.0, 0.4]], ['sparks_b', [-2.4, 3.7, -0.3]], ['sparks_c', [0.4, 4.6, 1.2]]];
for (const [id] of JETS.slice(1)) LOOK[id] = LOOK.sparks!;

const emitters: Emitter[] = [
  // ---- ground: scorch and residue under everything ----
  {
    id: 'scorch', phase: 'release', anchor: 'target', ...once(0.02), lifetime: END - T_REL - 0.05, size: 2.4, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  {
    id: 'ground_glow', phase: 'anticipation', anchor: 'target', ...once(), lifetime: T_REL + 0.04, size: 2.2, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [1, 1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud', order: -2 },
  },
  {
    // The scorched patch smoulders after the column: glowing, cooling to a dark burn.
    id: 'smoulder', phase: 'dissipation', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2,
    lifetime: 1.9, speed: 0, size: 1.5, rotation: [0, 360], shape: { type: 'point' },
    space: 'world', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'cloud', order: -2 },
  },
  {
    id: 'creep', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 7 }, { time: 0.12, count: 5 }], maxParticles: 14,
    lifetime: [0.4, 0.62], speed: [-0.9, -0.2], size: [0.7, 1.3], rotation: [0, 360], shape: { type: 'circle', radius: 0.9 },
    space: 'world', velocity: [0, 0.05, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 0.85]],
    // Lying on the ground: overlapping flat swells of dust drawn in toward the spot, not a ring of standing puffs.
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'skirt', phase: 'release', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.02, count: 12 }, { time: 0.08, count: 8 }], maxParticles: 22,
    lifetime: [0.9, 1.6], speed: [0.15, 1.0], size: [0.5, 1.0], rotation: [0, 360], shape: { type: 'circle', radius: 0.4 },
    space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]], collision: { plane: 'ground', bounce: 0, dampen: 0.5, lifetimeLoss: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Soot boiling off the column and climbing out of the frame; it slows as it rises.
    id: 'soot', phase: 'hold', anchor: 'target', loop: true, rate: 14, bursts: [{ time: 0, count: 4 }], maxParticles: 40,
    lifetime: [1.4, 1.7], speed: [0.2, 0.7], size: [0.6, 1.2], rotation: [0, 360], shape: { type: 'circle', radius: 0.3 },
    space: 'world', velocity: [0, 1.4, 0], gravity: 0.6, colorOverLifetime: [], noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    id: 'soot_late', phase: 'dissipation', anchor: 'target', loop: true, rate: 8, bursts: [], maxParticles: 12,
    lifetime: [1.4, 1.6], speed: [0.3, 0.7], size: [0.9, 1.2], rotation: [0, 360], shape: { type: 'circle', radius: 0.4 },
    space: 'world', velocity: [0, 1.4, 0], gravity: 0.5, colorOverLifetime: [], noise: { strength: 0.3, frequency: 0.8, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.45]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // ---- the column ----
  {
    id: 'haze', phase: 'hold', anchor: 'target', ...once(), lifetime: T_OFF - T_HOLD, size: 1, colorOverLifetime: [],
    shape: { type: 'point' }, space: 'local',
    render: { mode: 'mesh', mesh: column(0.6), texture: 'disc', blend: 'alpha', intensity: 1, material: 'heat_haze' },
  },
  {
    // Body: lumpy flame puffs racing up the column, widening and cooling as they climb.
    id: 'body', phase: 'hold', anchor: 'target', loop: true, rate: 130, bursts: [{ time: 0, count: 20 }], maxParticles: 120,
    lifetime: [0.4, 0.52], speed: [0.1, 0.5], size: [0.7, 0.88], rotation: [0, 360], shape: { type: 'circle', radius: 0.22 },
    space: 'world', velocity: [0, UP, 0], colorOverLifetime: [], noise: { strength: 0.08, frequency: 3, scrollSpeed: 1, octaves: 2 },
    sizeOverLifetime: [[0, 0.45], [0.4, 0.9], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.35, material: 'flame' },
  },
  {
    // The eruption's first rise: the same flame shooting up out of the ground.
    id: 'body_rise', phase: 'release', anchor: 'target', loop: true, rate: 150, bursts: [{ time: 0, count: 16 }], maxParticles: 60,
    lifetime: [0.36, 0.46], speed: [0.1, 0.5], size: [0.8, 0.95], rotation: [0, 360], shape: { type: 'circle', radius: 0.25 },
    space: 'world', velocity: [0, UP * 1.05, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.4, 0.9], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flame' },
  },
  {
    // Tongues licking out round the base.
    id: 'licks', phase: 'hold', anchor: 'target', loop: true, rate: 40, bursts: [], maxParticles: 30,
    lifetime: [0.35, 0.55], speed: [0.8, 1.6], size: [0.45, 0.65], rotation: [0, 360], shape: { type: 'circle', radius: 0.35 },
    space: 'world', velocity: [0, 1.6, 0], gravity: -1, colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.35, material: 'flame' },
  },
  {
    id: 'licks_off', phase: 'dissipation', anchor: 'target', loop: true, rate: 18, bursts: [], maxParticles: 14,
    lifetime: [0.3, 0.45], speed: [0.4, 0.9], size: [0.35, 0.5], rotation: [0, 360], shape: { type: 'circle', radius: 0.35 },
    space: 'world', velocity: [0, 1.2, 0], gravity: -0.8, colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flame' },
  },


  {
    id: 'hot', phase: 'hold', anchor: 'target', loop: true, rate: 90, bursts: [], maxParticles: 50,
    lifetime: [0.35, 0.45], speed: [0, 0.2], size: [0.32, 0.42], rotation: [0, 360], shape: { type: 'circle', radius: 0.1 },
    space: 'world', velocity: [0, UP, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3, material: 'flame', order: 1 },
  },
  {
    id: 'embers', phase: 'hold', anchor: 'target', loop: true, rate: 45, bursts: [], maxParticles: 80,
    lifetime: [0.7, 1.05], speed: [0.5, 1.2], size: [0.03, 0.045], shape: { type: 'circle', radius: 0.5 }, space: 'world',
    velocity: [0, 1.8, 0], noise: { strength: 0.35, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    id: 'embers_lift', phase: 'anticipation', anchor: 'target', loop: true, rate: 24, bursts: [], maxParticles: 16,
    lifetime: [0.5, 0.8], speed: [0.2, 0.5], size: [0.025, 0.035], shape: { type: 'circle', radius: 0.6 }, space: 'world',
    velocity: [0, 1.4, 0], noise: { strength: 0.2, frequency: 1.2, scrollSpeed: 0.6, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // ---- eruption ----
  {
    id: 'burst', phase: 'release', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 10 }], maxParticles: 12,
    lifetime: [0.4, 0.6], speed: [1.2, 2.2], size: [0.6, 0.85], rotation: [0, 360], shape: { type: 'circle', radius: 0.3 },
    space: 'world', velocity: [0, 1.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.25, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'flame' },
  },
  {
    id: 'flash_back', phase: 'release', anchor: 'target', ...once(), lifetime: 0.16, size: 0.9,
    shape: { type: 'point' }, space: 'world', velocity: [0, -0.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.05]],
    render: { mode: 'stretched', stretch: 4.5, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Flash: white-hot, stretched up the column, two frames.
    id: 'flash', phase: 'release', anchor: 'target', ...once(), lifetime: 0.15, size: 0.6,
    shape: { type: 'point' }, space: 'world', velocity: [0, -0.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'stretched', stretch: 4.5, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
  ...JETS.map(([id, v]): Emitter => ({
    id, phase: 'release', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 16 }], maxParticles: 20,
    lifetime: [0.5, 0.9], speed: [0.6, 2.2], size: [0.035, 0.05], shape: { type: 'circle', radius: 0.3 }, space: 'world',
    velocity: v, gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, order: 1 },
  })),
  {
    // Grit thrown up at about 45 degrees, falling, bouncing once and settling.
    id: 'debris', phase: 'release', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.02, count: 16 }], maxParticles: 18,
    lifetime: [1.1, 1.5], speed: [2.2, 3.6], size: [0.035, 0.055], shape: { type: 'circle', radius: 0.4 }, space: 'world',
    velocity: [0, 3.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.25, dampen: 0.7, lifetimeLoss: 0 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'beam/pillar',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['point'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_REL },
    { name: 'release', start: T_REL, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_OFF },
    { name: 'dissipation', start: T_OFF, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: LOOK } },
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Flame puffs: lightly warped; no erosion (eroded flame went to black specks as it cooled).
    flame: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 },
      { node: 'soft', distance: 0.4 },
    ] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.012, scale: 3, scroll: [0, -0.8], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: LOOK[e.id]! })),
  lights: [
    { id: 'heat', anchor: 'target', phase: 'anticipation', color: '#ff8a40', intensity: [[0, 0], [1, 2]], range: 2.5 },
    { id: 'erupt', anchor: 'target', phase: 'release', color: '#ffd8a0', intensity: [[0, 6], [1, 3.5]], range: 3.5 },
    { id: 'roar', anchor: 'target', phase: 'hold', color: '#ffb46a', intensity: [[0, 3.5], [0.2, 3], [0.45, 3.8], [0.7, 3.1], [1, 3.5]], range: 3.2 },
    { id: 'die', anchor: 'target', phase: 'dissipation', color: '#ff9a50', intensity: [[0, 4], [1, 0.6]], range: 3.5 },
    { id: 'smoulder', anchor: 'target', phase: 'linger', color: '#ff7a3a', intensity: [[0, 0.6], [1, 0]], range: 2 },
  ],
  feel: { shake: [
    { phase: 'anticipation', amplitude: 0.01, frequency: 18, seconds: 0.45 },
    { phase: 'release', amplitude: 0.06, frequency: 20, seconds: 0.3 },
  ] },
});
