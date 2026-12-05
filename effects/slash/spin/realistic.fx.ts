// slash/spin, realistic: a full whirling sweep at waist height around the wielder. The blade's hot leading edge (a
// noise-eroded steel streak, head first) travels a full turn and a bit over ~0.4 s, redrawn in short steps; each step
// leaves a soft, ragged air wake that fades behind it, so the turn reads as one edge chasing its own fading tail, not a
// ring popping in. As the edge passes, invisible carriers reach the rim and fire sparks flung along the tangent (gravity,
// ground bounce), chips or shards that fall, and low dust or smoke that lingers; fire adds flame licks streaming
// along the sweep, lightning adds branching arc bursts (generated flipbook). The turn ends in a brief glint and light.
// Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
const ARCS = { file: 'textures/flipbooks/k6lite/lightning_impact_s62.png' } as const;
/** The arc atlas: 64 frames at 21.041 fps (its provenance). */
const ARC_FPS = 21.041;

/** Sweep radius (m) around the wielder, and the plane's tilt toward the camera (deg) so the turn reads as an ellipse. */
const R = 0.82;
const TILT = 20;
/** Sweep: the edge starts at azimuth PHI0 (deg; 0 = +X, 90 = toward camera) and turns SWEEP deg in SWEEP_T s. */
const PHI0 = -20;
const SWEEP = 400;
const SWEEP_T = 0.4;
/** Steps the edge is redrawn in, and the arc (deg) one step's streak covers. */
const STEPS = 14;
const EDGE_ARC = 64;
/** Rim points where carriers fire the contact debris. */
const RIM = 8;
const CARRY = 0.03;

const DEG = Math.PI / 180;
const sa = Math.sin(TILT * DEG), ca = Math.cos(TILT * DEG);
/** Point / tangent on the tilted sweep circle (unit radius) at azimuth phi (deg). */
const rim = (phi: number): [number, number, number] => [Math.cos(phi * DEG), -Math.sin(phi * DEG) * sa, Math.sin(phi * DEG) * ca];
const tan = (phi: number): [number, number, number] => [-Math.sin(phi * DEG), -Math.cos(phi * DEG) * sa, Math.cos(phi * DEG) * ca];
const r2 = (x: number) => Math.round(x * 1000) / 1000;
const v3 = (a: number[]): [number, number, number] => [r2(a[0]!), r2(a[1]!), r2(a[2]!)];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const off = g([0, '#000000', 0], [1, '#000000', 0]);
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
/** Hidden flipbook emitters stay white too: the atlas carries the colour, so its tint is alpha only. */
const offW = white([0, 0], [1, 0]);

/** One look per gradient key; emitter ids map to a key by dropping numeric suffixes (`edge_3` -> `edge`). */
function look(el: string, p: Palette): Record<string, Gradient> {
  const body: Record<string, string> = { physical: '#4a3e34', fire: '#8a1c0a', lightning: '#3e36a8', ice: '#22628c' };
  const wake: Record<string, string> = { physical: '#6e5c4c', fire: '#b8401a', lightning: '#363ca0', ice: '#1c5688' };
  const sparkMid: Record<string, string> = { physical: '#ffc860', fire: '#ffb23a', lightning: '#cfe0ff', ice: '#d8f6ff' };
  const sparkEnd: Record<string, string> = { physical: '#c8501a', fire: '#c83a10', lightning: '#6a70e0', ice: '#5ec4e6' };
  const chips: Record<string, [string, number]> = {
    physical: ['#6e5e50', 1], fire: ['#4a2e24', 1], lightning: ['#3a3650', 0.85], ice: ['#4aa0cc', 1],
  };
  const puff: Record<string, [string, string, number]> = {
    physical: ['#8c7e70', '#6a6058', 0.22], fire: ['#6a5e56', '#4e4642', 0.3],
    lightning: ['#8c8ca8', '#6a6a80', 0.05], ice: ['#6a90a8', '#5e8298', 0.28],
  };
  const [cc, ca2] = chips[el]!;
  const [pc0, pc1, pa] = puff[el]!;
  const wa = el === 'ice' ? 1 : 0.9;
  const sk = el === 'ice' ? 0.7 : 1; // ice glints are thinner than hot sparks
  return {
    windup: g([0, p[3], 0], [0.4, p[4], 0.5], [1, p[3], 0]),
    edge: g([0, p[4], 1], [0.35, p[4], 0.9], [0.7, p[3], 0.5], [1, p[2], 0]),
    body: g([0, body[el]!, 0.55], [0.4, body[el]!, 0.4], [1, body[el]!, 0]),
    wake: g([0, wake[el]!, wa], [0.3, wake[el]!, wa * 0.7], [0.75, wake[el]!, wa * 0.3], [1, wake[el]!, 0]),
    carrier: off,
    sparks: g([0, '#fffaf0', sk], [0.2, sparkMid[el]!, sk], [0.5, sparkEnd[el]!, sk * 0.7], [1, sparkEnd[el]!, 0]),
    chips: g([0, cc, ca2], [0.85, cc, ca2], [1, cc, 0]),
    puff: g([0, pc0, 0], [0.1, pc0, pa], [0.5, pc1, pa * 0.6], [1, pc1, 0]),
    flame: el === 'fire' ? g([0, '#fff2c8', 0.9], [0.25, '#ffb23a', 0.85], [0.6, '#ee5a14', 0.5], [1, '#a3200c', 0]) : off,
    arcs: el === 'lightning' ? white([0, 0.9], [0.3, 0.8], [0.6, 0.35], [1, 0]) : offW,
    flash: g([0, p[4], 1], [0.5, p[3], 0.6], [1, p[2], 0]),
  };
}
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(k, p)]));
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');

