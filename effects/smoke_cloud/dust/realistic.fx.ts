// smoke_cloud/dust, realistic (earth, neutral; basic): a small dust cloud kicked up off the ground, the kind a landing
// or a scuffle leaves. A billowing dust mass swells and rises slowly (procedural textures/procedural/smoke_billow.png,
// lit from the top, soft wispy edge), a low wide ground kick (textures/procedural/dust_kick.png) rolls out from its
// base along the ground either side and settles, a soft skirt spreads on the ground, angular grit chips
// arc out under gravity and skip once, and thin haze hangs on and fades over the last two seconds. The atlases stay
// white: their brightness picks a dull dust ramp (luma ramp); the other layers carry dull tan-brown or warm grey. No flash, no rings. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

// Procedural volumetric flipbooks (tools/textures/procedural/burst_atlases.py, 8x8 at 256 px), lit from the top.
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const BILLOW = { file: 'textures/procedural/smoke_billow.png' } as const;
const KICK = { file: 'textures/procedural/dust_kick.png' } as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const once = { loop: false, rate: 0, speed: 0 } as const;

type Tones = { lit: string; body: string; shade: string; grit: string; gritDark: string; haze: string };
/** Desaturated dust tones (lit top, body, shadowed base); earth from its ramp (#6b4a26 .. #dcc07a), neutral a plain warm grey that matches the dust body. */
const TONES: Record<'earth' | 'neutral', Tones> = {
  earth: { lit: '#c8b088', body: '#a08868', shade: '#6e5a44', grit: '#866c50', gritDark: '#54422e', haze: '#8c7a62' },
  neutral: { lit: '#aca69c', body: '#8c867c', shade: '#605b54', grit: '#7a756c', gritDark: '#4c4842', haze: '#807a72' },
};

const W = '#ffffff';
/** Dust body by the clip's brightness: one ochre-to-grey-brown ramp, so thin edges stay ochre instead of going grey. */
const DUST_RAMP: Gradient = g([[0, '#4a3826', 1], [0.35, '#685034', 1], [0.7, '#856a46', 1], [1, '#9c825c', 1]]);
const look = (c: Tones): Record<string, Gradient> => ({
  skirt: g([[0, c.shade, 0], [0.1, c.shade, 0.5], [0.5, c.haze, 0.32], [1, c.haze, 0]]),
  kick_carrier: g([[0, W, 0], [1, W, 0]]),
  roll: g([[0, W, 0.9], [0.6, W, 0.85], [1, W, 0.7]]),
  puff: g([[0, W, 0], [0.04, W, 0.5], [0.09, W, 1], [0.45, W, 0.94], [0.62, W, 0.7], [0.76, W, 0.36], [0.9, W, 0], [1, W, 0]]),
  puff_b: g([[0, W, 0], [0.06, W, 0.6], [0.11, W, 0.9], [0.45, W, 0.88], [0.7, W, 0.62], [0.85, W, 0.28], [0.96, W, 0], [1, W, 0]]),
  grit: g([[0, c.grit, 1], [0.6, c.gritDark, 1], [0.88, c.gritDark, 1], [1, c.gritDark, 0]]),
  sand: g([[0, c.body, 0], [0.1, c.body, 0.9], [0.7, c.shade, 0.7], [1, c.shade, 0]]),
  haze: g([[0, c.haze, 0], [0.25, c.haze, 0.3], [0.65, c.haze, 0.2], [1, c.haze, 0]]),
});
const ELEMENTS = { earth: look(TONES.earth), neutral: look(TONES.neutral) };

