// slash/uppercut, realistic: a rising cut in a vertical plane beside the wielder. The blade's hot edge (a noise-eroded
// steel streak, head first) starts low in front, scraping near the ground, and whips up over the shoulder, slow at first
// and accelerating (ease-in), redrawn in short steps with a soft open air wake fading behind it. Where the edge passes the
// contact height, carriers fire sparks and grit thrown upward along the blade's path that then arc over and fall under
// gravity, a short contact glint, and dust kicked up at the low start; fire adds streaming flame licks, lightning short
// crackling zaps. Numbers are art, tuned by eye on the rig sheets; none is a target.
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

/** Swing radius (m) around the shoulder pivot; the plane is stood up (-90 = vertical, facing the camera) and leaned a
 * little toward it so the arc keeps some depth. */
const R = 1.05;
const TILT = -78;
/** Swing: the edge starts at angle PHI0 (deg; 0 = forward, 90 = up) and rises SWEEP deg in SWEEP_T s, eased in by EASE. */
const PHI0 = -52;
const SWEEP = 160;
const SWEEP_T = 0.34;
const EASE = 1.35;
/** Angle of the edge at swing fraction f (0..1 of SWEEP_T), and the fraction at which it reaches angle phi. */
const phiAt = (f: number) => PHI0 + SWEEP * f ** EASE;
const fAt = (phi: number) => ((phi - PHI0) / SWEEP) ** (1 / EASE);
/** Steps the edge is redrawn in, and the arc (deg) one step's streak covers. */
const STEPS = 12;
const EDGE_ARC = 56;
/** Points on the arc (deg) where carriers fire debris; CONTACT is the one that also fires the glint. */
const HITS = [-34, -6, 18, 40, 62, 84];
const CONTACT = 2;
const RIM = HITS.length;
/** Only the low hits (near the ground) kick up dust. */
const DUSTY = 2;
const CARRY = 0.03;

const DEG = Math.PI / 180;
const sa = Math.sin(TILT * DEG), ca = Math.cos(TILT * DEG);
/** Point / tangent on the swing circle (unit radius) at angle phi (deg). */
const rim = (phi: number): [number, number, number] => [Math.cos(phi * DEG), -Math.sin(phi * DEG) * sa, Math.sin(phi * DEG) * ca];
const tan = (phi: number): [number, number, number] => [-Math.sin(phi * DEG), -Math.cos(phi * DEG) * sa, Math.cos(phi * DEG) * ca];
const r2 = (x: number) => Math.round(x * 1000) / 1000;
const v3 = (a: number[]): [number, number, number] => [r2(a[0]!), r2(a[1]!), r2(a[2]!)];

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const off = g([0, '#000000', 0], [1, '#000000', 0]);

/** One look per gradient key; emitter ids map to a key by dropping numeric suffixes (`edge_3` -> `edge`). */
function look(el: string, p: Palette): Record<string, Gradient> {
  const body: Record<string, string> = { physical: '#4a3e34', fire: '#8a1c0a', lightning: '#3e36a8', ice: '#22628c' };
  const wake: Record<string, string> = { physical: '#3e342c', fire: '#3e1408', lightning: '#181a4c', ice: '#143e62' };
  const sparkMid: Record<string, string> = { physical: '#ffc860', fire: '#ffb23a', lightning: '#cfe0ff', ice: '#d8f6ff' };
  const sparkEnd: Record<string, string> = { physical: '#c8501a', fire: '#c83a10', lightning: '#6a70e0', ice: '#5ec4e6' };
  const chips: Record<string, [string, number]> = {
    physical: ['#4e4238', 1], fire: ['#4a2e24', 1], lightning: ['#3a3650', 0.85], ice: ['#4aa0cc', 1],
  };
  const puff: Record<string, [string, string, number]> = {
    physical: ['#5a5048', '#4a423c', 0.3], fire: ['#4a403a', '#3a3430', 0.32],
    lightning: ['#4a4a60', '#3c3c50', 0.14], ice: ['#3a5a70', '#344e60', 0.32],
  };
  const [cc, ca2] = chips[el]!;
  const wa = el === 'lightning' ? 1 : el === 'fire' ? 0.95 : 0.8;
  const [pc0, pc1, pa] = puff[el]!;
  const sk = el === 'ice' ? 0.6 : 1; // ice glints are thinner than hot sparks
  return {
    windup: g([0, p[3], 0], [0.4, p[4], 0.5], [1, p[3], 0]),
    // the leading edge is near-white whatever the element: the brightest thing in the frame while the blade passes
    edge: g([0, '#ffffff', 1], [0.35, p[4], 0.95], [0.7, p[3], 0.55], [1, p[2], 0]),
    body: g([0, body[el]!, 0.55], [0.4, body[el]!, 0.4], [1, body[el]!, 0]),
    echo: g([0, wake[el]!, wa * 0.4], [0.4, wake[el]!, wa * 0.25], [1, wake[el]!, 0]),
    wake: g([0, wake[el]!, wa], [0.25, wake[el]!, wa * 0.65], [0.75, wake[el]!, wa * 0.25], [1, wake[el]!, 0]),
    carrier: off,
    sparks: g([0, '#fffaf0', sk], [0.2, sparkMid[el]!, sk], [0.65, sparkEnd[el]!, sk * 0.85], [1, sparkEnd[el]!, 0]),
    chips: g([0, cc, ca2], [0.85, cc, ca2], [1, cc, 0]),
    puff: g([0, pc0, 0], [0.1, pc0, pa], [0.5, pc1, pa * 0.6], [1, pc1, 0]),
    flame: el === 'fire' ? g([0, '#fff2c8', 0.9], [0.25, '#ffb23a', 0.85], [0.6, '#ee5a14', 0.5], [1, '#a3200c', 0]) : off,
    arcs: el === 'lightning' ? g([0, '#ffffff', 1], [0.4, p[3], 0.9], [1, p[2], 0]) : off,
    flash: g([0, p[4], 1], [0.5, p[3], 0.6], [1, p[2], 0]),
  };
}
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(k, p)]));
const keyOf = (id: string) => id.replace(/(_\d+)+$/, '');

