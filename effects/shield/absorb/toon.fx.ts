// shield/absorb, toon (arcane, water; defensive): a unit's barrier drinks incoming hits. It plays from the attacker
// (the left edge of view) to the shielded unit, centred at chest height. Anticipation: the bubble pops in with an overshoot (faint
// flat fill, dark outline ring, light rim, a gloss crescent) while the first shot flies in. Impact: three banded
// streaks hit the attacker-facing side one after another; each lands as a lobed pop with an element
// splash (arcane sparkles; water foam and a spray of droplets), and the rim flinches. Hold: the energy of every hit
// runs around the shell as a chain of tapered arcs that spiral inward and fade, so the barrier visibly swallows it;
// when the last swirl is in, the rim flashes once and the bubble swells. Dissipation: the bubble steps out in alpha
// bands and shrinks a little, residue lasts longest (arcane sparkles rising off the shell; water drips running down
// and falling). Defensive tier: muted ramp, medium size. Numbers are art, tuned by eye on the factory renders; none is
// a target.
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

const DURATION = 1.4;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.26 },
  { name: 'impact', start: 0.26, end: 0.46 },
  { name: 'hold', start: 0.46, end: 0.9 },
  { name: 'dissipation', start: 0.9, end: DURATION },
];
/** One burst at absolute time `t`: the phase that holds it and the time inside that phase. */
function at(t: number, count = 1): { phase: PhaseName; bursts: { time: number; count: number }[] } {
  const p = PHASES.find((x) => x.start <= t + 1e-9 && t < x.end - 1e-9)!;
  return { phase: p.name, bursts: [{ time: Math.max(0, +(t - p.start).toFixed(4)), count }] };
}

/** Bubble radius (m) around the shielded unit. */
const R = 0.95;
/** Billboard size whose `disc` / `ring_hard` mask (radius 0.9 of the half size) has radius `r`. */
const D = (r: number) => (2 * r) / 0.9;
/** Everything hangs off one anchor, the shielded unit's feet (the rig centres such a one-shot on the ground); hidden
 * carriers lift the layers to where they play: the bubble's centre at chest height, the shot starts out at the left
 * edge (the attacker's side), the hit points on the shell. */
const C: Vec3 = [0, 1, 0];
/** The hits: angle on the shell (degrees, 0 = right, 90 = top), where the shot starts and when it leaves. */
const HITS: { a: number; from: Vec3; launch: number }[] = [
  { a: 148, from: [-1.45, 1.85, 0], launch: 0.11 },
  { a: 186, from: [-1.45, 1.1, 0], launch: 0.25 },
  { a: 216, from: [-1.45, 0.25, 0], launch: 0.37 },
];
const FLY = 0.15;
const hitTime = (h: (typeof HITS)[number]) => h.launch + FLY;
const hitPoint = (a: number): Vec3 => [C[0] + R * Math.cos((a * Math.PI) / 180), C[1] + R * Math.sin((a * Math.PI) / 180), 0];