const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0, size: 1 });
const crescent = (width: number, arc: number, radius = R) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 40 });
/** Euler (deg) that puts a crescent of `arc` deg with its head (u = 1) at azimuth phi on the tilted plane. */
const at = (phi: number, arc: number): [number, number, number] => [TILT, r2(arc / 2 - phi), 0];

/** Edge steps: hot streak (head), a darker under-streak (light-bg read) and the fading air wake. */
const base = { phase: 'impact' as const, anchor: 'target' as const, aim: true, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** The hot edge, redrawn every step; a darker steel under-streak every other step (light-background read). Each mesh
 * emitter is its own batch on the web, so the short-lived edge gets many steps and the long-lived wake few. */
const steps: Emitter[] = Array.from({ length: STEPS }, (_, i) => {
  const f = i / (STEPS - 1);
  const phi = PHI0 + SWEEP * f;
  const t = r2(SWEEP_T * f);
  const out: Emitter[] = [{
    ...base, id: `edge_${i}`, ...once(t), lifetime: 0.06, rotation3d: at(phi, EDGE_ARC),
    render: { mode: 'mesh', mesh: crescent(0.2, EDGE_ARC, R - 0.02), texture: 'streak', blend: 'additive', intensity: 1.5, material: 'edge_erode' },
  }];
  if (i % 2 === 0) out.unshift({
    ...base, id: `body_${i}`, ...once(t), lifetime: 0.1, rotation3d: at(phi, EDGE_ARC + 10),
    render: { mode: 'mesh', mesh: crescent(0.26, EDGE_ARC + 10), texture: 'streak', blend: 'alpha', intensity: 1, material: 'edge_erode' },
  });
  return out;
}).flat();
/** The air wake: wide soft crescents laid behind the edge as it passes, each fading over ~0.3 s. */
const WAKES = 5;
const WAKE_ARC = 116;
const wakes: Emitter[] = Array.from({ length: WAKES }, (_, i) => {
  const f = (i + 1) / WAKES;
  const phi = PHI0 + SWEEP * f - 12;
  return {
    ...base, id: `wake_${i}`, ...once(r2(Math.max(0, SWEEP_T * f - 0.05))), lifetime: 0.3, rotation3d: at(phi, WAKE_ARC),
    sizeOverLifetime: [[0, 1], [1, 1.06]],
    render: { mode: 'mesh', mesh: crescent(0.5, WAKE_ARC, R + 0.14), texture: 'noise', blend: 'alpha', intensity: 1, material: 'wake_erode' },
  } as Emitter;
});

/** Carrier k reaches the rim at azimuth phi just as the edge passes, and fires its debris there. */
const rimHits: Emitter[] = Array.from({ length: RIM }, (_, k) => {
  const frac = (k + 1) / RIM;
  const phi = PHI0 + SWEEP * 0.92 * frac;
  const tPass = SWEEP_T * 0.92 * frac;
  const p = rim(phi), tg = tan(phi);
  const n = 8 + Math.round(10 * frac); // the turn builds: more sparks as it goes
  const sub = { sub: true, anchor: 'target' as const, aim: true, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [] };
  return [
    {
      id: `carrier_${k}`, phase: 'impact', anchor: 'target', aim: true, ...once(r2(Math.max(0, tPass - CARRY))),
      lifetime: CARRY, size: 0.01, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
      velocity: v3(p.map((x) => (x * R) / CARRY)),
      subEmitters: [...['sparks', 'chips', 'puff', 'flame', 'arcs'].map((s) => `${s}_${k}`), ...(k === RIM - 1 ? ['flash'] : [])]
        .map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
    },
    {
      // sparks flung off along the tangent, a little outward and up, then falling and skipping on the ground
      ...sub, id: `sparks_${k}`, maxParticles: n + 2, bursts: [{ time: 0, count: n }],
      lifetime: [0.22, 0.45], speed: [0.5, 1.4], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.05 },
      velocity: v3([tg[0] * 2.0 + p[0] * 0.4 - 0.9, 1.0, tg[2] * 2.0 + p[2] * 0.4]), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.8 },
      render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.4 },
    },
    {
      ...sub, id: `chips_${k}`, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
      lifetime: [0.7, 1.0], speed: [0.3, 0.9], size: [0.02, 0.035],
      shape: { type: 'sphere', radius: 0.06 }, velocity: v3([tg[0] * 0.7 + p[0] * 0.3 - 0.5, 1.4, tg[2] * 0.7 + p[2] * 0.3]), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0 },
      render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // dust / smoke / frost mist kicked off the rim: drifts, grows, outlives the swing
      ...sub, id: `puff_${k}`, maxParticles: 3, bursts: [{ time: 0, count: 2 }],
      lifetime: [0.8, 1.05], speed: [0.05, 0.2], size: [0.18, 0.3], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.12 }, velocity: v3([tg[0] * 0.3 - 0.15, 0.18, tg[2] * 0.3]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.7]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
    },
    {
      // fire: flame licks torn off the edge, streaming along the sweep (velocity-stretched), cooling as they go
      ...sub, id: `flame_${k}`, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
      lifetime: [0.16, 0.26], speed: [0.1, 0.4], size: [0.07, 0.11], shape: { type: 'sphere', radius: 0.06 },
      velocity: v3([tg[0] * 2.4, 0.35, tg[2] * 2.4]),
      sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 0.7]],
      render: { mode: 'stretched', stretch: 0.16, texture: 'streak', blend: 'additive', intensity: 1.3 },
    },
    {
      // lightning: a crackling arc burst where the edge passes
      ...sub, id: `arcs_${k}`, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
      lifetime: 0.16, speed: 0, size: [0.24, 0.32], rotation: [0, 360],
      shape: { type: 'point' }, velocity: v3([tg[0] * 0.6, 0, tg[2] * 0.6]),
      sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: ARC_FPS }, // one-shot clip: always from frame 0
      render: { mode: 'billboard', texture: ARCS, blend: 'additive', intensity: 0.9, material: 'clip' },
    },
  ] as Emitter[];
}).flat();

