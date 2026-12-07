// explosion/emp, realistic (lightning; damage): an EMP charge pops up off the ground and discharges in the air. No
// fire and no smoke: the blast is electric. Anticipation: a dark metal canister hops up about a metre, its core
// blinking faster and small arcs licking round it as it climbs. Impact (at the top of the hop): the generated
// discharge clip (textures/flipbooks/k6lite/lightning_impact_s62.png, white tint, every frame) gives the blue-white
// flash and then a sphere of branching arcs that crackle out and die; procedural jagged channels
// (textures/procedural/storm_bolt.png over a dark indigo rim, storm_bolt_rim.png) snap out radially on twos, uneven in
// length and angle, thinning out through the hold; a soft hot flash stretched in three uneven directions lasts two
// frames. Shock: dense directional spark jets (four, uneven) with dark tails for the light background, falling and
// skipping on the ground; the canister's shell bursts into angular dark chips that arc down and bounce once; the
// pressure kicks a low dust skirt along the ground under the burst and a faint cool air haze. Linger: a thin
// blue-grey ozone haze that drifts up and fades, stray arcs that flicker at uneven times, and static motes blinking
// as they drift down. A dark indigo backing under the discharge keeps it readable on a light ground. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'] as const;
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));

const CLIP = { file: 'textures/flipbooks/k6lite/lightning_impact_s62.png' } as const;
const BOLT = { file: 'textures/procedural/storm_bolt.png' } as const;
const BOLT_RIM = { file: 'textures/procedural/storm_bolt_rim.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const BOLT_SHEET = { cols: 1, rows: 2, mode: 'fps' as const, fps: 0.001, startFrame: [0, 1.99] as [number, number] };

// Timeline (seconds).
const HOP = 0.2; // anticipation: the canister's hop, ending at its apex
const DURATION = 2.2;
/** The hop: up at RISE m/s against PULL m/s², at its apex after HOP s (about 1 m up). */
const PULL = 48;
const RISE = PULL * HOP;

/** Uneven crackle bursts (s after the discharge): dense first, thinning out. */
const CRACKLE: [time: number, count: number][] = [
  [0, 8], [0.04, 5], [0.09, 5], [0.15, 3], [0.2, 4], [0.27, 2], [0.33, 3], [0.41, 1], [0.48, 2], [0.6, 1], [0.74, 1], [0.95, 1],
];
const BLINK = 0.05;

/** A sub-emitter fired where the canister dies (the burst point). */
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'>): Emitter => ({
  sub: true, anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
});

const canisterPath = {
  phase: 'anticipation' as const, anchor: 'target' as const, loop: false, rate: 0, speed: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: HOP, shape: { type: 'point' as const }, space: 'world' as const,
  velocity: [0, RISE, 0] as [number, number, number], gravity: PULL,
};

/** Spark jets: four uneven directions (never a symmetric crown). */
const JETS: [k: string, v: [number, number, number], n: number][] = [
  ['a', [1.5, 1.6, 0.4], 16], ['b', [-1.6, 2.2, -0.3], 13], ['c', [-1.4, -0.6, 1.2], 9], ['d', [1.2, -1.0, -1.0], 8],
];

