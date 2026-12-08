// aura/wings, realistic (fire; defensive): two wings of fire open on the unit's back and burn there slowly. Each wing is
// a fan of six flame feathers swept up and out from the shoulder blades; a feather is a stream of tongues from the
// generated sideways flame loop (Kandinsky 6 Lite video -> 8x8 flipbook, textures/flipbooks/k6lite/flame_stream_r6_s801.png:
// a turbulent stream from the cell's left edge to a torn tip on the right), each stretched along its flight so its
// thick root trails back to the shoulder and its torn tip leads outward. Tongues leave the root small, swell and cool as
// they drift out (the clip's brightness picks a muted blackbody ramp; the tint cools from white to a dull red-brown), so
// the hottest value sits at the shoulders and the tips break up into deep red rags. A few short hot tongues burn at the
// roots, a low warm glow sits between the shoulders, embers lift off the wings and wink out, thin soot rises off the
// upper feathers (the pre-lit smoke_plume clip on a dark soot ramp, played once per sprite) and a subtle heat haze
// shimmers behind the back. Intro: the feathers stream out of the shoulders, so the wings unfold; outro: the roots stop
// feeding, the last tongues burn out along the feathers and the soot drifts away. Defensive tier: muted colour,
// translucent soft-edged feathers, the body stays visible. FXIR has no emitter offset: hidden carriers fly from the
// anchor to each root and fire their layer there on death. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ramp = (...keys: [t: number, color: string][]): Gradient => keys.map(([t, color]) => ({ t, color, a: 1 }));
const HIDDEN = w([0, 0], [1, 0]);

const STREAM = { file: 'textures/flipbooks/k6lite/flame_stream_r6_s801.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** The stream loop, slowed to a lazy roll, each tongue from its own random frame (a loop: any start is seamless). */
const STREAM_SHEET = { cols: 8, rows: 8, mode: 'fps' as const, fps: 14, startFrame: [0, 63] as [number, number] };
/** The plume clip plays once over each soot sprite's life, so its shape keeps changing. */
const PLUME_SHEET = { cols: 8, rows: 8, frames: 64, mode: 'lifetime' as const, cycles: 1 };
/** Clip brightness -> muted blackbody (defensive: low saturation): soot-brown rags, deep red-brown, dull orange,
 * pale straw, a warm near-white only in the densest root. */
const WING: Gradient = [{ t: 0, color: '#36160e', a: 0 }, { t: 0.12, color: '#5e2a1a', a: 0.55 }, ...ramp([0.28, '#905030'], [0.46, '#c4864e'], [0.64, '#e6c08a'], [0.82, '#fbeed6'])];
/** Plume brightness -> warm soot greys (the meteor recipe): lit tops, shaded undersides, never pale. */
const SOOT = ramp([0, '#2a2522'], [0.45, '#4a423e'], [1, '#847a74']);
/** Embers: bright core, dull orange, dark red-brown; alpha blended so they also read on a light background. */
const EMBER = g([0, '#ffe2a8', 0], [0.06, '#ffe2a8', 1], [0.2, '#f0a050', 1], [0.6, '#b44e1e', 0.9], [1, '#4a1a0c', 0]);

const INTRO = 0.7;
const LOOP_END = 3.8;
const END = 4.9;

/** Seconds a hidden carrier flies to put its layer at a root point. */
const SEED_S = 0.05;
/** Shoulder-blade root of the right wing (local to the waist anchor; the back is -z). */
const ROOT: Vec3 = [0.1, 0.36, -0.28];
/** The wing's leading edge runs up and out from the root; feather roots step out along it. */
const ARM_DEG = 60;
const ARM_LEN = 0.34;
/** Right-wing feathers, shoulder to tip: place along the arm (0..1), angle (degrees from +x, counter-clockwise), reach
 * (m). The long ones sweep out near the top of the fan, the short ones hang lower by the body. */
const FEATHERS: [t: number, deg: number, len: number][] = [
  [1, 80, 0.85], [0.82, 58, 1.15], [0.62, 37, 1.3], [0.42, 17, 1.2], [0.22, -3, 1.0], [0.04, -24, 0.7],
];
/** Tongue life (s): a tongue crosses its feather in this time. */
const LIFE = 1.2;

const BASE = { anchor: 'source', speed: 0, shape: { type: 'point' }, space: 'world' } as const;
/** Carriers share the embers' render, so they batch with them (they are fully transparent). */
const EMBER_RENDER = { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 2 } as const;

const emitters: Emitter[] = [];
/** Hidden carriers to `at`, firing `sub` there on death: an intro copy (unfold) and a loop copy, both at `rate`. */
function feed(id: string, at: Vec3, rate: number, sub: string, max = 6): void {
  const carrier = (phase: 'intro' | 'loop'): Emitter => ({
    ...BASE, id: `${id}_${phase}`, phase, loop: phase === 'loop', maxParticles: max, rate, bursts: [],
    lifetime: SEED_S, size: 0.01, velocity: [at[0] / SEED_S, at[1] / SEED_S, at[2] / SEED_S],
    colorOverLifetime: HIDDEN, subEmitters: [{ trigger: 'death', emitter: sub }], render: EMBER_RENDER,
  });
  emitters.push(carrier('intro'), carrier('loop'));
}
/** A sub layer fired once per carrier death. */
const sub = (e: Omit<Emitter, 'sub' | 'loop' | 'rate' | 'bursts' | 'anchor' | 'space'>): Emitter => ({
  anchor: 'source', space: 'world', sub: true, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], ...e,
});
const tongue = (order?: number) => ({
  mode: 'stretched' as const, stretch: 0, texture: STREAM, blend: 'alpha' as const, intensity: 1, material: 'wing',
  ...(order ? { order } : {}),
});

