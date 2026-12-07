// pickup/powerup, toon (lightning, neutral; idle): a power-up capsule to collect. Loop (idle): an upright pill in flat
// bands (deep outline, a dark shade crescent, saturated body, light facet, pale core) hovers over a ground shadow; it
// spins: a white stripe sweeps across its face from left to right over and over, and a thick dark-edged ring round its
// waist carries a comet (white head, cyan tail) that runs round it in step (behind the pill on the far side, in front
// on the near side). Five times a loop a crackle flickers on the pill, short cyan arcs jump out and spark stars fall. Proc (picked up): a six-ray
// flash pops over a darker backing burst, a ring with a dark edge snaps out and fades in steps, short arcs shoot out
// and spark stars spray up and fall. Idle tier: small and muted. Numbers are art, tuned by eye on the factory renders;
// none is a target.
//
// The pill and every moving light are placed by invisible carriers that fly to their spot and fire the part there on
// death (`carry`); pill bands are stretched quads placed with `capsule`, so every width covers the same stroke.
import { capsule, carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
/** Neutral: a cool slate ramp (not pure grey), dark to light, with the neutral ramp's values. */
const NEUTRAL: Palette = ['#22272f', '#5f6a7a', '#a0abbb', '#d8dee8', '#f8fafc'];
/** Accent of each element (crackle arcs and the ring comet): a cyan for lightning, a pale ice slate for neutral. */
const ACCENT: Record<string, string> = { lightning: '#4fe3ff', neutral: '#b9e4ef' };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 2.4;
const PROC_END = 1.0;
/** One spin of the pill (s): the stripe sweep and the ring light both take one spin. Four spins per loop. */
const SPIN = LOOP_END / 4;
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const seed = (id: string, phase: 'loop' | 'proc', at: [number, number, number], times: number[], subs: string[]) => em({
  id, phase, loop: phase === 'loop', maxParticles: times.length + 1, lifetime: CL, size: 0.01,
  bursts: times.map((time) => ({ time, count: 1 })), velocity: carry(at, CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const bill = (texture: 'disc' | 'star' | 'flash' | 'ring_hard' | 'streak', order: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** The pill: a vertical stroke from PA to PB; bands of each width share it (`capsule`, almost no drift). */
/** Scale of the pickup (the pill, ring and shadow). */
const K = 1.5;
const PA: [number, number, number] = [0, -0.22 * K, 0];
const PB: [number, number, number] = [0, 0.22 * K, 0];
const DRIFT = 0.001;
/** A pill band: its carrier spot (the band's head) and its sub emitter, living one loop and reborn in place. */
const band = (id: string, x: number, width: number, color: string, order: number, shrink = 0, life = LOOP_END + 0.02, soc?: Curve) => {
  const a: [number, number, number] = [PA[0] + x, PA[1] + shrink, PA[2]];
  const b: [number, number, number] = [PB[0] + x, PB[1] - shrink, PB[2]];
  const c = capsule(a, b, width, { drift: DRIFT });
  return {
    head: c.head,
    sub: em({
      id, sub: true, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: life, size: width, velocity: c.velocity,
      colorOverLifetime: bandsAt([[0, color, 1]]), ...(soc ? { sizeOverLifetime: soc } : {}),
      render: { mode: 'stretched', stretch: c.stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
    }),
  };
};

/** Waist ring: radius, height, tilt toward the camera (degrees). */
const RING_R = 0.42 * K;
const RING_Y = 0;
const TILT = 16;
/** A point on the waist ring at angle `th` (0 = right, 90 = toward the camera). */
const ringPoint = (th: number): [number, number, number] => {
  const r = (th * Math.PI) / 180;
  const t = (TILT * Math.PI) / 180;
  const z = Math.sin(r) * RING_R;
  return [Math.cos(r) * RING_R, RING_Y + z * Math.sin(t), z * Math.cos(t)];
};
/** Ring light stops per spin. */
const STOPS = 8;

const build = (p: Palette, acc: string): Emitter[] => {
  const out: Emitter[] = [];
  // Ground shadow: a small dark disc on the floor under the pill.
  out.push(seed('shadow_seed', 'loop', [0, -0.62 * K, 0], [0], ['shadow']), em({
    id: 'shadow', sub: true, maxParticles: 3, lifetime: LOOP_END + 0.02, size: 0.5 * K, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[0], 0.35]]), sizeOverLifetime: [[0, 1], [0.5, 0.9], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -2 },
  }));
  // Back half of the waist ring (dark edge band under a light band), drawn before the pill.
  const half = (id: string, yaw: number, inner: number, color: string, order: number) => em({
    id, phase: 'loop', loop: true, space: 'local', lifetime: LOOP_END + 0.02, size: 1, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, color, 1]]), textureSheet: FLAT, rotation3d: [TILT, yaw, 0],
    render: { mode: 'mesh', mesh: { procedural: 'crescent', radius: RING_R, width: inner, arc: 180, segments: 24 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order },
  });
  // Pill bands, back to front: deep outline, a dark shade band (shows as a crescent down the right side), the saturated
  // mid band shifted left, a light facet and a pale core down the middle; the white stripe sweeps over them.
  const bands = [
    band('pill_o', 0, 0.54 * K, p[0], 0),
    band('pill_shade', 0, 0.43 * K, p[1], 1),
    band('pill', -0.035 * K, 0.35 * K, p[2], 2, 0.015 * K),
    band('pill_hi', -0.08 * K, 0.12 * K, p[3], 3, 0.06 * K),
    band('pill_core', 0.01 * K, 0.07 * K, p[3], 3, 0.1 * K),
  ];
  // Spin stripe: a near-white stripe steps across the face, narrow at the edges, wide in the middle.
  const STRIPES: [number, number][] = [[-0.13, 0.06], [-0.05, 0.09], [0.03, 0.09], [0.1, 0.06]];
  const stripeLife = SPIN / 2 / STRIPES.length + 0.02;
  const stripes = STRIPES.map(([x, w], i) => band(`stripe${i}`, x * K, w * K, p[4], 3, (0.05 + Math.abs(x) * 0.4) * K, stripeLife));
  out.push(
    half('ring_back_o', 90, 0.2 * K / 1.5, p[0], -1),
    half('ring_back', 90, 0.11 * K / 1.5, p[3], -1),
    ...bands.map((b) => seed(`${b.sub.id}_seed`, 'loop', b.head, [0], [b.sub.id])),
    ...bands.map((b) => b.sub),
    ...stripes.map((b, i) => seed(`${b.sub.id}_seed`, 'loop', b.head,
      Array.from({ length: 4 }, (_, k) => k * SPIN + (i * SPIN) / 2 / STRIPES.length), [b.sub.id])),
    ...stripes.map((b) => b.sub),
    half('ring_front_o', -90, 0.2 * K / 1.5, p[0], 5),
    half('ring_front', -90, 0.11 * K / 1.5, p[3], 5),
  );
  // Ring comet: a short streak runs round the waist ring once per spin (a dark backing streak under a white head and an
  // accent tail), behind the pill on the far half and in front on the near half. Each stop launches a streak along the
  // ring's tangent that reaches the next stop as the next one starts.
  const w = (2 * Math.PI) / SPIN;
  const tl = (TILT * Math.PI) / 180;
  const runLife = SPIN / STOPS + 0.02;
  for (let i = 0; i < STOPS; i++) {
    const th = -90 + (360 * i) / STOPS;
    const r = (th * Math.PI) / 180;
    const near = Math.sin(r) >= 0;
    const vel: [number, number, number] = [-Math.sin(r) * w * RING_R, Math.cos(r) * Math.sin(tl) * w * RING_R, Math.cos(r) * Math.cos(tl) * w * RING_R];
    const order = near ? 6 : -1;
    const ids = [`run${i}_back`, `run${i}_tail`, `run${i}`];
    out.push(seed(`run${i}_seed`, 'loop', ringPoint(th), Array.from({ length: 4 }, (_, k) => k * SPIN + (i * SPIN) / STOPS), ids));
    ([[ids[0], 0.17, p[0], 0.06], [ids[1], 0.12, acc, 0.05], [ids[2], 0.1, p[4], 0.012]] as const).forEach(([id, size, c, stretch]) =>
      out.push(em({
        id, sub: true, maxParticles: 6, bursts: [{ time: 0, count: 1 }], lifetime: runLife, size: size * K, velocity: vel,
        colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.6]],
        render: { mode: 'stretched', stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
      })));
  }
  // Crackle: a small flickering burst at an end of the pill, with two or three spark stars that jump off and fall.
  // Five times a loop, at a different spot each time; short accent arcs jump out of it.
  ([[[0.12, 0.3, 0.05], 0.15], [[-0.15, -0.26, 0.05], 0.6], [[0.16, -0.1, 0.05], 1.05], [[-0.13, 0.18, 0.05], 1.5],
    [[0.05, -0.32, 0.05], 1.95]] as const).forEach(([at, t], i) =>
    out.push(seed(`crackle${i}_seed`, 'loop', [at[0] * K, at[1] * K, at[2]], [t], ['crackle_back', 'crackle', 'crackle_arcs', 'sparks'])));
  const flicker: Curve = [[0, 0], [0.1, 1.15], [0.25, 0.45], [0.4, 1], [0.55, 0.35], [0.7, 0.8], [1, 0]];
  out.push(
    em({ id: 'crackle_back', sub: true, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: 0.3, size: 0.46, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: flicker, render: bill('flash', 6) }),
    em({ id: 'crackle', sub: true, maxParticles: 3, bursts: [{ time: 0, count: 1 }], lifetime: 0.3, size: 0.34, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, acc, 1]]), sizeOverLifetime: flicker, render: bill('flash', 6) }),
    em({ id: 'crackle_arcs', sub: true, maxParticles: 12, bursts: [{ time: 0, count: 3 }], lifetime: [0.1, 0.14], size: [0.05, 0.07],
      speed: [2.6, 3.4], shape: { type: 'sphere', radius: 0.03 }, colorOverLifetime: bandsAt([[0, acc, 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 7 } }),
    em({ id: 'sparks', sub: true, maxParticles: 10, bursts: [{ time: 0, count: 3 }], lifetime: [0.4, 0.55], size: [0.07, 0.09],
      speed: [0.9, 1.4], shape: { type: 'sphere', radius: 0.02 }, velocity: [0, 1.2, 0], gravity: 7, rotation: [0, 90],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]), sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.7, 0.9], [1, 0]],
      render: bill('star', 6) }),
  );
  // Proc: the pickup burst.
  out.push(
    em({ id: 'flash_back', phase: 'proc', lifetime: 0.24, size: 2.7, rotation: 10, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]), sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [1, 0]], render: bill('flash', 7) }),
    em({ id: 'flash', phase: 'proc', lifetime: 0.22, size: 2.0, rotation: 10, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), sizeOverLifetime: [[0, 0.3], [0.3, 1.2], [1, 0]], render: bill('flash', 7) }),
    em({ id: 'burst_ring_o', phase: 'proc', lifetime: 0.4, size: 3.0, bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.45, p[1], 0.6], [0.75, p[1], 0.3]]), sizeOverLifetime: [[0, 0.25], [0.4, 0.9], [1, 1.1]],
      render: bill('ring_hard', 5) }),
    em({ id: 'burst_ring', phase: 'proc', lifetime: 0.4, size: 2.85, bursts: [{ time: 0.02, count: 1 }],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 1], [0.8, p[2], 0.5]]),
      sizeOverLifetime: [[0, 0.25], [0.4, 0.9], [1, 1.1]], render: bill('ring_hard', 6) }),
    em({ id: 'arcs', phase: 'proc', maxParticles: 14, lifetime: [0.16, 0.22], size: [0.09, 0.12], speed: [8, 10],
      bursts: [{ time: 0.01, count: 12 }], shape: { type: 'sphere', radius: 0.1 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, acc, 1]]), sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 7 } }),
    em({ id: 'burst_sparks', phase: 'proc', maxParticles: 16, lifetime: [0.5, 0.7], size: [0.1, 0.14], speed: [2.0, 3.0],
      bursts: [{ time: 0.03, count: 14 }], shape: { type: 'cone', angle: 60, radius: 0.1 }, velocity: [0, 2.0, 0], gravity: 6,
      rotation: [0, 90], colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.7, 0.85], [1, 0]], render: bill('star', 7) }),
  );
  return out;
};

const grads = (p: Palette, acc: string) => Object.fromEntries(build(p, acc).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/powerup',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: PROC_END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: grads(LIGHTNING, ACCENT.lightning!) }, neutral: { gradients: grads(NEUTRAL, ACCENT.neutral!) } },
  emitters: build(LIGHTNING, ACCENT.lightning!),
});