const BURST_SUBS: string[] = [];
const subs: Emitter[] = [
  // ---- under everything: a dark indigo backing so the discharge reads on a light ground ----
  sub({ id: 'backing', lifetime: 0.45, size: 2.8, rotation: [0, 360],
    colorOverLifetime: g([0, L[0], 0.6], [0.08, L[0], 0.85], [0.4, L[0], 0.45], [1, L[0], 0]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 } }),
  // ---- shock: cool air haze and a low dust skirt kicked along the ground ----
  sub({ id: 'air', lifetime: 0.5, size: 1.6, maxParticles: 4, bursts: [{ time: 0.01, count: 3 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.2 }, speed: [0.6, 1.2],
    colorOverLifetime: g([0, '#9aa4c4', 0], [0.12, '#8a94b4', 0.22], [0.5, '#7c84a0', 0.12], [1, '#7c84a0', 0]),
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.45]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze_soft' } }),
  // ---- the hot flash: stretched in three uneven directions, two frames, the brightest moment ----
  sub({ id: 'flash', lifetime: 0.13, size: [0.5, 0.75], maxParticles: 4, bursts: [{ time: 0, count: 3 }], speed: [0.6, 1.1],
    shape: { type: 'sphere', radius: 0.05 },
    colorOverLifetime: g([0, '#ffffff', 1], [0.35, L[4], 0.9], [0.7, L[3], 0.4], [1, L[2], 0]),
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.15]],
    render: { mode: 'stretched', stretch: 0.8, texture: 'soft_circle', blend: 'additive', intensity: 1.15, material: 'flash_breakup', order: 1 } }),
  // ---- the generated discharge: flash, then branching arcs crackling out and dying (every frame of the clip) ----
  // the same clip alpha-blended under the additive copy: the atlas's own blue arcs, so they keep their value on a light ground
  sub({ id: 'discharge_body', lifetime: 64 / 21.041 * 0.42, size: 2.5, rotation: [0, 360],
    colorOverLifetime: white([0, 0.85], [0.5, 0.7], [1, 0]), sizeOverLifetime: [[0, 0.4], [0.08, 0.95], [0.3, 1.15], [0.65, 0.85], [1, 0.45]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: CLIP, blend: 'alpha', intensity: 1, material: 'arc_body', order: -1 } }),
  sub({ id: 'discharge', lifetime: 64 / 21.041 * 0.42, size: 2.5, rotation: [0, 360],
    colorOverLifetime: white([0, 1], [0.7, 1], [1, 0]), sizeOverLifetime: [[0, 0.4], [0.08, 0.95], [0.3, 1.15], [0.65, 0.85], [1, 0.45]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: CLIP, blend: 'additive', intensity: 0.9, material: 'arc_hot' } }),
  // a second, smaller discharge thrown off to one side a beat later: the mass is never one round symmetric star
  sub({ id: 'discharge_b', lifetime: 64 / 21.041 * 0.32, size: 1.5, rotation: [0, 360], bursts: [{ time: 0.07, count: 1 }],
    velocity: [0.7, 0.45, 0.2],
    colorOverLifetime: white([0, 0.85], [0.6, 0.6], [1, 0]), sizeOverLifetime: [[0, 0.5], [0.15, 1], [0.6, 0.8], [1, 0.4]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
    render: { mode: 'billboard', texture: CLIP, blend: 'additive', intensity: 0.85, material: 'arc_hot' } }),
  // ---- radial channels snapping out on uneven beats: a dark rim under a white-blue core ----
  sub({ id: 'bolt_rim', lifetime: [0.03, 0.11], size: [0.14, 0.2], maxParticles: 10,
    bursts: CRACKLE.map(([time, count]) => ({ time, count })), speed: [0.5, 1.2], shape: { type: 'sphere', radius: 0.7 },
    colorOverLifetime: g([0, L[0], 0.9], [1, L[1], 0.6]), textureSheet: BOLT_SHEET,
    render: { mode: 'stretched', stretch: 1.6, texture: BOLT_RIM, blend: 'alpha', intensity: 1 } }),
  sub({ id: 'bolt', lifetime: [0.03, 0.11], size: [0.12, 0.18], maxParticles: 10,
    bursts: CRACKLE.map(([time, count]) => ({ time, count })), speed: [0.5, 1.2], shape: { type: 'sphere', radius: 0.7 },
    colorOverLifetime: g([0, L[4], 1], [0.5, L[3], 1], [1, L[2], 0.6]), textureSheet: BOLT_SHEET,
    render: { mode: 'stretched', stretch: 1.6, texture: BOLT, blend: 'additive', intensity: 2.2 } }),
  // ---- crackle sparks: four uneven jets, dark tails under bright heads ----
  ...JETS.flatMap(([k, v, n]): Emitter[] => {
    const jet = {
      maxParticles: n + 4, bursts: [{ time: 0, count: Math.round(n * 0.7) }, { time: 0.06, count: Math.round(n * 0.3) }],
      lifetime: [0.3, 0.65] as [number, number], speed: [1.0, 2.8] as [number, number], shape: { type: 'sphere' as const, radius: 0.2 },
      velocity: v, gravity: 6, collision: { plane: 'ground' as const, bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.7 },
    };
    return [
      sub({ id: `spark_tails_${k}`, ...jet, size: [0.03, 0.045],
        colorOverLifetime: g([0, L[0], 0.85], [0.6, L[1], 0.6], [1, L[1], 0]),
        render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1 } }),
      sub({ id: `sparks_${k}`, ...jet, size: [0.015, 0.03],
        colorOverLifetime: g([0, L[4], 1], [0.3, L[3], 1], [0.7, L[2], 0.9], [1, L[1], 0]),
        render: { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.6 } }),
    ];
  }),
  // ---- the canister's shell: angular dark chips arcing down, bouncing once ----
  sub({ id: 'shell', lifetime: [0.7, 1.0], size: [0.07, 0.11], maxParticles: 10, bursts: [{ time: 0, count: 8 }],
    speed: [1.6, 3.2], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 1.4, 0], gravity: 9.8, rotation: [0, 360],
    collision: { plane: 'ground', bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: g([0, '#3a3e52', 1], [0.85, '#2e3244', 1], [1, '#2e3244', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 } }),
  // ---- a thin plume of scorched-casing smoke and ozone climbing off the burst point, outliving the arcs ----
  sub({ id: 'smoke', lifetime: [1.5, 1.7], size: [1.3, 1.6], maxParticles: 3, bursts: [{ time: 0.1, count: 1 }, { time: 0.22, count: 1 }],
    rotation: [-12, 12], shape: { type: 'sphere', radius: 0.15 }, velocity: [0.15, 0.55, 0],
    colorOverLifetime: white([0, 0], [0.15, 0.7], [0.6, 0.5], [1, 0]),
    sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.2]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 } }),
  // ---- linger: thin ozone haze drifting up, stray arcs, static motes ----
  sub({ id: 'ozone', lifetime: [1.1, 1.4], size: [0.6, 0.95], maxParticles: 9, bursts: [{ time: 0.08, count: 7 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.55 }, speed: [0.05, 0.2], velocity: [0.08, 0.22, 0],
    noise: { strength: 0.15, frequency: 1.2, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: g([0, '#5a6284', 0], [0.15, '#525a7c', 0.22], [0.55, '#5a6080', 0.12], [1, '#60667e', 0]),
    sizeOverLifetime: [[0, 0.6], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze_soft' } }),
  sub({ id: 'stray_rim', lifetime: BLINK, size: [0.1, 0.14], maxParticles: 3,
    bursts: [{ time: 0.62, count: 1 }, { time: 0.81, count: 1 }, { time: 0.88, count: 1 }, { time: 1.12, count: 1 }, { time: 1.37, count: 1 }],
    speed: [0.25, 0.4], shape: { type: 'sphere', radius: 0.6 },
    colorOverLifetime: g([0, L[0], 0.8], [1, L[1], 0.5]), textureSheet: BOLT_SHEET,
    render: { mode: 'stretched', stretch: 1.4, texture: BOLT_RIM, blend: 'alpha', intensity: 1 } }),
  sub({ id: 'stray', lifetime: BLINK, size: [0.08, 0.12], maxParticles: 3,
    bursts: [{ time: 0.62, count: 1 }, { time: 0.81, count: 1 }, { time: 0.88, count: 1 }, { time: 1.12, count: 1 }, { time: 1.37, count: 1 }],
    speed: [0.25, 0.4], shape: { type: 'sphere', radius: 0.6 },
    colorOverLifetime: g([0, L[4], 1], [1, L[2], 0.6]), textureSheet: BOLT_SHEET,
    render: { mode: 'stretched', stretch: 1.4, texture: BOLT, blend: 'additive', intensity: 1.8 } }),
  sub({ id: 'motes', lifetime: [0.9, 1.4], size: [0.025, 0.04], maxParticles: 20, bursts: [{ time: 0.2, count: 16 }],
    shape: { type: 'sphere', radius: 0.9 }, speed: [0.05, 0.25], gravity: 0.5,
    noise: { strength: 0.3, frequency: 2, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: g([0, L[3], 0], [0.1, L[4], 1], [0.2, L[2], 0.3], [0.32, L[3], 1], [0.5, L[2], 0.4], [0.62, L[3], 0.9],
      [0.8, L[1], 0.5], [1, L[1], 0]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2 } }),
];
BURST_SUBS.push(...subs.map((e) => e.id));

const emitters: Emitter[] = [
  {
    // The pressure wave hits the ground under the burst: a low dust skirt streaking out into an uneven ring (stretched
    // along its motion, soft-edged, never a row of puffs).
    id: 'dust_ring', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 20,
    bursts: [{ time: 0.04, count: 10 }, { time: 0.08, count: 7 }], lifetime: [0.9, 1.3], speed: [0.8, 1.3], size: [0.26, 0.42],
    shape: { type: 'circle', radius: 0.35 }, space: 'world', velocity: [0, 0.12, 0],
    colorOverLifetime: g([0, '#4a464e', 0], [0.1, '#46424a', 0.55], [0.5, '#56525a', 0.3], [1, '#625e66', 0]),
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.6]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'haze_soft' },
  },
  {
    // The hop's kick: grit spat off the ground as the canister leaves.
    id: 'kick', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], lifetime: [0.3, 0.45], speed: [0.6, 1.4], size: [0.025, 0.04],
    shape: { type: 'circle', radius: 0.12 }, space: 'world', velocity: [0, 1.2, 0], gravity: 9.8,
    colorOverLifetime: g([0, '#4a4440', 1], [0.8, '#4a4440', 0.9], [1, '#4a4440', 0]),
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1 },
  },
  ...subs,
  // ---- the canister: dark metal body, a blinking core (the carrier), small arcs licking round it ----
  { id: 'body', ...canisterPath, size: 0.2, colorOverLifetime: g([0, '#2a2e40', 1], [1, '#343a52', 1]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'core', ...canisterPath, size: 0.1,
    colorOverLifetime: g([0, L[1], 1], [0.25, L[3], 1], [0.45, L[1], 1], [0.62, L[4], 1], [0.74, L[2], 1], [0.86, L[4], 1],
      [0.93, L[2], 1], [1, '#ffffff', 1]),
    sizeOverLifetime: [[0, 0.7], [0.8, 1], [1, 1.5]],
    subEmitters: BURST_SUBS.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 2 } },
  {
    // charge arcs licking round the canister as it climbs: rides the same hop, lit on uneven beats
    id: 'lick', ...canisterPath, size: 0.3, rotation: [0, 360],
    colorOverLifetime: g([0, L[3], 0], [0.55, L[3], 0], [0.6, L[4], 1], [0.68, L[3], 0], [0.78, L[3], 0], [0.83, L[4], 1],
      [0.9, L[3], 0.3], [1, L[4], 1]),
    textureSheet: BOLT_SHEET,
    render: { mode: 'billboard', texture: BOLT, blend: 'additive', intensity: 1.8, order: 2 },
  },
];

export default defineEffect({
  id: 'explosion/emp',
  style: 'realistic',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HOP },
    { name: 'impact', start: HOP, end: 0.6 },
    { name: 'hold', start: 0.6, end: 1.1 },
    { name: 'linger', start: 1.1, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  emitters,
  materials: {
    // the clip's brightness picks a desaturated ramp: white core, thin blue-white arcs, a muted slate-blue body
    arc_hot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: [
      { t: 0, color: '#14162a', a: 1 }, { t: 0.3, color: '#3c4878', a: 1 }, { t: 0.55, color: '#8c9cd0', a: 1 },
      { t: 0.78, color: '#dce4ff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }] }] },
    arc_body: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: [
      { t: 0, color: '#1e1a44', a: 1 }, { t: 0.4, color: '#343a6c', a: 1 }, { t: 0.7, color: '#7482b8', a: 1 }, { t: 1, color: '#c8d2f4', a: 1 }] }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: [
      { t: 0, color: '#1c1e26', a: 1 }, { t: 0.45, color: '#383c48', a: 1 }, { t: 1, color: '#62667a', a: 1 }] }, { node: 'soft', distance: 0.3 }] },
    flash_breakup: {
      nodes: [
        { node: 'distortion', strength: 0.25, scale: 2.5, scroll: [0, 0] },
        { node: 'noise', scale: 3, scroll: [0, 0], octaves: 2, seed: 9 },
        { node: 'dissolve', from: 0, to: 0.6, edge: 0.06, edgeColor: '#cfe0ff' },
      ],
    },
    haze_soft: { nodes: [{ node: 'distortion', strength: 0.3, scale: 1.5, scroll: [0.02, 0.05] }, { node: 'soft', distance: 0.5 }] },
  },
  lights: [
    { id: 'charge', anchor: 'target', phase: 'anticipation', color: 'element', range: 2,
      intensity: [[0, 0.2], [0.4, 0.6], [0.5, 0.2], [0.75, 1], [0.85, 0.4], [1, 1.4]] },
    { id: 'blast', anchor: 'target', phase: 'impact', color: 'element', range: 3,
      intensity: [[0, 3.5], [0.06, 2], [0.12, 2.6], [0.25, 1.2], [0.35, 1.8], [0.5, 0.8], [0.7, 1.1], [1, 0.4]] },
    { id: 'flicker', anchor: 'target', phase: 'hold', color: 'element', range: 3,
      intensity: [[0, 0.6], [0.04, 1.4], [0.1, 0.3], [0.5, 0.2], [0.55, 1], [0.6, 0.1], [1, 0]] },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.06, frequency: 30, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
});
