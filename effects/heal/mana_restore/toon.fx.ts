// heal/mana_restore, toon (arcane, water; defensive): mana flows back into a unit, soft and rising, easy to tell from
// damage (nothing flies out hard, everything goes up and in). Anticipation: a soft banded ring opens flat at the
// unit's feet (dark outline band, light body). Impact: the ring pulses (a ripple steps out from it) and
// the first wave of motes leaves it, one after another round the ring, each arcing up and in to the chest. Hold: two
// more waves rise round the ring; at the chest tapered arcs circle the body and shrink in, so the motes visibly swirl
// into it; a low glow swells there. Dissipation: the chest takes it in (the peak: a big lobed bloom, no star), the ring shrinks
// and steps out over three frames, the element's residue drifts up last. Arcane: round orb motes, sparkles at the feet and above the
// head; water: elongated droplets, foam puffs where they leave the ring and small bubbles rising. Defensive tier:
// muted ramp, medium size. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, PhaseName, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  /** Neutral as a cool slate (a pure grey ramp reads colourless); takes the arcane flavour layers. */
  neutral: ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: Palette, k: number): Palette => p.map((c) => mute(c, k)) as unknown as Palette;
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const DURATION = 1.6;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.2 },
  { name: 'impact', start: 0.2, end: 0.4 },
  { name: 'hold', start: 0.4, end: 1.0 },
  { name: 'dissipation', start: 1.0, end: DURATION },
];
const phaseOf = (t: number) => PHASES.find((x) => x.start <= t + 1e-9 && t < x.end - 1e-9)!;
/** One burst at absolute time `t`: the phase that holds it and the time inside that phase. */
function at(t: number, count = 1): { phase: PhaseName; bursts: { time: number; count: number }[] } {
  const p = phaseOf(t);
  return { phase: p.name, bursts: [{ time: Math.max(0, +(t - p.start).toFixed(4)), count }] };
}

