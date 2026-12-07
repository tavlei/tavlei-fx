// impact/bite, toon: a basic bite. Two fat outlined crescents (upper jaw arching down, lower jaw cupping up) spring
// apart from the target on frame 1, then snap back toward each other and clamp: each jaw is a carrier that flies a
// short gravity arc and, where it stops, hands over to a held jaw that squashes on the clamp and shrinks out. A small
// outlined star pops in the gap at the clamp and a little spray of bits flies out sideways and drops. Poison keeps the
// shapes and swaps the ramp. Light-background read: every jaw and the clamp star sit on a dark outline band.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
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
    anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Jaw flight: both jaws start as one open ring on the target and are pulled together until their arcs overlap by
 * 2 * BITE (a clamped, lens-shaped mouth with the teeth interlocked). Each decelerates into the clamp, squashes there
 * and shrinks out onto its centre while it eases back (no sub emitters: mesh sub particles lose rotation3d on the web). */
const CLOSE = 0.075;
const BITE = 0.24;
const G = (2 * BITE) / (CLOSE * CLOSE);
const V = G * CLOSE;
const LIFE = CLOSE + 0.1;
const k = CLOSE / LIFE;

/** A jaw is mesh crescents (spec/src/semantics/meshes.ts: arc in XZ centred on +X, inner edge tapering to points),
 * stood up to face the camera and turned to centre on `deg` (90 = up) with rotation3d [90, deg, 0]. */
type Arc = { radius: number; width: number; arc: number };
const JAW: Arc = { radius: 0.42, width: 0.13, arc: 176 };
const JAW_O: Arc = { radius: 0.465, width: 0.215, arc: 186 };
/** Teeth: short wide arcs on the jaw's inner edge, so the taper makes a point aimed at the centre. The upper pair sits
 * between the lower three, so they interlock on the clamp. Each piece is its own mesh draw call. */
const TOOTH: Arc = { radius: 0.33, width: 0.15, arc: 24 };
const TOOTH_O: Arc = { radius: 0.35, width: 0.2, arc: 32 };
const TEETH = { up: [-19, 19], lo: [-36, 0, 36] };

function piece(id: string, a: Arc, deg: number, order: number, o: Partial<Emitter>): Emitter {
  return em({
    id, phase: 'impact', lifetime: LIFE, size: 1, rotation3d: [90, deg, 0],
    render: {
      mode: 'mesh', mesh: { procedural: 'crescent', ...a, segments: 32 }, texture: 'disc', blend: 'alpha', intensity: 1,
      cull: 'none', order,
    },
    ...o,
  });
}

/** One jaw (`up` or `lo`): its outline bands (order 1) and bodies (order 2). */
function jaw(side: 'up' | 'lo', p: Palette): Emitter[] {
  const s = side === 'up' ? 1 : -1;
  const c = side === 'up' ? 90 : 270;
  const o: Partial<Emitter> = {
    velocity: [0, -s * V, 0], gravity: -s * G,
    sizeOverLifetime: [[0, 1.12], [k * 0.5, 1.02], [k, 1], [k + 0.08, 0.9], [k + 0.2, 0.95], [1, 0.15]],
  };
  const ink = bandsAt([[0, p[0], 1], [k + 0.25, p[1], 0.9]]);
  const body = bandsAt([[0, p[3], 1], [k * 0.6, p[2], 1], [k + 0.35, p[1], 1]]);
  const tooth = bandsAt([[0, p[4], 1], [k + 0.2, p[3], 1], [k + 0.45, p[2], 1]]);
  const teeth = TEETH[side];
  return [
    piece(`jaw_${side}_ink`, JAW_O, c, 1, { ...o, colorOverLifetime: ink }),
    ...teeth.map((t, i) => piece(`tooth${i}_${side}_ink`, TOOTH_O, c + t, 1, { ...o, colorOverLifetime: ink })),
    piece(`jaw_${side}`, JAW, c, 2, { ...o, colorOverLifetime: body }),
    ...teeth.map((t, i) => piece(`tooth${i}_${side}`, TOOTH, c + t, 2, { ...o, colorOverLifetime: tooth })),
  ];
}

const build = (el: string): Emitter[] => {
  const p = RAMPS[el]!;
  return [
    // Bits: a small spray of chunks out of the clamp, sideways and up, falling.
    em({
      id: 'bits', phase: 'impact', lifetime: [0.26, 0.34], size: [0.09, 0.14], maxParticles: 10, speed: [2.2, 3.4],
      bursts: [{ time: CLOSE, count: 7 }], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
      velocity: [0, 1.4, 0], gravity: 12, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.6, p[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.15]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
    }),
    ...jaw('up', p), ...jaw('lo', p),
    // Clamp star: a small outlined four-point star in the gap where the jaws meet.
    em({
      id: 'clamp_back', phase: 'impact', rotation: [0, 0], lifetime: 0.11, size: 0.62, bursts: [{ time: CLOSE, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[0], 1], [0.6, p[1], 0.9]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.1]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
    em({
      id: 'clamp', phase: 'impact', rotation: [0, 0], lifetime: 0.1, size: 0.46, bursts: [{ time: CLOSE, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.1]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    }),
  ];
};

const grads = (el: string) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'impact/bite',
  style: 'toon',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.44,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'dissipation', start: 0.1, end: 0.44 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: grads('physical') }, poison: { gradients: grads('poison') } },
  emitters: build('physical'),
});