const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0, size: 1 });
/** Hard-masked crescents get dense segments: the mask edge runs across the strip, and coarse quads drew it sawtoothed. */
const crescent = (width: number, arc: number, radius = R, segments = 40) => ({ procedural: 'crescent' as const, radius, width, arc, segments });
/** Euler (deg) that puts a crescent of `arc` deg with its head (u = 1) at azimuth phi on the tilted plane. */
const at = (phi: number, arc: number): [number, number, number] => [TILT, r2(arc / 2 - phi), 0];

/** Edge steps: hot streak (head), a darker under-streak (light-bg read) and the fading air wake. */
const base = { phase: 'impact' as const, anchor: 'source' as const, aim: true, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** The hot edge, redrawn every step; a darker steel under-streak every other step (light-background read). Each mesh
 * emitter is its own batch on the web, so the short-lived edge gets many steps and the long-lived wake few. */
const steps: Emitter[] = Array.from({ length: STEPS }, (_, i) => {
  const f = i / (STEPS - 1);
  const phi = phiAt(f);
  const t = r2(SWEEP_T * f);
  const out: Emitter[] = [{
    ...base, id: `edge_${i}`, ...once(t), lifetime: 0.06, rotation3d: at(phi, EDGE_ARC),
    render: { mode: 'mesh', mesh: crescent(0.2, EDGE_ARC, R - 0.02), texture: 'streak', blend: 'additive', intensity: 1.5, material: 'edge_erode', cull: 'none' },
  }];
  if (i % 2 === 0) out.unshift({
    ...base, id: `body_${i}`, ...once(t), lifetime: 0.1, rotation3d: at(phi, EDGE_ARC + 10),
    render: { mode: 'mesh', mesh: crescent(0.26, EDGE_ARC + 10, R, 120), texture: 'streak', blend: 'alpha', intensity: 1, material: 'wake_fade', cull: 'none' },
  });
  return out;
}).flat();
/** The air wake: one dominant open tapered streak (head on the edge, tail thinning to a point; a hard `streak` mask, unlike
 * the soft wake of slash/spin) laid as the edge tops out, plus one faint echo laid mid-swing; both erode smoothly. */
const WAKE_ARC = 150;
/** [id, swing fraction it is laid at, lifetime (s)]; its tail never reaches back past the start of the swing. */
const WAKE_AT: [id: string, f: number, life: number][] = [['echo', 0.55, 0.2], ['wake', 1, 0.32]];
const wakes: Emitter[] = WAKE_AT.map(([id, f, life]) => {
  const head = phiAt(f) - 4;
  const arc = Math.max(30, Math.min(WAKE_ARC, head - PHI0 + 6));
  return {
    ...base, id, ...once(r2(Math.max(0, SWEEP_T * f - 0.03))), lifetime: life, rotation3d: at(head, arc),
    sizeOverLifetime: [[0, 1], [1, 1.04]],
    render: { mode: 'mesh', mesh: crescent(0.5, r2(arc), R + 0.2, 160), texture: 'streak', blend: 'alpha', intensity: 1, material: 'wake_fade', cull: 'none' },
  } as Emitter;
});

/** Carrier k reaches the rim at azimuth phi just as the edge passes, and fires its debris there. */
const rimHits: Emitter[] = Array.from({ length: RIM }, (_, k) => {
  const phi = HITS[k]!;
  const tPass = SWEEP_T * fAt(phi);
  const p = rim(phi), tg = tan(phi);
  const n = k === CONTACT ? 14 : k > CONTACT ? 7 : 4; // most at the contact, a trail after it
  const sub = { sub: true, anchor: 'source' as const, aim: true, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [] };
  return [
    {
      id: `carrier_${k}`, phase: 'impact', anchor: 'source', aim: true, ...once(r2(Math.max(0, tPass - CARRY))),
      lifetime: CARRY, size: 0.01, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
      velocity: v3(p.map((x) => (x * R) / CARRY)),
      subEmitters: [...['sparks', 'chips', 'flame', 'arcs'].map((s) => `${s}_${k}`), ...(k < DUSTY ? [`puff_${k}`] : []), ...(k === CONTACT ? ['flash'] : [])]
        .map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 0 },
    },
    {
      // sparks thrown up along the blade's path, arcing over and falling, skipping on the ground
      ...sub, id: `sparks_${k}`, maxParticles: n + 2, bursts: [{ time: 0, count: n }],
      lifetime: [0.35, 0.7], speed: [0.6, 1.6], size: [0.018, 0.03], shape: { type: 'sphere', radius: 0.05 },
      velocity: v3([tg[0] * 2.0 + p[0] * 0.5 + 1.3, tg[1] * 2.0 + 1.6, tg[2] * 2.0]), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.8 },
      render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.4 },
    },
    {
      ...sub, id: `chips_${k}`, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
      lifetime: [0.7, 1.0], speed: [0.3, 0.9], size: [0.015, 0.028],
      shape: { type: 'sphere', radius: 0.06 }, velocity: v3([tg[0] * 1.2 + 1.0, tg[1] * 1.2 + 1.8, tg[2] * 1.2]), gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.7, lifetimeLoss: 0 },
      render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1 },
    },
    {
      // dust / smoke / frost mist kicked off the rim: drifts, grows, outlives the swing
      ...sub, id: `puff_${k}`, maxParticles: 3, bursts: [{ time: 0, count: 2 }],
      lifetime: [0.8, 1.05], speed: [0.05, 0.2], size: [0.18, 0.3], rotation: [0, 360],
      shape: { type: 'sphere', radius: 0.12 }, velocity: v3([tg[0] * 0.25, 0.22, tg[2] * 0.25]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 1.7]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'dust_breakup' },
    },
    {
      // fire: flame licks torn off the edge, streaming up along the cut (velocity-stretched), cooling as they go
      ...sub, id: `flame_${k}`, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
      lifetime: [0.16, 0.26], speed: [0.1, 0.4], size: [0.07, 0.11], shape: { type: 'sphere', radius: 0.06 },
      velocity: v3([tg[0] * 2.4, tg[1] * 2.4 + 0.3, tg[2] * 2.4]),
      sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 0.7]],
      render: { mode: 'stretched', stretch: 0.16, texture: 'streak', blend: 'additive', intensity: 1.3 },
    },
    {
      // lightning: short crackling discharges jumping off the edge along the cut (thin zaps, no star shapes)
      ...sub, id: `arcs_${k}`, maxParticles: 4, bursts: [{ time: 0, count: 3 }],
      lifetime: [0.04, 0.08], speed: [1.5, 3], size: [0.012, 0.02], shape: { type: 'sphere', radius: 0.04 },
      velocity: v3([tg[0] * 3, tg[1] * 3, tg[2] * 3]),
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
  ].filter((e) => !(e.id === `puff_${k}` && k >= DUSTY)) as Emitter[];
}).flat();

