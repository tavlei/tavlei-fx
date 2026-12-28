// aura/wings, realistic (fire; defensive): two wings of fire spread on the unit's back and burn there steadily. Each
// wing is long, flat and swept back: a hot leading edge runs out from the shoulder blade, and seven flame feathers leave
// it at even steps, trailing out and down, the outer ones longest. A feather is a stream of flames from a generated
// fire loop (Kandinsky 6 Lite video -> 8x8 flipbook, textures/flipbooks/k6lite/fire_torch_a_s702.png) that ride out
// along it, each turned to point along the feather, with its own size, tilt and clip frame. The clip's brightness picks
// a blackbody ramp that falls off to dark brown (not red-grey), and the tint cools from white at the root to brown at
// the tip, so the white-yellow core sits on the shoulders and leading edge. Short hot flames burn over the roots, a low
// warm glow sits between the shoulders, a subtle heat haze shimmers above, embers lift off the wings, and thin soot
// leaves the two outer feather tips (the pre-lit smoke_plume clip on the meteor soot ramp, played once per sprite).
// The loop is the whole effect: every layer emits at a steady rate, and a one-step intro places aged copies along each
// path (prewarm), so the wings are full from the first frame to the last. Defensive tier: translucent flames, the body
// stays visible. FXIR has no emitter offset: hidden carriers fly from the anchor to each root and fire their layer there
// on death. Numbers are art, tuned by eye on the renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const w = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ramp = (...keys: [t: number, color: string][]): Gradient => keys.map(([t, color]) => ({ t, color, a: 1 }));
const HIDDEN = w([0, 0], [1, 0]);