const emitters: Emitter[] = [
  {
    // anticipation: a faint glint on the blade where the turn starts
    id: 'windup', phase: 'anticipation', anchor: 'target', aim: true, ...once(0),
    lifetime: 0.08, rotation3d: at(PHI0 - 30, 50), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.85], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(0.12, 50), texture: 'streak', blend: 'additive', intensity: 1.2 },
  },
  ...wakes,
  ...steps,
  ...rimHits,
  {
    // the turn completes: a short glint where the last carrier reaches the rim (two frames)
    id: 'flash', sub: true, anchor: 'target', aim: true, ...once(0), lifetime: 0.08, size: 0.7,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
  },
];

const fan = (gr: Record<string, Gradient>): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, gr[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/spin',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.06 },
    { name: 'impact', start: 0.06, end: 0.5 },
    { name: 'dissipation', start: 0.5, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: fan(gr) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(ELEMENTS.physical!)[e.id]! })),
  materials: {
    // the hot edge erodes from its thin tail toward the head as it dies
    edge_erode: { nodes: [{ node: 'noise', scale: 5, scroll: [0, 0], octaves: 2, seed: 11 }, { node: 'dissolve', from: 0, to: 0.9, edge: 0.04, edgeColor: '#ffffff' }] },
    // the air wake: warped (ragged outline), soft, and broken up by noise as it fades
    wake_erode: {
      nodes: [
        { node: 'distortion', strength: 0.2, scale: 3, scroll: [0, 0] },
        { node: 'noise', scale: 2, scroll: [0, 0], octaves: 2, seed: 7 },
        { node: 'dissolve', from: 0.15, to: 0.75, edge: 0.03, edgeColor: '#ffffff' },
      ],
    },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] },

      ],
    },
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
  },
  lights: [
    { id: 'sweep_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 0], [0.2, 0.5], [0.8, 0.8], [0.92, 1.3], [1, 0.3]], range: 1.4 },
    { id: 'fade_light', anchor: 'target', phase: 'dissipation', color: 'element', intensity: [[0, 0.4], [0.15, 0]], range: 1.4 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.03, frequency: 25, seconds: 0.14 }], hitstop: { seconds: 0.03 } },
});