/** Thin flat ring in the camera plane (ring mesh in XZ stood up). */
const ringMesh = (inner: number, outer: number, turn = 0) => ({
  rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** Tapered arc (crescent mesh) in the camera plane, centred at `turn` degrees (0 = right, 90 = top). */
const arcMesh = (radius: number, width: number, arc: number, turn: number) => ({
  rotation3d: [90, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 32 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
/** A layer fired by a carrier; `delay` (s) after the carrier dies. */
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, delay = 0): Emitter =>
  em({ sub: true, space: 'world', maxParticles: 3, bursts: [{ time: +delay.toFixed(4), count: 1 }], ...o });
const CARRIERS: string[] = [];
/** Hidden carrier: born at absolute time 0, flies from the feet to `to` and dies at `life`, firing `subs` there. */
function carrier(id: string, to: Vec3, life: number, subs: string[]): Emitter {
  CARRIERS.push(id);
  return em({
    id, ...at(0), lifetime: life, size: 0.01, space: 'world', velocity: carry(to, life), render: sprite('disc'),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  });
}

// ---- The bubble: one particle per band, from the pop-in to the step-out, fired at chest height.
const LIFT = 0.02;
const SHELL_LIFE = 1.3;
/** Pops in past full size, settles, flinches at each hit, swells once when the last swirl is in, shrinks as it goes. */
const hitT = HITS.map((h) => (hitTime(h) - LIFT) / SHELL_LIFE);
const SHELL: Curve = [
  [0, 0.3], [0.06, 1.12], [0.1, 0.96], [0.13, 1],
  [hitT[0]!, 1], [hitT[0]! + 0.02, 0.97], [hitT[0]! + 0.06, 1],
  [hitT[1]!, 1], [hitT[1]! + 0.02, 0.97], [hitT[1]! + 0.06, 1],
  [hitT[2]!, 1], [hitT[2]! + 0.02, 0.97], [hitT[2]! + 0.06, 1],
  [0.6, 1], [0.64, 1.06], [0.7, 1.01], [0.82, 1], [1, 0.9],
];
const shell = (id: string, size: number, r: object): Emitter => sub({ id, lifetime: SHELL_LIFE, size, sizeOverLifetime: SHELL, ...r });
const chest: Emitter[] = [
  shell('fill', D(R * 0.97), { render: sprite('disc') }),
  // Back to front: dark outline ring, light rim (two copies each, turned 180, to hide the ring mesh's seam), gloss.
  shell('outline', 1, ringMesh(R * 0.94, R * 1.07)),
  shell('outline2', 1, ringMesh(R * 0.94, R * 1.07, 180)),
  shell('rim', 1, ringMesh(R * 0.965, R * 1.01)),
  shell('rim2', 1, ringMesh(R * 0.965, R * 1.01, 180)),
  shell('gloss', 1, arcMesh(R * 0.83, R * 0.12, 62, 128)),
];

// ---- The swirl: each hit's energy runs around the shell (the first and last over the top, the middle one under the
// bottom) as a chain of tapered arcs that spiral inward and fade. One band per arc (no dark backing; its later bands
// step down to the dark end of the ramp so it still reads on light), smaller `size` further in.
const SWIRL = 3;
const STEP_DEG = 70;
const SWIRL_LIFE = 0.3;
const SPIRAL: Curve = [[0, 1.03], [0.2, 1], [1, 0.8]];
HITS.forEach((h, i) => {
  const dir = i === 1 ? -1 : 1;
  for (let k = 0; k < SWIRL; k++) {
    const turn = h.a - dir * (30 + STEP_DEG * k);
    const delay = hitTime(h) + 0.03 + 0.05 * k - LIFT;
    /** Each arc of the chain sits further in: the chain is a spiral arm into the shell. */
    const size = 1 - 0.18 * k;
    chest.push(
      sub({ id: `swirl_${i}_${k}`, lifetime: SWIRL_LIFE, size, sizeOverLifetime: SPIRAL, ...arcMesh(R * 0.95, R * 0.13, 100, turn) }, delay),
    );
  }
});

// ---- Residue, after the swell: arcane sparkles rise off the shell; water drips run down it and fall.
chest.push(
  sub({
    id: 'fl_motes', lifetime: [0.45, 0.6], size: [0.11, 0.16], maxParticles: 8, bursts: [{ time: 0.86 - LIFT, count: 7 }], shape: { type: 'circle', radius: R * 0.95 },
    velocity: [0, 0.6, 0], rotation: [0, 360], sizeOverLifetime: [[0, 0.2], [0.2, 1.15], [0.45, 1], [1, 0]], render: sprite('star'),
  }),
  sub({
    id: 'fl_drips', lifetime: [0.45, 0.55], size: [0.08, 0.11], maxParticles: 8, bursts: [{ time: 0.84 - LIFT, count: 7 }], shape: { type: 'circle', radius: R * 0.92 },
    velocity: [0, -0.3, 0], gravity: 4, sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
);

const emitters: Emitter[] = [carrier('lift', C, LIFT, chest.map((e) => e.id)), ...chest];

// ---- The hits: a banded streak flies in from the left edge to the shell; where it lands a lobed pop and the element
// splash go off (arcane: sparkles fly off; water: a foam puff and a spray of droplets that fall).
const POP = ['pop_back', 'pop', 'fl_sparkle', 'fl_foam', 'fl_spray'];
HITS.forEach((h, i) => {
  const H = hitPoint(h.a);
  const off: Vec3 = [H[0] - h.from[0], H[1] - h.from[1], 0];
  const fly = { lifetime: FLY, velocity: carry(off, FLY), sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1]] as Curve };
  emitters.push(
    carrier(`aim_${i}`, h.from, h.launch, [`shot_back_${i}`, `shot_${i}`]),
    sub({ id: `shot_back_${i}`, ...fly, size: 0.42, render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 } }),
    sub({ id: `shot_${i}`, ...fly, size: 0.24, render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 } }),
    carrier(`hit_${i}`, H, hitTime(h), POP),
  );
});
emitters.push(
  // The pop where a shot lands: a lobed puff on a darker lobed backing, two frames.
  sub({ id: 'pop_back', lifetime: 0.14, size: 0.95, rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.6]], render: sprite('puff', 1) }),
  sub({ id: 'pop', lifetime: 0.12, size: 0.68, rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.5]], render: sprite('puff', 1) }),
  sub({
    id: 'fl_sparkle', lifetime: [0.3, 0.42], size: [0.12, 0.17], speed: [0.8, 1.5], maxParticles: 15, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.05 }, rotation: [0, 360], sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.5, 1], [1, 0]], render: sprite('star', 1),
  }),
  sub({ id: 'fl_foam', lifetime: 0.34, size: 0.4, rotation: [0, 360], velocity: [0, 0.3, 0], sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [1, 0.7]], render: sprite('puff', 1) }),
  sub({
    id: 'fl_spray', lifetime: [0.35, 0.45], size: [0.07, 0.1], speed: [1.4, 2.4], maxParticles: 24, bursts: [{ time: 0, count: 8 }], gravity: 7,
    shape: { type: 'sphere', radius: 0.05 }, velocity: [-0.9, 0.9, 0], sizeOverLifetime: [[0, 1.1], [0.6, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
);

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    fill: bandsAt([[0, p[1], 0.045], [0.8, p[1], 0.03], [0.92, p[1], 0.015]]),
    outline: bandsAt([[0, p[0], 0.95], [0.82, p[0], 0.7], [0.92, p[0], 0.35]]),
    rim: bandsAt([[0, p[3], 1], [0.62, p[4], 1], [0.72, p[3], 1], [0.86, p[2], 0.5]]),
    gloss: bandsAt([[0, p[4], 0.85], [0.72, p[4], 0.7], [0.82, p[3], 0.5], [0.92, p[3], 0.2]]),
    pop_back: bandsAt([[0, p[1], 0.95], [0.5, p[1], 0.7]]),
    pop: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    fl_sparkle: only(el, ['arcane', 'neutral'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]])),
    fl_foam: only(el, ['water'], bandsAt([[0, p[4], 1], [0.4, p[3], 0.9], [0.75, p[3], 0.5]])),
    fl_spray: only(el, ['water'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.9]])),
    fl_motes: only(el, ['arcane', 'neutral'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]])),
    fl_drips: only(el, ['water'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.85]])),
  };
  g.outline2 = g.outline!;
  g.rim2 = g.rim!;
  for (const id of CARRIERS) g[id] = bandsAt([[0, '#ffffff', 0]]);
  HITS.forEach((_, i) => {
    g[`shot_back_${i}`] = bandsAt([[0, p[1], 0.95]]);
    g[`shot_${i}`] = bandsAt([[0, p[4], 1], [0.4, p[3], 1]]);
    for (let k = 0; k < SWIRL; k++) {
      g[`swirl_${i}_${k}`] = bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.75, p[1], 0.6]]);
    }
  });
  return g;
};

/** Defensive tier: the element ramp muted 35 % toward grey. */
const tier = (p: Palette): Palette => muted(p, 0.35);
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(k === 'neutral' ? p : tier(p), k)]));
const BASE = ELEMENTS.arcane!;

export default defineEffect({
  id: 'shield/absorb',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