const FLAME = { file: 'textures/flipbooks/k6lite/fire_torch_a_s702.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** The fire loop at its own pace, each flame from its own random frame (a loop: any start is seamless). */
const FLAME_SHEET = { cols: 8, rows: 8, mode: 'fps' as const, fps: 26, startFrame: [0, 63] as [number, number] };
/** The plume clip plays once over each soot sprite's life, so its shape keeps changing. */
const PLUME_SHEET = { cols: 8, rows: 8, frames: 64, mode: 'lifetime' as const, cycles: 1 };
/** Clip brightness -> full blackbody: dark red-brown rags (a dark warm body that reads on a light ground), deep red,
 * orange, yellow, a white-yellow core in the densest flame. */
const WING: Gradient = ramp([0, '#241812'], [0.1, '#3e2618'], [0.22, '#963410'], [0.36, '#ee6314'], [0.5, '#ffb043'], [0.64, '#ffd88a'], [0.78, '#fff4d6'], [0.9, '#ffffff']);
/** Plume brightness -> warm soot greys (the meteor recipe): lit tops, shaded undersides, never pale. */
const SOOT = ramp([0, '#2a2522'], [0.45, '#4a423e'], [1, '#847a74']);
/** Embers: bright core, dull orange, dark red-brown; alpha blended so they also read on a light background. */
const EMBER = g([0, '#ffe2a8', 0], [0.06, '#ffe2a8', 1], [0.2, '#f0a050', 1], [0.6, '#b44e1e', 0.9], [1, '#4a1a0c', 0]);

const INTRO = 0.05;
const END = 4.6;

/** Seconds a hidden carrier flies to put its layer at a root point. */
const SEED_S = 0.05;
/** Shoulder-blade root of the right wing (local to the waist anchor; the back is -z). */
const ROOT: Vec3 = [0.085, 0.36, -0.28];
/** The leading edge runs out and a little up from the root; feather roots sit along it. */
const ARM_DEG = 38;
const ARM_LEN = 1.02;
/** Right-wing feathers: place along the leading edge (0..1), angle (degrees from +x, counter-clockwise), reach (m).
 * Swept back: they trail out and down, the outer ones longest and flattest. */
const FEATHERS: [t: number, deg: number, len: number][] = [
  [1, 24, 1.05], [0.85, 5, 1.15], [0.68, -14, 1.18], [0.51, -32, 1.06],
  [0.34, -48, .92], [0.17, -63, .76], [0, -77, .59],
];
/** Flame life (s): a flame crosses its feather in this time. */
const LIFE = 1.0;

// Keep the feather roots and flames on the moving unit. Soot and embers keep drifting after release.
const BASE = { anchor: 'source', speed: 0, shape: { type: 'point' }, space: 'local' } as const;
/** Carriers share the embers' render, so they batch with them (they are fully transparent). */
const EMBER_RENDER = { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 2 } as const;

const emitters: Emitter[] = [];
const carrierTo = (id: string, at: Vec3, sub: string, o: Partial<Emitter>): Emitter => ({
  ...BASE, id, phase: 'loop', loop: true, maxParticles: 4, rate: 0, bursts: [],
  lifetime: SEED_S, size: 0.01, velocity: carry(at, SEED_S),
  colorOverLifetime: HIDDEN, subEmitters: [{ trigger: 'death', emitter: sub }], render: EMBER_RENDER, ...o,
});

/** The tail of a curve from life fraction `f` on, re-timed to 0..1 (an aged copy's curve). */
function tailCurve(c: [number, number][], f: number): [number, number][] {
  const at = (x: number) => {
    for (let i = 1; i < c.length; i++) {
      const [t0, v0] = c[i - 1]!;
      const [t1, v1] = c[i]!;
      if (x <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
    }
    return c[c.length - 1]![1];
  };
  return [[0, at(f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
}
/** The tail of a gradient from life fraction `f` on, re-timed to 0..1 (alpha and colour of the key before `f`). */
function tailGradient(gr: Gradient, f: number): Gradient {
  let first = gr[0]!;
  for (const k of gr) if (k.t <= f) first = k;
  const next = gr.find((k) => k.t > f);
  const a = next && next.t > first.t ? first.a + ((next.a - first.a) * (f - first.t)) / (next.t - first.t) : first.a;
  return [{ ...first, t: 0, a }, ...gr.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
}

/**
 * A steady layer fed at `at`: the loop carrier at `rate`, plus a prewarm: for each age, an intro carrier drops `n` aged
 * copies where the stream has carried them by then, so the layer is full from the first frame.
 */
function feed(src: Emitter, at: Vec3, rate: number, ages: number[], n = 1): void {
  emitters.push(src, carrierTo(`${src.id}_seed`, at, src.id, { rate }));
  const life = Array.isArray(src.lifetime) ? src.lifetime : [src.lifetime as number, src.lifetime as number];
  const v = src.velocity ?? [0, 0, 0];
  ages.forEach((age, k) => {
    const f = age / life[1]!;
    const id = `${src.id}_pre${k}`;
    const copy: Emitter = {
      ...src, id, maxParticles: n + 1, bursts: [{ time: 0, count: n }],
      lifetime: [Math.max(0.05, life[0]! - age), life[1]! - age],
      sizeOverLifetime: tailCurve(src.sizeOverLifetime ?? [[0, 1], [1, 1]], f),
      colorOverLifetime: tailGradient(src.colorOverLifetime, f),
    };
    emitters.push(copy, carrierTo(`${id}_seed`, [at[0] + v[0] * age, at[1] + v[1] * age, at[2] + v[2] * age], id, {
      phase: 'intro', loop: false, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    }));
  });
}
/** A sub layer fired once per carrier death. */
const sub = (e: Omit<Emitter, 'sub' | 'loop' | 'rate' | 'bursts' | 'anchor' | 'space'> & Pick<Partial<Emitter>, 'space'>): Emitter => ({
  anchor: 'source', space: 'local', sub: true, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], ...e,
});
const flame = (order?: number, intensity = 1) => ({
  mode: 'billboard' as const, texture: FLAME, blend: 'alpha' as const, intensity, material: 'wing',
  ...(order ? { order } : {}),
});

// Back to front: glow, haze and soot behind (order -1), the feathers, the root flames over them (order 1), embers.
feed(sub({
  id: 'glow', maxParticles: 6, lifetime: [1.1, 1.5], speed: 0, size: [1.5, 1.8], rotation: [0, 360], shape: { type: 'circle', radius: 0.08 },
  colorOverLifetime: g([0, '#8a5028', 0], [0.35, '#8a5028', 0.13], [0.7, '#6e3a1e', 0.1], [1, '#6e3a1e', 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -1 },
}), [0, 0.5, -0.3], 3, [0.4, 0.9]);
feed(sub({
  id: 'haze', maxParticles: 4, lifetime: 1.6, speed: 0, size: 2.4, shape: { type: 'point' }, velocity: [0, 0.2, 0],
  colorOverLifetime: w([0, 0], [0.25, 0.7], [0.7, 0.7], [1, 0]),
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
}), [0, 0.7, -0.2], 1.4, [0.7]);

const ar = (ARM_DEG * Math.PI) / 180;
/** Flame look along a feather: white at the root, straw, cooling to brown at the tip; alpha falls off early. */
const FEATHER_LOOK = g([0, '#ffffff', 0], [0.08, '#ffffff', 0.78], [0.35, '#ffffff', 0.85], [0.62, '#ffffff', 0.68], [0.85, '#ffffff', 0.32], [1, '#ffffff', 0]);
for (const side of [1, -1] as const) {
  const s = side > 0 ? 'r' : 'l';
  const lean = (d: number) => (side > 0 ? d : 180 - d);
  // The leading edge: a stream of hot flames along the arm, the wing's bright front.
  const lr = (lean(ARM_DEG) * Math.PI) / 180;
  const vl = (ARM_LEN * 0.95) / LIFE;
  feed(sub({
    id: `edge_${s}`, maxParticles: 18, lifetime: [LIFE * 0.85, LIFE * 1.1], speed: [0, 0.05],
    size: [0.265, 0.365], rotation: [lean(ARM_DEG) - 90 - 8, lean(ARM_DEG) - 90 + 8],
    shape: { type: 'sphere', radius: 0.03 }, velocity: [Math.cos(lr) * vl, Math.sin(lr) * vl, 0],
    noise: { strength: 0.04, frequency: 1.1, scrollSpeed: 0.5, octaves: 2 },
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.75]], textureSheet: FLAME_SHEET,
    colorOverLifetime: g([0, '#ffffff', 0], [0.08, '#ffffff', 0.85], [0.6, '#ffffff', 0.7], [1, '#ffffff', 0]),
    render: flame(),
  }), [ROOT[0] * side, ROOT[1], ROOT[2] + 0.01], 13, [0.2, 0.45, 0.7], 2);

  FEATHERS.forEach(([t, deg0, len], i) => {
    const deg = lean(deg0);
    const r = (deg * Math.PI) / 180;
    const dir: Vec3 = [Math.cos(r), Math.sin(r), 0];
    const root: Vec3 = [(ROOT[0] + Math.cos(ar) * ARM_LEN * t) * side, ROOT[1] + Math.sin(ar) * ARM_LEN * t, ROOT[2] - 0.012 * i];
    const v = (len * 0.79) / LIFE;
    // Flames ride out along the feather, tip pointing outward (the clip's flame points up: rotate by deg - 90), each
    // its own size, tilt and clip frame; they thin and cool towards the feather tip.
    feed(sub({
      id: `f_${s}${i}`, maxParticles: 14, lifetime: [LIFE * 0.8, LIFE * 1.1], speed: [0, 0.05],
      size: [0.145 * len + 0.11, 0.205 * len + 0.145], rotation: [deg - 90 - 9, deg - 90 + 9],
      shape: { type: 'sphere', radius: 0.03 }, velocity: [dir[0] * v, dir[1] * v, 0],
      noise: { strength: 0.04, frequency: 1.1, scrollSpeed: 0.5, octaves: 2 },
      sizeOverLifetime: [[0, 0.7], [0.25, 1], [0.7, 0.93], [1, 0.24]], textureSheet: FLAME_SHEET,
      colorOverLifetime: FEATHER_LOOK, render: flame(),
    }), root, 11 + (i % 2), [0.25, 0.5, 0.75], 2);
    if (i === 0 || i === 2) {
      // Soot: a thin, dark, pre-lit plume wisp leaving the outer feather tips, fading in, rising and shearing outward.
      const tip: Vec3 = [root[0] + dir[0] * len * 0.79, root[1] + dir[1] * len * 0.79 + 0.05, root[2] - 0.05];
      feed(sub({
        space: 'world', id: `soot_${s}${i}`, maxParticles: 6, lifetime: [1.9, 2.3], speed: [0.02, 0.06], size: [0.26, 0.39], rotation: [-25, 25],
        shape: { type: 'sphere', radius: 0.1 }, velocity: [0.05 * side, 0.17, 0],
        sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.6]], textureSheet: PLUME_SHEET,
        colorOverLifetime: w([0, 0], [0.3, 0.08], [0.55, 0.06], [0.85, 0.04], [1, 0]),
        render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
      }), tip, 1.1 + 0.2 * i, [0.7, 1.4]);
    }
  });

  // Root flames: short, hot, dense flames where the wing leaves the shoulder: the brightest value of the effect.
  feed(sub({
    id: `hot_${s}`, maxParticles: 12, lifetime: [0.5, 0.7], speed: [0.05, 0.12], size: [0.22, 0.3],
    rotation: [side > 0 ? -60 : 30, side > 0 ? -30 : 60],
    shape: { type: 'sphere', radius: 0.06 }, velocity: [0.3 * side, 0.15, 0],
    sizeOverLifetime: [[0, 0.6], [0.35, 1], [1, 0.7]], textureSheet: FLAME_SHEET,
    colorOverLifetime: w([0, 0], [0.12, 1], [0.6, 0.85], [1, 0]),
    render: flame(1, 1.35),
  }), [(ROOT[0] + 0.06) * side, ROOT[1] + 0.04, ROOT[2] + 0.02], 12, [0.2, 0.4], 2);

  // Embers: hot flecks shed off the wing, lifting and wandering, winking out.
  feed(sub({
    space: 'world', id: `ember_${s}`, maxParticles: 30, lifetime: [1.0, 1.6], speed: [0.1, 0.3], size: [0.03, 0.05], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.45 }, velocity: [0.1 * side, 0.55, 0],
    noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 },
    colorOverLifetime: EMBER, render: EMBER_RENDER,
  }), [0.76 * side, 0.64, -0.32], 11, [0.3, 0.7], 3);
}

/** Light flicker over the loop phase: slow uneven beats, same value at both ends. */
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
    { name: 'loop', start: INTRO, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: {} } },
  materials: {
    // The clip's brightness picks the blackbody ramp; soft edges against the body.
    wing: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: WING }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.022, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters,
  // A short-range light: warms the unit's back, not the floor.
  lights: [
    { id: 'pre', anchor: 'source', phase: 'intro', color: '#d8a878', intensity: [[0, 1], [1, 1]], range: 0.9 },
    { id: 'flicker', anchor: 'source', phase: 'loop', color: '#d8a878', intensity: flicker, range: 0.9 },
  ],
});
