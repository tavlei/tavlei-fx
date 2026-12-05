// world_ui/ping, toon (holy, neutral; idle): a one-shot "look here" on the ground. Anticipation: a ring closes in on
// the point and a thin pin of light shoots up from it. Impact: a four-point star pops at the point with an overshoot
// (outline, body, near-white core), a flat dot pops on the ground and a short light pin stands over it. Then two
// flat rings run out one after another (outline under each), a few clean sparks flick out flat, and the pin and a
// small ground dot are the last to fade. Idle tier: small and muted, but the pop is the eye-catcher of the effect.
// Rendered from the elevated rig view (rings lie flat). Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: a faint cool slate take on the neutral ramp (#26262b .. #fafafc), so it is not colourless. */
const NEUTRAL: Palette = ['#222a36', '#5f6b7d', '#a6b0c0', '#c4ccd8', '#f2f6fb'];

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Value bands per element: thick dark outline, shade, mid body (the dominant mass), near-white only as a small core. */
const bandsOf = (p: Palette) =>
  p === NEUTRAL
    ? { ink: p[0], shade: p[1], body: p[2], hi: p[2], core: p[4] }
    : { ink: p[1], shade: mute(p[2], 0.15), body: mute(p[3], 0.05), hi: p[3], core: p[4] };

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return { anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', ...o };
}
const FLAT = (texture: 'ring_hard' | 'disc') => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
const BILL = (texture: 'star' | 'disc') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

/** The light pin: a tapered streak standing on the point (round foot at the ground, point up); it moves down slowly, so
 * the stretched quad stands up behind it, and sinks a little into the point as it fades. */
const PIN = { velocity: [0, -0.32, 0] as [number, number, number], space: 'world' as const };
const PIN_R = { mode: 'stretched' as const, stretch: 2.4, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 };
/** A thin flat ring (mesh annulus) that runs out from the point. */
const FLATM = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ring = (inner: number, outer: number) => ({
  textureSheet: FLATM,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});

const T_HIT = 0.14;
/** Star pop: overshoot, settle, shrink. */
const POP: Curve = [[0, 0.25], [0.18, 1.3], [0.38, 0.95], [0.7, 0.85], [1, 0]];
/** Ring run-out: fast out, slow settle. */
const RUN: Curve = [[0, 0.15], [0.3, 0.8], [1, 1.1]];
/** The star sits a little over the ground (thrown up, gravity stops it at ~0.55 m). */
const LIFT = { velocity: [0, 3, 0] as [number, number, number], gravity: 8, space: 'world' as const };

function build(p: Palette): Emitter[] {
  const b = bandsOf(p);
  return [
    // Anticipation: a ring closes in on the point.
    em({
      id: 'gather', phase: 'anticipation', lifetime: T_HIT, size: 2.0,
      colorOverLifetime: bandsAt([[0, b.shade, 0.85], [0.45, b.body, 1]]),
      sizeOverLifetime: [[0, 1], [1, 0.2]], render: FLAT('ring_hard'),
    }),
    // Ground flash dot and the small dot that stays (outline under it).
    em({
      id: 'dot_ink', phase: 'impact', lifetime: 0.9, size: 0.56,
      colorOverLifetime: bandsAt([[0, b.ink, 0.9], [0.6, b.ink, 0.6], [0.85, b.ink, 0.3]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.2], [0.2, 1], [1, 0.6]], render: FLAT('disc'),
    }),
    em({
      id: 'dot', phase: 'impact', lifetime: 0.9, size: 0.44,
      colorOverLifetime: bandsAt([[0, b.hi, 1], [0.4, b.body, 1], [0.7, b.body, 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.2], [0.2, 1], [1, 0.6]], render: FLAT('disc'),
    }),
    // Two thin flat rings run out one after another, outline under each; they fade out, they do not darken.
    em({
      id: 'rings_ink', phase: 'impact', lifetime: 0.6, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }],
      colorOverLifetime: bandsAt([[0, b.ink, 0.95], [0.45, b.ink, 0.6], [0.75, b.ink, 0.25]]),
      sizeOverLifetime: RUN, ...ring(1.12, 1.34),
    }),
    em({
      id: 'rings', phase: 'impact', lifetime: 0.6, size: 1, maxParticles: 4, bursts: [{ time: 0, count: 1 }, { time: 0.2, count: 1 }],
      colorOverLifetime: bandsAt([[0, b.hi, 1], [0.45, b.body, 0.8], [0.75, b.body, 0.4]]),
      sizeOverLifetime: RUN, ...ring(1.15, 1.31),
    }),
    // The light pin over the point: stands up in the anticipation, holds, thins away last (outline under it).
    em({
      id: 'pin_ink', phase: 'anticipation', lifetime: 0.85, size: 0.4, ...PIN,
      colorOverLifetime: bandsAt([[0, b.ink, 0.95], [0.6, b.ink, 0.7], [0.82, b.ink, 0.35]]),
      sizeOverLifetime: [[0, 0.2], [0.1, 1.2], [0.22, 1], [1, 0.4]], render: PIN_R,
    }),
    em({
      id: 'pin', phase: 'anticipation', lifetime: 0.85, size: 0.28, ...PIN,
      colorOverLifetime: bandsAt([[0, b.hi, 1], [0.6, b.body, 0.85], [0.82, b.body, 0.45]]),
      sizeOverLifetime: [[0, 0.2], [0.1, 1.2], [0.22, 1], [1, 0.4]], render: PIN_R,
    }),
    // Clean sparks flick out flat from the point.
    em({
      id: 'sparks', phase: 'impact', lifetime: [0.3, 0.38], size: [0.1, 0.12], speed: [3, 3.6], maxParticles: 8,
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'circle', radius: 0.1 }, space: 'world',
      colorOverLifetime: bandsAt([[0, b.hi, 1], [0.5, b.body, 1], [0.8, b.shade, 0.8]]),
      sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    // The star pop: outline, body, core.
    em({
      id: 'star_ink', phase: 'impact', lifetime: 0.55, size: 1.3, ...LIFT,
      colorOverLifetime: bandsAt([[0, b.ink, 1], [0.7, b.ink, 0.7]]), sizeOverLifetime: POP, render: BILL('star'),
    }),
    em({
      id: 'star', phase: 'impact', lifetime: 0.55, size: 1.08, ...LIFT,
      colorOverLifetime: bandsAt([[0, b.hi, 1], [0.3, b.body, 1]]), sizeOverLifetime: POP, render: BILL('star'),
    }),
    em({
      id: 'star_core', phase: 'impact', lifetime: 0.45, size: 0.36, ...LIFT,
      colorOverLifetime: bandsAt([[0, b.core, 1]]), sizeOverLifetime: POP, render: BILL('star'),
    }),
  ];
}

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'world_ui/ping',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_HIT },
    { name: 'impact', start: T_HIT, end: T_HIT + 0.12 },
    { name: 'dissipation', start: T_HIT + 0.12, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: grads(HOLY) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(HOLY),
  rigView: 'elevated',
});