type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'soft_circle';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
/** Flat ring on the ground (ring mesh, XZ); `turn` 180 is the seam-hiding second copy. */
const groundRing = (inner: number, outer: number, turn = 0) => ({
  rotation3d: [0, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: -1 },
});
/** Tapered arc lying flat (crescent mesh, XZ) centred at `turn` degrees round the body. */
const flatArc = (radius: number, width: number, arc: number, turn: number) => ({
  rotation3d: [0, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
/** A layer fired by a carrier, `delay` s after the carrier dies. */
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, delay = 0): Emitter =>
  em({ sub: true, space: 'world', maxParticles: 4, bursts: [{ time: +delay.toFixed(4), count: 1 }], ...o });
const CARRIERS: string[] = [];
/** Hidden carrier: flies from the feet to `to` in `life` s and fires `subs` there; `times` are absolute birth times
 * inside one phase. */
function carrier(id: string, to: Vec3, life: number, times: number[], subs: string[]): Emitter {
  CARRIERS.push(id);
  const p = phaseOf(times[0]!);
  return em({
    id, phase: p.name, bursts: times.map((t) => ({ time: +(t - p.start).toFixed(4), count: 1 })), maxParticles: times.length + 1,
    lifetime: life, size: 0.01, space: 'world', velocity: carry(to, life), render: sprite('disc'),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  });
}

/** Feet ring radius (m) and the chest point the motes flow into. */
const RING = 1.05;
const CHEST: Vec3 = [0, 1.55, 0];

// ---- The feet ring: opens past full size, holds, pulses once on the first wave, steps out at the end.
const RING_LIFE = 1.45;
const OPEN: Curve = [[0, 0.35], [0.08, 1.1], [0.13, 0.97], [0.17, 1], [0.2, 1], [0.23, 1.05], [0.28, 1], [0.74, 1], [0.8, 0.86], [0.88, 0.62], [0.95, 0.4], [1, 0.3]];
const ringLayer = (id: string, size: number, r: object): Emitter => em({ id, ...at(0), lifetime: RING_LIFE, size, sizeOverLifetime: OPEN, ...r });
const emitters: Emitter[] = [
  ringLayer('ring_back', 1, groundRing(RING * 0.85, RING * 1.04)),
  ringLayer('ring_back2', 1, groundRing(RING * 0.85, RING * 1.04, 180)),
  ringLayer('ring', 1, groundRing(RING * 0.89, RING * 0.99)),
  ringLayer('ring2', 1, groundRing(RING * 0.89, RING * 0.99, 180)),
  // The pulse: a ripple steps out of the ring as the first wave leaves and fades over three frames.
  em({ id: 'ripple', ...at(0.2), lifetime: 0.3, size: 1, sizeOverLifetime: [[0, 1], [0.5, 1.25], [1, 1.4]], ...groundRing(RING * 0.9, RING * 1.0) }),
];

// ---- Motes: six spots round the ring; carriers fly from the feet to them (one after another round the ring, so the
// wave turns) and fire a mote there that arcs up and in to the chest, slightly off its axis so the stream circles.
const N = 6;
const MOTE_LIFE = 0.55;
/** Apex at the chest when the mote ends: lift and gravity from the height and the time. */
const G = (2 * CHEST[1]) / (MOTE_LIFE * MOTE_LIFE);
const VY = G * MOTE_LIFE;
const WAVES = [0.2, 0.34, 0.48];
const STAGGER = 0.04;
const FLAVOUR_AT_RING = ['fl_rune', 'fl_foam'];
const moteGrads: string[] = [];
for (let k = 0; k < N; k++) {
  const th = (2 * Math.PI * k) / N;
  const P: Vec3 = [RING * Math.cos(th), 0.02, RING * Math.sin(th)];
  const sw = th + (100 * Math.PI) / 180;
  const Q: Vec3 = [0.34 * Math.cos(sw), CHEST[1], 0.34 * Math.sin(sw)];
  const v: Vec3 = [(Q[0] - P[0]) / MOTE_LIFE, VY, (Q[2] - P[2]) / MOTE_LIFE];
  const rise = { lifetime: MOTE_LIFE, velocity: v, gravity: G, sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [0.8, 1], [1, 0.25]] as Curve };
  const subs = [`rib_back_${k}`, `rib_${k}`, `rib_tail_${k}`, `drop_back_${k}`, `drop_${k}`, ...FLAVOUR_AT_RING];
  // Group the waves by phase: an emitter's bursts sit in one phase.
  const byPhase = new Map<PhaseName, number[]>();
  for (const w of WAVES) {
    const t = w + STAGGER * k;
    const ph = phaseOf(t).name;
    byPhase.set(ph, [...(byPhase.get(ph) ?? []), t]);
  }
  [...byPhase.values()].forEach((times, j) => emitters.push(carrier(`go_${k}_${j}`, P, 0.04, times, subs)));
  emitters.push(
    // Arcane: a round mote on a darker rim.
    sub({ id: `rib_back_${k}`, ...rise, size: 0.25, render: sprite('disc') }),
    sub({ id: `rib_${k}`, ...rise, size: 0.17, render: sprite('disc') }),
    // and a smaller, dimmer one a beat behind on the same path, so the motion reads in a still frame.
    sub({ id: `rib_tail_${k}`, ...rise, size: 0.1, render: sprite('disc') }, 0.05),
    // Water: an elongated droplet along its path, outlined.
    sub({ id: `drop_back_${k}`, ...rise, size: 0.2, render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 } }),
    sub({ id: `drop_${k}`, ...rise, size: 0.12, render: { mode: 'stretched', stretch: 0.055, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  );
  moteGrads.push(`rib_back_${k}`, `rib_${k}`, `drop_back_${k}`, `drop_${k}`);
}
emitters.push(
  // Where a mote leaves the ring: arcane a small sparkle, water a foam puff.
  sub({ id: 'fl_rune', lifetime: 0.26, size: 0.2, maxParticles: 20, rotation: [0, 45], sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.5, 1], [1, 0]], render: sprite('star') }),
  sub({ id: 'fl_foam', lifetime: 0.3, size: 0.26, maxParticles: 20, rotation: [0, 360], velocity: [0, 0.4, 0], sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.5]], render: sprite('puff') }),
);