// Back to front: glow, haze and soot behind (order -1), the feathers, the root tongues over them (order 1), embers.
const glow = sub({
  id: 'glow', maxParticles: 6, lifetime: [1.1, 1.5], speed: 0, size: [1.8, 2.1], rotation: [0, 360], shape: { type: 'circle', radius: 0.08 },
  colorOverLifetime: g([0, '#8a4424', 0], [0.35, '#8a4424', 0.13], [0.7, '#6e3018', 0.1], [1, '#6e3018', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
});
const haze = sub({
  id: 'haze', maxParticles: 4, lifetime: 1.6, speed: 0, size: 1.9, shape: { type: 'point' }, velocity: [0, 0.2, 0],
  colorOverLifetime: w([0, 0], [0.25, 0.7], [0.7, 0.7], [1, 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
});
emitters.push(glow, haze);
feed('glow_seed', [0, 0.7, -0.3], 3, 'glow');
feed('haze_seed', [0, 0.75, -0.36], 1.2, 'haze', 3);

// Soot: thin, dark, pre-lit plume wisps rising from behind the upper wings, drifting up and aside, outliving the flames.
const soot = sub({
  id: 'soot', maxParticles: 8, lifetime: [2.3, 2.8], speed: [0.03, 0.12], size: [1.0, 1.3], rotation: [-25, 25],
  shape: { type: 'sphere', radius: 0.55 }, velocity: [0.1, 0.36, 0],
  sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.35]], textureSheet: PLUME_SHEET,
  colorOverLifetime: w([0, 0], [0.2, 0.2], [0.5, 0.17], [0.8, 0.06], [1, 0]),
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
});
emitters.push(soot);
feed('soot_seed', [0, 0.95, -0.4], 1.6, soot.id, 3);

const ar = (ARM_DEG * Math.PI) / 180;
for (const side of [1, -1] as const) {
  const s = side > 0 ? 'r' : 'l';
  FEATHERS.forEach(([t, deg0, len], i) => {
    const deg = side > 0 ? deg0 : 180 - deg0;
    const r = (deg * Math.PI) / 180;
    const dir: Vec3 = [Math.cos(r), Math.sin(r), 0];
    const root: Vec3 = [(ROOT[0] + Math.cos(ar) * ARM_LEN * t) * side, ROOT[1] + Math.sin(ar) * ARM_LEN * t, ROOT[2] - 0.015 * i];
    const v = (len * 0.75) / LIFE;
    const feather = sub({
      id: `f_${s}${i}`, maxParticles: 14, lifetime: [LIFE * 0.85, LIFE * 1.1], speed: [0, 0.06], size: [0.32 * len + 0.12, 0.38 * len + 0.14],
      shape: { type: 'sphere', radius: 0.03 }, velocity: [dir[0] * v, dir[1] * v + 0.04, 0],
      noise: { strength: 0.08, frequency: 0.9, scrollSpeed: 0.4, octaves: 1 },
      sizeOverLifetime: [[0, 0.25], [0.35, 0.7], [0.75, 0.95], [1, 1.05]], textureSheet: STREAM_SHEET,
      colorOverLifetime: g([0, '#ffffff', 0], [0.12, '#fff4e8', 0.55], [0.5, '#f0c8a0', 0.46], [0.78, '#c08060', 0.24], [1, '#a06a50', 0]),
      render: tongue(),
    });
    emitters.push(feather);
    feed(`fseed_${s}${i}`, root, 10 + 1.5 * (i % 3), feather.id, 4);
  });
}

for (const side of [1, -1] as const) {
  const s = side > 0 ? 'r' : 'l';
  // Root tongues: short, hot, denser flames where the feathers leave the shoulders: the brightest value of the effect.
  const hot = sub({
    id: `hot_${s}`, maxParticles: 10, lifetime: [0.45, 0.6], speed: [0.05, 0.15], size: [0.26, 0.32],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [0.32 * side, 0.3, 0],
    sizeOverLifetime: [[0, 0.4], [0.4, 0.9], [1, 1]], textureSheet: STREAM_SHEET,
    colorOverLifetime: w([0, 0], [0.15, 0.62], [0.6, 0.45], [1, 0]),
    render: tongue(1),
  });
  emitters.push(hot);
  feed(`hseed_${s}`, [(ROOT[0] + 0.09) * side, ROOT[1] + 0.08, ROOT[2] + 0.02], 11, hot.id, 4);
}

for (const side of [1, -1] as const) {
  const s = side > 0 ? 'r' : 'l';
  // Embers: hot flecks shed off the wing, lifting and wandering, winking out.
  const ember = sub({
    id: `ember_${s}`, maxParticles: 12, lifetime: [1.0, 1.5], speed: [0.05, 0.2], size: [0.028, 0.042], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.32 }, velocity: [0.1 * side, 0.55, 0], gravity: -0.1,
    noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: EMBER, render: EMBER_RENDER,
  });
  emitters.push(ember);
  feed(`eseed_${s}`, [0.5 * side, 0.72, -0.32], 5, ember.id, 3);
}

/** Light flicker over the loop phase: slow uneven beats, same value at both ends so the loop has no seam. */
const flicker: [number, number][] = [
  [0, 1], [0.1, 0.85], [0.21, 1.08], [0.33, 0.9], [0.44, 1.02], [0.56, 0.8], [0.68, 1.05], [0.8, 0.88], [0.9, 0.98], [1, 1],
];

export default defineEffect({
  id: 'aura/wings',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 3,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // The clip's brightness picks the muted blackbody ramp; soft edges against the body.
    wing: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: WING }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 3.5, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters,
  lights: [
    { id: 'kindle', anchor: 'source', phase: 'intro', color: '#d8a070', intensity: [[0, 0], [1, 1]], range: 2.5 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: '#d8a070', intensity: flicker, range: 2.5 },
    { id: 'fade', anchor: 'source', phase: 'outro', color: '#d8a070', intensity: [[0, 1], [0.6, 0.2], [1, 0]], range: 2.5 },
  ],
});
