// beam/pulse, toon (damage): a dashed beam of bright bolts fired in steady beats. Anticipation: a banded orb swells on
// the caster's hand while motes rush in. Release: a star pops at the hand and a thin guide line snaps across. Hold: every
// beat the hand pops and a fat capsule bolt (dark outline, saturated body, light core) shoots down the guide line with a
// few sparks shed behind it; each bolt lands on the target as a star flare with a cream core and a spray of sparks.
// Dissipation: the guide line retracts into the target (core first, outline last), the hand star shrinks out, the last
// bolts land and their flares shrink out.
// Alpha-blended flat bands with darker outer bands so it reads on a light background; no additive layers.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Bolts are stretched discs flying along the aimed +X axis. A stretched quad keeps its head at the particle, so the
// wider bands are fired one simulation step earlier (their head leads by one step) and are longer by two steps: each
// band shows around the narrower one at both ends (spec/src/bands.ts explains the head rule).
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const STEP = 1 / 60; // simulation step of the reference renders
const SPAN = 2.0; // rig from/to distance
const LINE = 2.2; // guide line tube length: the span plus the disc mask's rounded ends
const ANT = 0.32;
const REL = 0.1;
const HOLD = 1.0;
const DIS = 0.5;
const T_HOLD = ANT + REL;
const T_DIS = T_HOLD + HOLD;
const BEAT = 0.25;
const BEATS = [0, 1, 2, 3].map((k) => k * BEAT); // bolt launches, from the hold start
const V = 4.5; // bolt speed, m/s
const LEAD = V * STEP; // how far a band fired one step earlier leads
const TRAVEL = SPAN / V;
const CORE_FIRE = 2 * STEP; // the core band is fired two steps after the outline
/** Bolt landings, from the hold start; the late ones land in the dissipation. */
const LANDS = BEATS.map((b) => b + CORE_FIRE + TRAVEL - 0.02);
const HOLD_LANDS = LANDS.filter((t) => t < HOLD);
const DIS_LANDS = LANDS.filter((t) => t >= HOLD).map((t) => t - HOLD);
const HIT_LIFE = BEAT - 0.02;

const at = (times: number[], count = 1) => times.map((time) => ({ time, count }));

const fx = (o: Pick<Emitter, 'id' | 'phase' | 'anchor' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', ...o,
});

/** Guide line: a thin flat-shaded tube from the source along the aimed +X axis. */
const tube = (radius: number) => ({ procedural: 'cone' as const, radiusBottom: radius, radiusTop: radius, height: LINE, segments: 16 });
const along = { anchor: 'source' as const, aim: true, rotation3d: [90, 0, -90] as [number, number, number], shape: { type: 'point' as const }, space: 'local' as const };

/** Guide line bands: outline, body, cream core. Rooted at the source (aimed at the target) or at the target (aimed back). */
const LINE_R = [0.055, 0.036, 0.016] as const;
/** Dissipation lives per band: the core goes first, the outline last, so the line thins out while it retracts. */
const LINE_OFF_LIFE = [0.52, 0.44, 0.3] as const;
const line = (suffix: string, phase: 'release' | 'dissipation', anchor: 'source' | 'target', life: readonly number[], p: Palette,
  shrink?: [number, number][]): Emitter[] => (['line_back', 'line', 'line_core'] as const).map((id, i) => ({
  id: `${id}${suffix}`, phase, ...along, anchor, rotation3d: (anchor === 'source' ? [90, 0, -90] : [-90, 0, 90]) as [number, number, number],
  loop: false, maxParticles: 2, lifetime: life[i]!, speed: 0, size: 1, rate: 0, bursts: [{ time: i * 0.01, count: 1 }],
  colorOverLifetime: bandsAt([[0, [p[1], p[2], p[4]][i]!, 1]]), ...(shrink ? { sizeOverLifetime: shrink } : {}),
  render: { mode: 'mesh' as const, mesh: tube(LINE_R[i]!), texture: 'disc', blend: 'alpha' as const, intensity: 1, order: 0 },
}));

/** One band of the bolt: `width` wide, `lead` steps ahead of the core, two `lead` steps longer than the core. */
const CORE_LEN = 0.42;
const bolt = (id: string, width: number, lead: number, order: number, g: Gradient): Emitter => {
  const length = CORE_LEN + 2 * lead * LEAD;
  const fire = CORE_FIRE - lead * STEP;
  return fx({
    id, phase: 'hold', anchor: 'source', aim: true, maxParticles: 4,
    lifetime: (SPAN + 0.15) / V + lead * STEP, size: width, velocity: [V, 0, 0],
    bursts: at(BEATS.map((b) => b + fire)), colorOverLifetime: g,
    // Pops fat at launch, settles, thins as it pours into the target.
    sizeOverLifetime: [[0, 0.6], [0.08, 1.2], [0.2, 1], [0.85, 1], [1, 0.35]],
    render: { mode: 'stretched', stretch: (length - width) / V, texture: 'disc', blend: 'alpha', intensity: 1, order },
  });
};