// ---- The chest: a carrier lifts the chest layers to the chest point.
const LIFT = 0.035;
const chest: Emitter[] = [
  // The only soft layer: a low glow that swells while the motes flow in.
  sub({ id: 'glow', lifetime: 0.9, size: 1.3, sizeOverLifetime: [[0, 0.5], [0.6, 1], [1, 0.8]], render: { ...sprite('soft_circle'), blend: 'additive' } }, 0.4 - LIFT),
];
// Swirl: tapered arcs circle the body flat at the chest, each a step further round and smaller (drawn in).
const SWIRL_T = [0.5, 0.58, 0.66, 0.74, 0.82, 0.9];
SWIRL_T.forEach((t, i) => {
  const turn = -70 * i;
  const swirl: Partial<Emitter> = { lifetime: 0.2, size: 1 - 0.04 * i, sizeOverLifetime: [[0, 1.1], [0.25, 1], [1, 0.6]] };
  chest.push(
    sub({ id: `swirl_back_${i}`, ...(swirl as { lifetime: number; size: number }), ...flatArc(0.5, 0.15, 150, turn) }, t - LIFT),
    sub({ id: `swirl_${i}`, ...(swirl as { lifetime: number; size: number }), ...flatArc(0.48, 0.08, 140, turn) }, t - LIFT),
  );
});
chest.push(
  // Taken in: a soft lobed pop at the chest, outlined, no star.
  // The peak of the effect: a big lobed bloom at the chest (dark lobed rim, saturated body, near-white heart), larger
  // and brighter than anything before it, then it shrinks away.
  sub({ id: 'take_back', lifetime: 0.3, size: 1.75, rotation: 20, sizeOverLifetime: [[0, 0.3], [0.25, 1.12], [0.45, 1], [0.75, 0.8], [1, 0.3]], render: sprite('puff') }, 1.05 - LIFT),
  sub({ id: 'take', lifetime: 0.28, size: 1.42, rotation: 20, sizeOverLifetime: [[0, 0.3], [0.25, 1.12], [0.45, 1], [0.75, 0.75], [1, 0.25]], render: sprite('puff') }, 1.05 - LIFT),
  sub({ id: 'take_core', lifetime: 0.24, size: 0.8, rotation: 50, sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [0.45, 1], [1, 0.2]], render: sprite('puff') }, 1.06 - LIFT),
  // Residue drifting up last: arcane sparkles, water bubbles.
  sub({
    id: 'fl_sparkle', lifetime: [0.45, 0.6], size: [0.12, 0.17], maxParticles: 8, bursts: [{ time: 1.1 - LIFT, count: 8 }], shape: { type: 'sphere', radius: 0.6 },
    velocity: [0, 0.7, 0], rotation: [0, 45], sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.45, 1], [1, 0]], render: sprite('star'),
  }),
  sub({
    id: 'fl_bubbles', lifetime: [0.45, 0.6], size: [0.12, 0.18], maxParticles: 8, bursts: [{ time: 1.1 - LIFT, count: 8 }], shape: { type: 'sphere', radius: 0.6 },
    velocity: [0, 0.7, 0], sizeOverLifetime: [[0, 0.2], [0.2, 1.1], [0.7, 1], [1, 0.4]], render: sprite('ring_hard'),
  }),
);
emitters.push(carrier('lift', CHEST, LIFT, [0], chest.map((e) => e.id)), ...chest);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    ring_back: bandsAt([[0, p[0], 0.95], [0.8, p[1], 0.95], [0.9, p[1], 0.85]]),
    ring: bandsAt([[0, p[3], 1], [0.28, p[2], 1], [0.8, p[2], 0.95], [0.9, p[1], 0.9]]),
    ripple: bandsAt([[0, p[2], 0.7], [0.35, p[1], 0.55], [0.7, p[1], 0.3]]),
    fl_rune: only(el, ['arcane', 'neutral'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]])),
    fl_foam: only(el, ['water'], bandsAt([[0, p[4], 1], [0.45, p[3], 0.9], [0.75, p[3], 0.5]])),
    glow: [{ t: 0, color: p[2], a: 0 }, { t: 0.3, color: p[2], a: 0.06 }, { t: 0.7, color: p[3], a: 0.11 }, { t: 1, color: p[2], a: 0 }],
    take_back: bandsAt([[0, p[0], 0.95], [0.6, p[1], 0.9], [0.85, p[1], 0.6]]),
    take: bandsAt([[0, p[2], 1], [0.6, p[2], 1], [0.85, p[1], 0.8]]),
    take_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 0.9]]),
    fl_sparkle: only(el, ['arcane', 'neutral'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]])),
    fl_bubbles: only(el, ['water'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]])),
  };
  g.ring_back2 = g.ring_back!;
  g.ring2 = g.ring!;
  for (const id of CARRIERS) g[id] = bandsAt([[0, '#ffffff', 0]]);
  for (let k = 0; k < N; k++) {
    g[`rib_back_${k}`] = only(el, ['arcane', 'neutral'], bandsAt([[0, p[1], 0.9], [0.8, p[1], 0.6]]));
    g[`rib_${k}`] = only(el, ['arcane', 'neutral'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 1]]));
    g[`rib_tail_${k}`] = only(el, ['arcane', 'neutral'], bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 1]]));
    g[`drop_back_${k}`] = only(el, ['water'], bandsAt([[0, p[1], 0.9], [0.8, p[1], 0.6]]));
    g[`drop_${k}`] = only(el, ['water'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 1]]));
  }
  SWIRL_T.forEach((_, i) => {
    g[`swirl_back_${i}`] = bandsAt([[0, p[1], 0.85], [0.5, p[1], 0.6], [0.8, p[1], 0.3]]);
    g[`swirl_${i}`] = bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 0.9], [0.8, p[2], 0.45]]);
  });
  return g;
};

/** Defensive tier: the element ramp muted 15 % toward grey (mid bands stay saturated on the light background). */
const tier = (p: Palette): Palette => muted(p, 0.15);
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(k === 'neutral' ? p : tier(p), k)]));
const BASE = ELEMENTS.arcane!;

export default defineEffect({
  id: 'heal/mana_restore',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