const emitters: Emitter[] = [
  {
    // anticipation: the blade low in front, a faint glint drawing back before the cut
    id: 'windup', phase: 'anticipation', anchor: 'source', aim: true, ...once(0),
    lifetime: 0.1, rotation3d: at(PHI0 - 8, 50), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.85], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(0.12, 50), texture: 'streak', blend: 'additive', intensity: 1.2, cull: 'none' },
  },
  ...wakes,
  ...steps,
  ...rimHits,
  {
    // the contact glint: two frames, fired by the contact carrier
    id: 'flash', sub: true, anchor: 'source', aim: true, ...once(0), lifetime: 0.07, size: 0.3,
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
];

const fan = (gr: Record<string, Gradient>): Record<string, Gradient> => Object.fromEntries(emitters.map((e) => [e.id, gr[keyOf(e.id)]!]));
export default defineEffect({
  id: 'slash/uppercut',
  style: 'realistic',
  taxonomy: { role: 'slash', attach: ['direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'impact', start: 0.1, end: 0.42 },
    { name: 'dissipation', start: 0.42, end: 1.3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: fan(gr) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: fan(ELEMENTS.physical!)[e.id]! })),
  materials: {
    // the hot edge erodes from its thin tail toward the head as it dies
    edge_erode: { nodes: [{ node: 'noise', scale: 2, scroll: [0, 0], octaves: 1, seed: 11 }, { node: 'dissolve', from: 0, to: 0.9, edge: 0.04, edgeColor: '#ffffff' }] },
    // the wake erodes smoothly: low-frequency noise, soft dissolve edge, no crackle
    wake_fade: { nodes: [{ node: 'noise', scale: 1.2, scroll: [0, 0], octaves: 1, seed: 7 }, { node: 'dissolve', from: 0, to: 0.7, edge: 0.2, edgeColor: '#ffffff' }] },
    dust_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.35, scale: 1.5, scroll: [0.02, 0.06] },

      ],
    },
  },
  lights: [
    { id: 'contact_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 0], [0.5, 0.6], [0.62, 2.4], [0.8, 1], [1, 0]], range: 1.6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.04, frequency: 25, seconds: 0.1 }], hitstop: { seconds: 0.04 } },
});