/** The landing flare at the target: an outlined six-ray star with a light core; pops, then shrinks to the next beat. */
const POP = [[0, 0.45], [0.15, 1.2], [0.4, 1], [1, 0.35]] as [number, number][];
const hits = (suffix: string, phase: 'hold' | 'dissipation', times: number[], p: Palette): Emitter[] => [
  fx({
    id: `hit_back${suffix}`, phase, anchor: 'target', lifetime: HIT_LIFE, size: 0.95, rotation: [0, 60], bursts: at(times),
    colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  fx({
    id: `hit${suffix}`, phase, anchor: 'target', lifetime: HIT_LIFE, size: 0.72, rotation: [0, 60], bursts: at(times),
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }),
  fx({
    id: `hit_core${suffix}`, phase, anchor: 'target', lifetime: HIT_LIFE, size: 0.3, bursts: at(times),
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.2, p[4], 1], [0.6, p[3], 1]]), sizeOverLifetime: POP,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  fx({
    id: `hit_sparks${suffix}`, phase, anchor: 'target', lifetime: [0.24, 0.34], size: [0.06, 0.085], speed: [1.6, 3],
    maxParticles: 16, bursts: at(times, 5), shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [-1.4, 1.4, 0], gravity: 7,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
];

const build = (p: Palette): Emitter[] => [
  // Guide line under everything (order 0): three bands (outline, body, cream core), snapping on at release.
  ...line('', 'release', 'source', [0, 1, 2].map(() => REL + HOLD + 0.01), p),
  // Dissipation: the same line, now rooted at the target, shrinks (thins and retracts) from the muzzle into the target.
  ...line('_off', 'dissipation', 'target', LINE_OFF_LIFE, p, [[0, 1], [0.25, 1], [1, 0]]),
  // Anticipation: a banded orb swells on the hand (outline, body, core); motes rush in.
  fx({
    id: 'charge_back', phase: 'anticipation', anchor: 'source', lifetime: ANT + REL + 0.01, size: 0.72,
    rotation: [0, 72], colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 0.35], [0.7, 0.85], [0.8, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  fx({
    id: 'charge', phase: 'anticipation', anchor: 'source', lifetime: ANT + REL + 0.01, size: 0.5,
    colorOverLifetime: bandsAt([[0, p[2], 1]]), sizeOverLifetime: [[0, 0.3], [0.7, 0.85], [0.8, 1.15], [1, 0.9]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }),
  fx({
    id: 'charge_core', phase: 'anticipation', anchor: 'source', lifetime: ANT + REL + 0.01, size: 0.26,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]), sizeOverLifetime: [[0, 0.2], [0.7, 0.85], [0.8, 1.2], [1, 0.9]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  fx({
    id: 'motes', phase: 'anticipation', anchor: 'source', lifetime: 0.24, size: [0.06, 0.085], speed: -2.4, maxParticles: 16,
    bursts: [{ time: 0, count: 7 }, { time: 0.09, count: 6 }], shape: { type: 'sphere', radius: 0.62 }, space: 'world',
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.6], [1, 1]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Release: a star pops on the hand.
  fx({
    id: 'pop_back', phase: 'release', anchor: 'source', lifetime: 0.15, size: 1.0, rotation: 15,
    colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  fx({
    id: 'pop', phase: 'release', anchor: 'source', lifetime: 0.14, size: 0.8, rotation: 15,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.7, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.5]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Hold: the hand flares on every beat, an outlined six-ray star that shrinks to the next.
  ...(['muzzle_back', 'muzzle', 'muzzle_core'] as const).map((id, i) => fx({
    id, phase: 'hold', anchor: 'source', lifetime: BEAT + 0.01, size: [0.66, 0.5, 0.2][i]!, bursts: at(BEATS),
    rotation: 15, colorOverLifetime: bandsAt([[0, [p[1], p[3], p[4]][i]!, 1]]),
    sizeOverLifetime: [[0, 1.35], [0.15, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: i < 2 ? 'flash' : 'disc', blend: 'alpha', intensity: 1, order: i + 1 },
  })),
  // The bolts: three bands, outline first.
  bolt('bolt_back', 0.25, 2, 1, bandsAt([[0, p[1], 1]])),
  bolt('bolt', 0.16, 1, 2, bandsAt([[0, p[2], 1]])),
  bolt('bolt_core', 0.075, 0, 3, bandsAt([[0, p[4], 1]])),
  // Sparks shed behind each bolt, slower than it, falling back along the line.
  fx({
    id: 'shed', phase: 'hold', anchor: 'source', aim: true, lifetime: [0.32, 0.46], size: [0.05, 0.075], speed: [0.4, 0.9],
    maxParticles: 16, bursts: at(BEATS.map((b) => b + 0.03), 3), shape: { type: 'sphere', radius: 0.06 }, velocity: [3.1, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  ...hits('', 'hold', HOLD_LANDS, p),
  ...hits('_last', 'dissipation', DIS_LANDS, p),
  // Dissipation: the hand shrinks out, band by band.
  ...(['muzzle_back_off', 'muzzle_off', 'muzzle_core_off'] as const).map((id, i) => fx({
    id, phase: 'dissipation', anchor: 'source', lifetime: 0.3 - i * 0.04, size: [0.6, 0.44, 0.18][i]!, rotation: 15,
    colorOverLifetime: bandsAt([[0, [p[1], p[3], p[4]][i]!, 1]]),
    sizeOverLifetime: [[0, 1], [0.5, 0.6], [1, 0]],
    render: { mode: 'billboard', texture: i < 2 ? 'flash' : 'disc', blend: 'alpha', intensity: 1, order: i + 1 },
  })),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'beam/pulse',
  style: 'toon',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: T_DIS + DIS,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'release', start: ANT, end: T_HOLD },
    { name: 'hold', start: T_HOLD, end: T_DIS },
    { name: 'dissipation', start: T_DIS, end: T_DIS + DIS },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.fire!),
});
