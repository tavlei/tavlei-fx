// weapon_trail/crackle, toon: small lightning arcs jumping along a swinging blade's edge. Anticipation: a banded
// spark star pops on the tip with two tiny zaps. Travel: the tip rides the rig's arc wrapped in a flickering banded
// star (the brightest shape) and leaves a thin tapered charge swoosh (three nested ribbons, FXIR trail); short bolts
// (dark outline, body, pale core: three same-size quads per bolt, `textures/toon/bolt_*`) snap on behind the tip at
// fixed beats, each a few frames long, so arcs jump along the path one after another; tiny crackle stars spit off the
// edge and fall. Impact: where the tip stops a six-ray flash pops with four zaps around it and a spark spray.
// Dissipation: the swoosh peels away tail first, the last stars fizz and fall, and a final small zap flickers out.
// Lightning ramp, muted a little for the basic tier. Numbers are art, tuned by eye on the factory renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Basic tier = a little less saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml lightning ramp, dark to light. */
const L = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'].map((c) => mute(c, 0.12)) as unknown as Palette;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.1 },
  { name: 'travel' as const, start: 0.1, end: 0.5 },
  { name: 'impact' as const, start: 0.5, end: 0.54 },
  { name: 'dissipation' as const, start: 0.54, end: 0.85 },
];
const DURATION = 0.85;
const SWING_HEIGHT = 0.9;
const SWING = PHASES[1].end - PHASES[1].start;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'flash' | 'streak';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** A swoosh band: one particle rides the tip and draws a ribbon of `len` s behind it (pointed head, thin tail). */
const band = (id: string, size: number, len: number, order: number, look: Gradient): Emitter => {
  const life = SWING + len;
  return em({
    id, phase: 'travel', lifetime: life, size, colorOverLifetime: look,
    trail: { lifetime: len / life, width: [[0, 0.15], [0.2, 1], [0.55, 0.6], [1, 0.05]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', order),
  });
};

/** One bolt = three same-size stretched quads (dark outline, body, pale core) with the same path, so they line up.
 * Length = size + speed * stretch; the head (thick end) sits on the particle, the thin end reaches back. */
const BOLT_V = 2.5;
type BoltLayer = 'out' | 'body' | 'core';
const boltLook: Record<BoltLayer, Gradient> = {
  out: bandsAt([[0, L[0], 1]]),
  body: bandsAt([[0, L[1], 1]]),
  core: bandsAt([[0, L[4], 1], [0.55, L[3], 1]]),
};
const bolt = (
  id: string, o: { phase: Emitter['phase']; dir: number; len: number; width: number; tex: 'a' | 'b'; times: number[]; life: number; aim?: boolean; up?: number },
): Emitter[] =>
  (['out', 'body', 'core'] as const).map((layer) => {
    const r = (o.dir * Math.PI) / 180;
    const v: Vec3 = [+(Math.cos(r) * BOLT_V).toFixed(3), +(Math.sin(r) * BOLT_V).toFixed(3), 0];
    return em({
      id: `${id}_${layer}`, phase: o.phase, lifetime: o.life, size: o.width, velocity: v, space: 'world', aim: o.aim ?? true,
      maxParticles: 3, bursts: o.times.map((time) => ({ time, count: 1 })), colorOverLifetime: boltLook[layer],
      // Snap on oversized, settle, then cut down in one step: a flicker, not a fade.
      sizeOverLifetime: [[0, 1.25], [0.3, 1], [0.7, 1], [0.71, 0.7], [1, 0.7]],
      render: { mode: 'stretched' as const, stretch: +((o.len - o.width) / BOLT_V).toFixed(3), texture: { file: `textures/toon/bolt_${o.tex}_${layer}.png` }, blend: 'alpha' as const, intensity: 1, order: 2 },
    });
  });

/** Travel arcs: kinds with a fixed direction (degrees in the aimed frame, 0 = along the swing; the bolt reaches back
 * from its head, so it lies on the path just behind the tip), at staggered beats so one or two are always lit. */
const ARCS: { dir: number; len: number; width: number; tex: 'a' | 'b'; t0: number }[] = [
  { dir: 6, len: 0.85, width: 0.5, tex: 'a', t0: 0.02 },
  { dir: -22, len: 0.7, width: 0.46, tex: 'b', t0: 0.045 },
  { dir: 26, len: 0.75, width: 0.46, tex: 'b', t0: 0.07 },
  { dir: -6, len: 0.9, width: 0.53, tex: 'a', t0: 0.095 },
  { dir: 38, len: 0.6, width: 0.41, tex: 'a', t0: 0.12 },
  { dir: -36, len: 0.64, width: 0.41, tex: 'b', t0: 0.145 },
];
const ARC_STEP = 0.15;
const arcs = ARCS.flatMap((k, i) =>
  bolt(`arc${i}`, { phase: 'travel', dir: k.dir, len: k.len, width: k.width, tex: k.tex, life: 0.075, times: [0, 1, 2].map((j) => +(k.t0 + j * ARC_STEP).toFixed(3)).filter((t) => t < SWING - 0.01) }),
);

/** Impact zaps: four bolts thrown out around the stop point (world degrees, not aimed). */
const ZAPS = [{ dir: 30, tex: 'a' as const, dt: 0 }, { dir: 150, tex: 'b' as const, dt: 0.01 }, { dir: -40, tex: 'b' as const, dt: 0.02 }, { dir: -135, tex: 'a' as const, dt: 0.035 }];
const zaps = ZAPS.flatMap((z, i) => bolt(`zap${i}`, { phase: 'impact', dir: z.dir, len: 1.05, width: 0.5, tex: z.tex, life: 0.09, times: [z.dt], aim: false }));
/** A last small zap flickering out on the stop point. */
const lastZap = bolt('last', { phase: 'dissipation', dir: 70, len: 0.6, width: 0.32, tex: 'a', life: 0.07, times: [0.1], aim: false });

/** Tip star: three bands re-born every frame so it rides the anchor; the hot core flickers in size and turn. */
const tip = (id: string, size: number | [number, number], order: number, look: Gradient, rotation: number | [number, number] = 45): Emitter =>
  em({ id, phase: 'travel', loop: true, lifetime: 0.04, size, rate: 30, maxParticles: 2, rotation, colorOverLifetime: look, render: sprite('star', order) });

const emitters: Emitter[] = [
  // Anticipation: the charge catches on the tip with a scale pop, and two tiny zaps.
  em({ id: 'catch_back', phase: 'anticipation', lifetime: 0.1, size: 0.95, rotation: 15, sizeOverLifetime: [[0, 0.2], [0.4, 1.3], [0.7, 1], [1, 1]], colorOverLifetime: bandsAt([[0, L[0], 1]]), render: sprite('flash', 3) }),
  em({ id: 'catch', phase: 'anticipation', lifetime: 0.1, size: 0.72, rotation: 15, sizeOverLifetime: [[0, 0.2], [0.4, 1.3], [0.7, 1], [1, 1]], colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[3], 1]]), render: sprite('flash', 4) }),
  ...bolt('pre0', { phase: 'anticipation', dir: 60, len: 0.6, width: 0.3, tex: 'b', life: 0.06, times: [0.03], aim: false }),
  ...bolt('pre1', { phase: 'anticipation', dir: -150, len: 0.55, width: 0.28, tex: 'a', life: 0.06, times: [0.05], aim: false }),
  // Travel: a thin charge swoosh under everything, hidden for its first frames (a few records fold into a bow tie).
  band('swoosh_back', 0.38, 0.26, 0, bandsAt([[0, L[0], 0], [0.13, L[0], 1]])),
  band('swoosh', 0.27, 0.26, 1, bandsAt([[0, L[1], 0], [0.13, L[1], 1]])),
  band('swoosh_hot', 0.11, 0.16, 1, bandsAt([[0, L[3], 0], [0.18, L[3], 1]])),
  ...arcs,
  // Crackle stars: small sparks spat off the edge, falling a little; hot, then the mid and dark bands as they shrink.
  em({
    id: 'crackle', phase: 'travel', loop: true, lifetime: [0.18, 0.28], size: [0.12, 0.16], speed: [1.2, 2.2], rate: 34, maxParticles: 14, bursts: [],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.4, 0], gravity: 6, rotation: [0, 90],
    sizeOverLifetime: [[0, 1.3], [0.2, 1], [0.6, 1], [0.61, 0.6], [1, 0.6]],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.35, L[2], 1], [0.7, L[1], 1]]), render: sprite('star', 3),
  }),
  tip('tip_back', 0.72, 3, bandsAt([[0, L[0], 1]])),
  tip('tip', 0.56, 4, bandsAt([[0, L[2], 1]])),
  tip('tip_hot', [0.3, 0.4], 5, bandsAt([[0, L[4], 1]]), [0, 90]),
  // Impact: a six-ray flash pops where the tip stops, then shrinks in steps.
  em({ id: 'burst_back', phase: 'impact', lifetime: 0.18, size: 1.45, rotation: 10, sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [0.55, 1], [0.56, 0.6], [1, 0.4]], colorOverLifetime: bandsAt([[0, L[0], 1], [0.56, L[1], 1]]), render: sprite('flash', 3) }),
  em({ id: 'burst', phase: 'impact', lifetime: 0.17, size: 1.1, rotation: 10, sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [0.55, 1], [0.56, 0.6], [1, 0.4]], colorOverLifetime: bandsAt([[0, L[4], 1], [0.45, L[3], 1]]), render: sprite('flash', 4) }),
  ...zaps,
  em({
    id: 'spray', phase: 'impact', lifetime: [0.2, 0.28], size: [0.15, 0.2], speed: [2, 3.4], maxParticles: 10, bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 1, 0], gravity: 9, rotation: [0, 90],
    sizeOverLifetime: [[0, 1.3], [0.2, 1], [0.6, 1], [0.61, 0.6], [1, 0.6]],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.35, L[2], 1], [0.7, L[1], 1]]), render: sprite('star', 3),
  }),
  // Dissipation: a few last stars fizz on the stop point, then a final small zap.
  em({
    id: 'fizz', phase: 'dissipation', lifetime: [0.08, 0.12], size: [0.07, 0.1], speed: [0.3, 0.8], maxParticles: 4,
    bursts: [0, 0.04, 0.08, 0.13].map((time) => ({ time, count: 1 })), shape: { type: 'sphere', radius: 0.1 }, space: 'world', rotation: [0, 90],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.4]], colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[2], 1]]), render: sprite('star', 3),
  }),
  ...lastZap,
];

export default defineEffect({
  id: 'weapon_trail/crackle',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
});