const emitters: Emitter[] = [
  {
    // Skirt: a soft, noise-eroded ground layer of dust that spreads out under the cloud.
    id: 'skirt', phase: 'impact', anchor: 'target', ...once, maxParticles: 3,
    lifetime: [1.8, 2.1], size: [1.6, 2.0], bursts: [{ time: 0.02, count: 3 }], rotation: [0, 360],
    shape: { type: 'circle', radius: 0.25 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.25, 0.9], [1, 1.35]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'ground', order: -1 },
  },
  {
    // Billow, back: a second, later billowing mass behind the main one (procedural textures/procedural/smoke_billow.png,
    // lit from the top, soft wispy edge), so the cloud is not one round blob.
    id: 'puff_b', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 3.4, size: 1.5, bursts: [{ time: 0.1, count: 1 }], rotation: [-8, 8],
    shape: { type: 'point' }, space: 'world', velocity: [-0.2, 0.2, -0.2], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [1, 1.25]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BILLOW, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Billow: the main dust mass swelling and climbing slowly, a little to the right.
    id: 'puff', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 3.5, size: 2.1, bursts: [{ time: 0.03, count: 1 }], rotation: [-6, 6],
    shape: { type: 'point' }, space: 'world', velocity: [0.08, 0.24, 0], gravity: 0.04, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.85], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: BILLOW, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Kick carrier: an invisible point that rises 0.5 m in 0.02 s and drops the ground kick there, so the kick
    // atlas's ground line (0.21 of the quad below its centre) sits on the ground.
    id: 'kick_carrier', phase: 'impact', anchor: 'target', ...once, maxParticles: 1,
    lifetime: 0.02, size: 0.01, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    velocity: [0, 25, 0], colorOverLifetime: [],
    subEmitters: [{ trigger: 'death', emitter: 'roll' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Ground kick: one low, wide dust burst (procedural textures/procedural/dust_kick.png) that rolls out sideways
    // along the ground from the base of the cloud, then sinks and settles.
    id: 'roll', sub: true, anchor: 'target', ...once, maxParticles: 1,
    lifetime: 2.2, size: 2.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material: 'clip' },
  },
  {
    // Grit: dark angular chips thrown out at about 45 degrees, falling, skipping once, then gone.
    id: 'grit', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    lifetime: [1.3, 1.7], speed: [0.8, 1.7], size: [0.07, 0.13], rotation: [0, 360],
    bursts: [{ time: 0, count: 12 }, { time: 0.06, count: 6 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 9.8, velocity: [0.3, 2.0, 0.1],
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.75, lifetimeLoss: 0.05 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.95], [1, 0.6]],
    // Angular stone chips (procedural rock_chips 4x4 atlas, one random chip each); grey luma, the keys give the hue.
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Sand: fine grains sifting down out of the rising cloud as it slows.
    id: 'sand', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
    lifetime: [0.5, 0.8], speed: [0, 0.2], size: [0.018, 0.026], bursts: [{ time: 0, count: 10 }, { time: 0.35, count: 10 }],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0.1, 0.9, 0], gravity: 4,
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Haze: thin dust that hangs where the cloud was and thins out slowly.
    id: 'haze', phase: 'hold', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [3.0, 3.3], speed: [0.1, 0.2], size: [1.3, 1.7], bursts: [{ time: 0.2, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0.08, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
];

export default defineEffect({
  id: 'smoke_cloud/dust',
  style: 'realistic',
  taxonomy: { role: 'smoke_cloud', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 3.6,
  seed: 3,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 1.0 },
    { name: 'linger', start: 1.0, end: 2.4 },
    { name: 'dissipation', start: 2.4, end: 3.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // The atlases stay white (white tint); the clip's brightness picks the dust ramp shared by both
    // elements (one ochre-to-grey-brown ramp; the skirt, grit and haze carry the element tone), soft against the ground.
    clip: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST_RAMP }, { node: 'soft', distance: 0.7 }] },
    // Ground skirt: a soft blob with warped edges, no erosion (holes read as dirt patches on the floor).
    ground: { nodes: [{ node: 'distortion', strength: 0.05, scale: 0.9, scroll: [0.03, 0.03] }, { node: 'soft', distance: 0.2 }] },
    // Haze: a soft blob with slightly warped edges (no erosion: holes read as dark chips).
    cloud: { nodes: [
      { node: 'distortion', strength: 0.05, scale: 0.9, scroll: [0.05, 0.05] },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.earth[e.id]! })),
});
