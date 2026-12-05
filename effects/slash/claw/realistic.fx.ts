// slash/claw, realistic: four parallel torn rakes slashed down a diagonal across the target, very fast. Each rake is a
// gouge: a dark, ragged body (warped streak, eroded by noise as it heals) with a thin hot edge inside it that flashes
// for two frames; the rakes land a few milliseconds apart, outer claws shorter. Torn flecks and grit spray off along
// the swipe and fall under gravity, a little dust hangs and drifts. Physical only. The dark gouges carry the read on a
// light background, the hot edges on a dark one. Numbers are art, tuned by eye on the rig sheets; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** Element ramp of `physical` (taxonomy/element.yaml), dark to light. */
const P = ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'] as const;

/** Screen angle of the swipe direction (deg): from upper right down to the lower left, so the debris it flings stays in
 * frame (the rig's target sits right of centre). */
const ANGLE = -136;
/** Rakes: offset across the swipe (m), offset along it (m), length (m), landing delay (s). */
const RAKES: [across: number, along: number, len: number, delay: number][] = [
  [-0.27, -0.06, 1.05, 0.0],
  [-0.09, 0.02, 1.3, 0.012],
  [0.09, 0.05, 1.32, 0.022],
  [0.27, -0.02, 1.0, 0.03],
];
const CARRY = 0.034;
/** Slow drift of a gash down the swipe (m/s): it orients the stretched sprite and tears it on a little. */
const DRIFT = 0.12;

const DEG = Math.PI / 180;
const d = [Math.cos(ANGLE * DEG), Math.sin(ANGLE * DEG)] as const;
const n = [-d[1], d[0]] as const;
const r2 = (x: number) => Math.round(x * 1000) / 1000;

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const gradients: Record<string, Gradient> = {
  swipe: g([0, '#e8e0d4', 0], [0.3, '#e8e0d4', 0.35], [1, '#c8bcae', 0]),
  carrier: g([0, '#000000', 0], [1, '#000000', 0]),
  // the gouge: torn dark body, warm raw edge colour early, healing to dark
  gouge: g([0, '#a06a40', 0.95], [0.15, '#7a5038', 0.92], [0.6, '#4a3628', 0.6], [1, P[0], 0]),
  // the hot edge inside the gouge: two frames of white-hot, then gone
  edge: g([0, P[4], 1], [0.4, P[3], 0.8], [1, P[2], 0]),
  flash: g([0, P[4], 1], [0.5, P[3], 0.5], [1, P[2], 0]),
  sparks: g([0, '#fff6dc', 1], [0.25, '#ffc860', 1], [0.7, '#d8641c', 0.8], [1, '#7a1e08', 0]),
  flecks: g([0, '#5a4434', 1], [0.85, '#4a3a2e', 1], [1, '#4a3a2e', 0]),
  grit: g([0, '#8c7e70', 0], [0.1, '#7a6c5e', 0.28], [0.5, '#665c50', 0.16], [1, '#5a524a', 0]),
};
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');

const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0, size: 1 });
const sub = { sub: true, anchor: 'target' as const, aim: true, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [] };

