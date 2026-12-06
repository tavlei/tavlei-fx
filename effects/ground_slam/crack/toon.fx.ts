import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
// ground_slam/crack, toon: a fist or weapon slams the ground and splits it. Anticipation: a dust ring sucks in to the
// point of contact. Impact: a two-frame star flash (dark-backed), a short shock ring (a band below the crack), and the
// ground tears open: angular zigzag fissures that taper to sharp tips grow out of a small broken core in three steps
// (40 %, 70 %, full length; tools/textures/crack.py --sharp). Every step is three aligned decals: a dark lip, a mid rim
// band and a hot bright fissure that ends before the lip's tip, so the crack reads as a lit split on any background.
// Rocks hop out and dust puffs sit on the ground. Hold: the crack cools one ramp stop at a time; a few embers rise.
// Dissipation: lip, rim and fissure step down in alpha together and are gone by the last frame. Elevated rig view.
// Decals use the default layer order: with order -1 the file-texture decals did not show in the web render.
const ROT_A = 12;
const crackTex = (layer: 'lip' | 'rim' | 'core', stage: '' | '_s1' | '_s2') => ({ file: `textures/toon/crack_sharp_${layer}${stage}.png` });
const CRACK_SIZE = 3.1;
/** Grow steps (frames 2, 3, 4): [texture stage, phase, burst time in it, lifetime]; the full crack holds, cools, steps out. */
const STAGES = [['_s1', 'impact', 0, 0.12], ['_s2', 'impact', 0.12, 0.17], ['', 'hold', 0.09, 0.95]] as const;
const crackLayers = (p: Palette): Emitter[] =>
  STAGES.flatMap(([stage, phase, time, life]) => {
    const full = stage === '';
    // Full crack: hot for its first frame, one ramp stop cooler to frame 8, one more stop cooler, then only the lip is
    // left as one flat faint shape (rim and fissure out, so no stacked half-alpha bands read as a double outline).
    const fade = (c0: string, c1: string, c2: string, last = 0) => full
      ? bandsAt([[0, c0, 1], [0.15, c1, 1], [0.56, c2, 1], [0.78, c2, last]])
      : bandsAt([[0, c0, 1]]);
    const decal = (id: string, layer: 'lip' | 'rim' | 'core', grad: Gradient): Emitter => em({
      id, phase, lifetime: life, size: CRACK_SIZE, rotation: ROT_A, bursts: [{ time, count: 1 }],
      colorOverLifetime: grad,
      render: { mode: 'horizontal', texture: crackTex(layer, stage), blend: 'alpha', intensity: 1 },
    });
    const sfx = full ? '' : stage;
    return [
      decal(`lip${sfx}`, 'lip', fade(p[0], p[0], p[0], 0.4)),
      decal(`crack${sfx}`, 'rim', fade(p[3], p[2], p[1])),
      decal(`fissure${sfx}`, 'core', fade(p[4], p[3], p[2])),
    ];
  });
const build = (p: Palette): Emitter[] => [
  ...crackLayers(p),
  // Anticipation: a dark dust ring pulled in to the contact point.
  em({
    id: 'suck', phase: 'anticipation', lifetime: 0.15, size: 1.6,
    colorOverLifetime: bandsAt([[0, p[1], 0.5], [0.5, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.3, size: 2.6,
    colorOverLifetime: bandsAt([[0, p[2], 0.6], [0.3, p[1], 0.5], [0.6, p[1], 0.3], [0.82, p[1], 0.12]]),
    sizeOverLifetime: [[0, 0.15], [0.35, 0.85], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Dust on the ground around the contact: dropped at once (strong gravity + collision), flat mid-value puffs.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.55, 0.75], size: [0.45, 0.6], maxParticles: 12, rotation: [0, 360],
    bursts: [{ time: 0.02, count: 8 }], shape: { type: 'sphere', radius: 0.9 }, space: 'world',
    gravity: 200, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 0 },
    colorOverLifetime: bandsAt([[0, p[2], 0.85], [0.45, p[1], 0.75], [0.8, p[1], 0.35]]),
    sizeOverLifetime: [[0, 0], [0.2, 0], [0.32, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rocks', phase: 'impact', lifetime: [0.55, 0.7], size: [0.14, 0.22], speed: [2, 3.2], maxParticles: 14, rotation: [0, 360],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world', velocity: [0, 2.8, 0], gravity: 12,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.45, p[1], 1], [0.8, p[1], 0.5]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'embers', phase: 'hold', lifetime: [0.45, 0.6], size: [0.11, 0.15], speed: [0.3, 0.8], maxParticles: 12,
    bursts: [{ time: 0, count: 6 }, { time: 0.15, count: 4 }], shape: { type: 'sphere', radius: 0.8 }, space: 'world', velocity: [0, 1.3, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 1], [0.75, 0.7], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 2.15, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.9], [0.8, p[0], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 1.8, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 0.9], [0.8, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'ground_slam/crack',
  style: 'toon',
  taxonomy: { role: 'ground_slam', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.15 },
    { name: 'impact', start: 0.15, end: 0.35 },
    { name: 'hold', start: 0.35, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.earth!),
  rigView: 'elevated',
  lights: [{ id: 'crack_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.6], [0.35, 0.5], [1, 0]], range: 3 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.16, frequency: 22, seconds: 0.3 }], hitstop: { seconds: 0.07 } },
});