const rakes: Emitter[] = RAKES.flatMap(([across, along, len, delay], k) => {
  // a stretched sprite trails back from its particle: put the particle at the gash's leading end
  const x = n[0] * across + d[0] * (along + len / 2), y = n[1] * across + d[1] * (along + len / 2);
  return [
    {
      // carrier: moves the rake's centre to its place in one step, then fires it
      id: `carrier_${k}`, phase: 'impact', anchor: 'target', aim: true, ...once(delay),
      lifetime: CARRY, size: 0.01, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
      velocity: [r2(x / CARRY), r2(y / CARRY), r2(0.25 / CARRY)],
      subEmitters: [...['gouge', 'edge', 'flecks', 'sparks'].map((s) => `${s}_${k}`), ...(k === 1 ? ['flash'] : [])]
        .map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
    },
    {
      // the torn gouge: a warped streak (ragged outline) that rips open along the swipe and slowly erodes
      // (stretched along a slow drift down the swipe: length = size + speed * stretch, so the gash is long and thin)
      ...sub, id: `gouge_${k}`, maxParticles: 1, bursts: [{ time: 0, count: 1 }], speed: 0,
      lifetime: 0.55, size: 0.17, shape: { type: 'point' }, velocity: [r2(d[0] * DRIFT), r2(d[1] * DRIFT), 0],
      sizeOverLifetime: [[0, 0.5], [0.06, 1], [1, 1]],
      render: { mode: 'stretched', stretch: r2(len / DRIFT), texture: 'streak', blend: 'alpha', intensity: 1, material: 'torn' },
    },
    {
      // the hot edge: thinner and shorter, inside the gouge, two frames
      ...sub, id: `edge_${k}`, maxParticles: 1, bursts: [{ time: 0, count: 1 }], speed: 0,
      lifetime: 0.14, size: 0.07, shape: { type: 'point' }, velocity: [r2(d[0] * DRIFT), r2(d[1] * DRIFT), 0],
      sizeOverLifetime: [[0, 0.6], [0.15, 1], [1, 0.9]],
      render: { mode: 'stretched', stretch: r2((len * 0.85) / DRIFT), texture: 'streak', blend: 'additive', intensity: 1.6, material: 'edge_tear', order: 1 },
    },
    {
      // torn flecks: small dark scraps flung off along the swipe, tumbling down under gravity
      ...sub, id: `flecks_${k}`, maxParticles: 6, bursts: [{ time: 0, count: 5 }],
      lifetime: [0.5, 0.8], speed: [0.4, 1.2], size: [0.012, 0.022], shape: { type: 'sphere', radius: 0.35 },
      velocity: [r2(d[0] * 1.6), r2(d[1] * 1.6 + 1.2), 0.3], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0.3 },
      render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // a few hot sparks where the claw tips scrape
      ...sub, id: `sparks_${k}`, maxParticles: 6, bursts: [{ time: 0, count: 5 }],
      lifetime: [0.18, 0.35], speed: [0.8, 2], size: [0.014, 0.022], shape: { type: 'sphere', radius: 0.3 },
      velocity: [r2(d[0] * 3), r2(d[1] * 3 + 0.8), 0], gravity: 9.8,
      render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
  ] as Emitter[];
});

const emitters: Emitter[] = [
  {
    // anticipation: the paw coming down the diagonal, a faint fast streak of disturbed air
    id: 'swipe', phase: 'anticipation', anchor: 'target', aim: true, ...once(0), lifetime: 0.05, size: 0.06,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    velocity: [r2(d[0] * 9), r2(d[1] * 9), 0],
    render: { mode: 'stretched', stretch: 0.09, texture: 'spark', blend: 'additive', intensity: 1 },
  },
  ...rakes,
  {
    // a small hot glint where the claws bite (fired with the second rake), two frames
    id: 'flash', sub: true, anchor: 'target', aim: true, ...once(0), lifetime: 0.06, size: 0.26,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4 },
  },
  {
    // grit and dust knocked loose: soft, grey-brown, drifting down the swipe, outliving the rakes
    id: 'grit', phase: 'impact', anchor: 'target', aim: true, loop: false, rate: 0, maxParticles: 10,
    bursts: [{ time: 0.04, count: 5 }], lifetime: [0.7, 0.95], speed: [0.05, 0.3], size: [0.14, 0.24], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', colorOverLifetime: [],
    velocity: [r2(d[0] * 0.3), -0.05, 0.05], sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
  },
];

const fan = Object.fromEntries(emitters.map((e) => [e.id, gradients[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/claw',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.02 },
    { name: 'impact', start: 0.02, end: 0.22 },
    { name: 'dissipation', start: 0.22, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: fan } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan[e.id]! })),
  materials: {
    // ragged torn outline (warped uvs) and a noise erode that heals the gouge from its thin tail
    torn: {
      nodes: [
        { node: 'distortion', strength: 0.12, scale: 5, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 3, seed: 5 },
        { node: 'dissolve', from: 0.05, to: 0.9, edge: 0.02, edgeColor: '#2a2420' },
      ],
    },
    edge_tear: {
      nodes: [
        { node: 'distortion', strength: 0.06, scale: 6, scroll: [0, 0] },
        { node: 'noise', scale: 4, scroll: [0, 0], octaves: 2, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.8, edge: 0.03, edgeColor: '#ffd8a0' },
      ],
    },
    dust_breakup: { nodes: [{ node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] }] },
  },
  lights: [
    { id: 'contact_light', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 0], [0.25, 0.3], [0.45, 1.6], [0.7, 0.4], [1, 0]], range: 1.2 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 30, seconds: 0.08 }], hitstop: { seconds: 0.03 } },
});
