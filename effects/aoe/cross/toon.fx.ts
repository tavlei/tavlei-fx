// aoe/cross, toon (fire / lightning; damage): a blast runs out from a point along four lines, seen from above (rigView
// elevated). Anticipation: a charge ball squashes in at the centre while four darts race out along the arms, and at
// each arm's end a flat dark-backed crescent lands facing out (the true reach). Impact: a star flash and a lobed blast
// ball pop at the centre, then a chain of round blasts goes off down every arm, one after another and smaller as they
// go (each a dark outline lobe under a banded body with a pale highlight; the outlines merge, so an arm reads as one
// lumpy blast line, not a drawn sign); bolts streak out along the arms and sparks scatter. Hold: the blasts rise and
// step down in value. Dissipation: they shrink out, tips first; tapered scorch marks under each arm fade last in
// steps. The arms run on the diagonals of the rig view, so the cross lies on the ground as an X to the camera.
// Fire: the blasts are round outlined fireballs. Lightning: the fireball layers are hidden and each blast point is a
// flickering six-ray crackle (dark-backed) round a plasma orb, while bolts keep re-striking along the arms through the
// impact, leaving dark indigo smoke clumps along the arms that shrink out with a few lingering crackles. Numbers are
// art, tuned by eye on the factory renders; none is a target.
//
// Positions: blast points and scorch marks are reached by unseen carriers (spec/src/bands.ts `carry`) that fire
// shared sub emitters on their death.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, PhaseName } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
type Tex = 'disc' | 'star' | 'puff' | 'flash' | 'streak' | 'crescent';
const R = (texture: Tex, order?: number): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });
const FLAT = (texture: Tex, order?: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });

const REACH = 1.5; // arm length (m): the damage edge
const DUR = 1.9;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.26 },
  { name: 'impact', start: 0.26, end: 0.56 },
  { name: 'hold', start: 0.56, end: 1.15 },
  { name: 'dissipation', start: 1.15, end: DUR },
];
const ANT = 0.26;
const CY = 0.32; // blast height above the ground
const CL = 0.04; // carrier life (two steps)

/** Arm directions (deg in the ground plane, x = cos, z = sin). A horizontal streak points along deg with rotation 180 - deg. */
const ARMS = [45, 135, 225, 315];
const dir = (deg: number): [number, number] => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

/** Blasts down each arm: [distance share of REACH, size, delay in impact]. Smaller and later as they go out. */
const STEPS: [d: number, s: number, t: number][] = [
  [0.3, 0.62, 0.03],
  [0.56, 0.5, 0.09],
  [0.8, 0.4, 0.15],
];
/** Per-arm wobble of distance and timing, so the four arms are not stamped copies. */
const JIT = [[0.0, 0.0], [0.03, 0.02], [-0.02, 0.008], [0.02, 0.03]];

/** Pop: squash in past full size, settle, swell a little as it rises, then shrink out over several frames. */
/** Crackle flicker: pops, jitters in size on twos, shrinks out. */
const FLICK: [number, number][] = [[0, 0.2], [0.05, 1.25], [0.12, 0.8], [0.2, 1.1], [0.28, 0.75], [0.36, 1.05], [0.46, 0.8], [0.58, 1], [0.7, 0.7], [0.85, 0.5], [1, 0]];
const POP: [number, number][] = [[0, 0.15], [0.06, 1.2], [0.12, 0.9], [0.18, 1], [0.55, 1.08], [0.78, 0.95], [0.9, 0.55], [1, 0]];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const F = (gr: Gradient): Gradient => (fire ? gr : HIDDEN);
  const L = (gr: Gradient): Gradient => (fire ? HIDDEN : gr);
  const g: Record<string, Gradient> = {
    seed: HIDDEN,
    charge_ol: bandsAt([[0, p[0], 1]]),
    charge: bandsAt([[0, p[2], 1], [0.35, p[3], 1], [0.7, p[4], 1]]),
    dart: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
    dart_back: bandsAt([[0, p[0], 1]]),
    tip_back: bandsAt([[0, p[0], 1], [0.7, p[0], 0.6]]),
    tip: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.45, p[2], 1], [0.7, p[2], 0.6]]),
    flash_back: bandsAt([[0, p[0], 1]]),
    flash: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.65, p[3], 1]]),
    core_ol: F(bandsAt([[0, p[0], 1], [0.7, p[0], 0.85]])),
    core: F(bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 1]])),
    core_hi: F(bandsAt([[0, '#ffffff', 1], [0.15, p[4], 1], [0.5, p[3], 1]])),
    core_crackle_back: L(bandsAt([[0, p[0], 1], [0.7, p[0], 0.8]])),
    core_crackle: L(bandsAt([[0, '#ffffff', 1], [0.1, p[3], 1], [0.35, p[2], 1], [0.65, p[1], 1]])),
    core_orb: L(bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.65, p[3], 1]])),
    bolt_back: bandsAt([[0, p[0], 1], [0.6, p[1], 1]]),
    // Lightning dissipation: dark indigo clumps left along the arms, a few crackles that linger.
    smoke_ol: L(bandsAt([[0, p[0], 1], [0.75, p[0], 0.9]])),
    smoke: L(bandsAt([[0, p[2], 1], [0.2, p[1], 1], [0.55, '#3a3380', 1], [0.8, '#2c2766', 1]])),
    linger: L(bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1]])),
    scorch: bandsAt([[0, p[0], 0.75], [0.5, p[0], 0.55], [0.75, p[0], 0.35], [0.9, p[0], 0.16]]),
    bolt: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  };
  STEPS.forEach((_, s) => {
    g[`blast${s}_ol`] = F(bandsAt([[0, p[0], 1], [0.7, p[0], 0.85]]));
    g[`blast${s}`] = F(bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.35, p[2], 1], [0.68, p[1], 1]]));
    g[`blast${s}_hi`] = F(bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.68, p[2], 1]]));
    g[`crackle${s}_back`] = L(bandsAt([[0, p[0], 1], [0.7, p[0], 0.8]]));
    g[`crackle${s}`] = L(bandsAt([[0, '#ffffff', 1], [0.08, p[3], 1], [0.3, p[2], 1], [0.62, p[1], 1]]));
    g[`orb${s}`] = L(bandsAt([[0, '#ffffff', 1], [0.2, p[4], 1], [0.45, p[3], 1], [0.7, p[2], 1]]));
  });
  return g;
};

const carrier = (id: string, phase: PhaseName, time: number, to: [number, number, number], subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry(to, CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: R('disc'),
});

const emitters: Emitter[] = [];
const add = (...e: Emitter[]) => emitters.push(...e);

// ---- Scorch: a tapered streak under each arm, thin at the centre, round at the tip (streak head at +0.85 x size / 2).
const SCORCH = REACH / 0.9;
const SCORCH_C = 0.528 * REACH;
ARMS.forEach((deg, k) => {
  const [x, z] = dir(deg);
  add(carrier(`scorch_seed${k}`, 'impact', 0.02, [x * SCORCH_C, 0.01, z * SCORCH_C], [`scorch${k}`]));
  add(em({
    id: `scorch${k}`, sub: true, lifetime: 1.25, size: SCORCH, rotation: 180 - deg,
    sizeOverLifetime: [[0, 0.3], [0.08, 1.04], [0.14, 1], [1, 0.96]], render: FLAT('streak', -2),
  }));
});

// ---- Anticipation: darts race out along the arms; a crescent lands at each arm end, facing out.
ARMS.forEach((deg, k) => {
  const [x, z] = dir(deg);
  const v: [number, number, number] = [(x * REACH) / ANT, 0, (z * REACH) / ANT];
  add(em({
    id: `dart_back${k}`, phase: 'anticipation', lifetime: ANT - 0.02, size: 0.34, rotation: 180 - deg, velocity: [v[0], 0.04, v[2]],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.85, 1], [1, 0.4]],
    subEmitters: [{ trigger: 'death', emitter: `tip_back${k}` }, { trigger: 'death', emitter: `tip${k}` }], render: FLAT('streak', -1),
  }));
  add(em({
    id: `dart${k}`, phase: 'anticipation', lifetime: ANT - 0.02, size: 0.24, rotation: 180 - deg, velocity: [v[0], 0.05, v[2]],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.85, 1], [1, 0.4]], render: FLAT('streak', 1),
  }));
  // Crescent thick side faces out: the mask's thick side is up (-v in texture space); turn it to the arm direction.
  const TIP: [number, number][] = [[0, 0.2], [0.05, 1.25], [0.1, 0.95], [0.16, 1], [0.75, 1], [0.88, 0.6], [1, 0]];
  add(em({ id: `tip_back${k}`, sub: true, lifetime: 0.9, size: 0.7, rotation: 270 - deg, sizeOverLifetime: TIP, render: FLAT('crescent', -1) }));
  add(em({ id: `tip${k}`, sub: true, lifetime: 0.9, size: 0.56, rotation: 270 - deg, sizeOverLifetime: TIP, render: FLAT('crescent', 1) }));
});

// ---- Charge ball: squashes in at the centre during the anticipation.
const CHARGE: [number, number][] = [[0, 0.3], [0.25, 0.9], [0.45, 0.7], [0.65, 1.05], [0.85, 0.8], [1, 1.15]];
add(carrier('charge_seed', 'anticipation', 0, [0, CY, 0], ['charge_ol', 'charge']));
add(em({ id: 'charge_ol', sub: true, lifetime: ANT - CL, size: 0.62, sizeOverLifetime: CHARGE, render: R('disc', 6) }));
add(em({ id: 'charge', sub: true, lifetime: ANT - CL, size: 0.48, sizeOverLifetime: CHARGE, render: R('disc', 7) }));

// ---- Lightning: smoke clumps left at every blast point shrink out over the dissipation; small crackles linger on them.
const SMOKE: [number, number][] = [[0, 0.15], [0.12, 0.9], [0.3, 1.05], [0.62, 1], [0.78, 0.75], [0.9, 0.4], [1, 0]];
add(em({ id: 'smoke_ol', sub: true, maxParticles: 14, lifetime: [1.3, 1.45], size: 0.74, velocity: [0, 0.16, 0], rotation: [0, 360], sizeOverLifetime: SMOKE, render: R('puff', 3) }));
add(em({ id: 'smoke', sub: true, maxParticles: 14, lifetime: [1.3, 1.45], size: 0.58, velocity: [0, 0.17, 0], rotation: [0, 360], sizeOverLifetime: SMOKE, render: R('puff', 4) }));
const LINGER: [number, number][] = [[0, 0], [0.45, 0], [0.5, 1.1], [0.58, 0.7], [0.66, 1], [0.74, 0.6], [0.82, 0.9], [0.9, 0.5], [1, 0]];
add(em({ id: 'linger', sub: true, maxParticles: 14, lifetime: [1.2, 1.4], size: 0.34, velocity: [0, 0.2, 0], rotation: [0, 360], sizeOverLifetime: LINGER, render: R('flash', 4) }));

// ---- Impact: blast chain down each arm (outline lobes merge under the bodies; highlights on top).
STEPS.forEach(([d, s, t], si) => {
  ARMS.forEach((deg, k) => {
    const [x, z] = dir(deg);
    const dd = (d + JIT[k]![0]) * REACH;
    add(carrier(`blast_seed${si}_${k}`, 'impact', t + JIT[k]![1], [x * dd, CY, z * dd], [`blast${si}_ol`, `blast${si}`, `blast${si}_hi`, 'smoke_ol', 'smoke', 'linger', `crackle${si}_back`, `crackle${si}`, `orb${si}`]));
  });
  const life = 1.1 - si * 0.12;
  const rise: [number, number, number] = [0, 0.32, 0];
  add(em({ id: `blast${si}_ol`, sub: true, maxParticles: 6, lifetime: life, size: s + 0.16, velocity: rise, rotation: [0, 360], sizeOverLifetime: POP, render: R('puff', 3) }));
  add(em({ id: `blast${si}`, sub: true, maxParticles: 6, lifetime: life, size: s, velocity: rise, rotation: [0, 360], sizeOverLifetime: POP, render: R('puff', 4) }));
  add(em({
    id: `blast${si}_hi`, sub: true, maxParticles: 6, lifetime: life * 0.9, size: s * 0.45, velocity: [-0.1, 0.4, 0.05], rotation: [0, 360],
    sizeOverLifetime: POP, render: R('puff', 5),
  }));
  // Lightning: a flickering crackle round a plasma orb at the same point (hidden for fire).
  add(em({ id: `crackle${si}_back`, sub: true, maxParticles: 6, lifetime: life * 0.7, size: s * 2.05, velocity: [0, 0.12, 0], rotation: [0, 360], sizeOverLifetime: FLICK, render: R('flash', 3) }));
  add(em({ id: `crackle${si}`, sub: true, maxParticles: 6, lifetime: life * 0.7, size: s * 1.4, velocity: [0, 0.12, 0], rotation: [0, 360], sizeOverLifetime: FLICK, render: R('flash', 4) }));
  add(em({ id: `orb${si}`, sub: true, maxParticles: 6, lifetime: life * 0.7, size: s * 0.5, velocity: [0, 0.12, 0], sizeOverLifetime: POP, render: R('disc', 5) }));
});

// ---- Impact: a dark-backed bolt re-strikes out along each arm three times, sparks scatter.
ARMS.forEach((deg, k) => {
  [-5].forEach((off, j) => {
    const [x, z] = dir(deg + off);
    const sp = 6.5 + j * 1.2;
    add(em({
      id: `bolt_back${k}_${j}`, phase: 'impact', lifetime: 0.17, size: 0.3, maxParticles: 4,
      bursts: [0.01, 0.1, 0.19].map((t) => ({ time: t + j * 0.04, count: 1 })),
      velocity: [x * sp, 0.6, z * sp], sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
    }));
    add(em({
      id: `bolt${k}_${j}`, phase: 'impact', lifetime: 0.17, size: 0.19, maxParticles: 4,
      bursts: [0.01, 0.1, 0.19].map((t) => ({ time: t + j * 0.04, count: 1 })),
      velocity: [x * sp, 0.6, z * sp], sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0.2]],
      render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1, order: 7 },
    }));
  });
});
add(em({
  id: 'sparks', phase: 'impact', lifetime: [0.3, 0.5], size: [0.12, 0.17], speed: [2.2, 3.6], maxParticles: 20,
  bursts: [{ time: 0.02, count: 16 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 1.6, 0], gravity: 9, collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 },
  sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
  render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 6 },
}));

// ---- Impact: centre flash and blast ball over everything.
add(carrier('flash_seed', 'impact', 0, [0, CY + 0.05, 0], ['flash_back', 'flash']));
add(carrier('core_seed', 'impact', 0.01, [0, CY + 0.05, 0], ['core_ol', 'core', 'core_hi', 'core_crackle_back', 'core_crackle', 'core_orb']));
add(em({ id: 'flash_back', sub: true, lifetime: 0.15, size: 2.3, rotation: 15, sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.7]], render: R('flash', 7) }));
add(em({ id: 'flash', sub: true, lifetime: 0.13, size: 1.85, rotation: 45, sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.6]], render: R('flash', 8) }));
add(em({ id: 'core_ol', sub: true, lifetime: 1.2, size: 1.05, velocity: [0, 0.28, 0], rotation: 20, sizeOverLifetime: POP, render: R('puff', 3) }));
add(em({ id: 'core', sub: true, lifetime: 1.2, size: 0.86, velocity: [0, 0.28, 0], rotation: 20, sizeOverLifetime: POP, render: R('puff', 4) }));
add(em({ id: 'core_crackle_back', sub: true, lifetime: 0.85, size: 1.95, rotation: [0, 360], velocity: [0, 0.15, 0], sizeOverLifetime: FLICK, render: R('flash', 3) }));
add(em({ id: 'core_crackle', sub: true, lifetime: 0.85, size: 1.4, rotation: [0, 360], velocity: [0, 0.15, 0], sizeOverLifetime: FLICK, render: R('flash', 4) }));
add(em({ id: 'core_orb', sub: true, lifetime: 0.85, size: 0.55, velocity: [0, 0.15, 0], sizeOverLifetime: POP, render: R('disc', 5) }));
add(em({ id: 'core_hi', sub: true, lifetime: 1.05, size: 0.42, velocity: [-0.12, 0.38, 0.06], rotation: 65, sizeOverLifetime: POP, render: R('puff', 5) }));

/** Gradient key of an emitter id: carriers share one hidden ramp, per-arm copies share their layer's ramp. */
const keyOf = (id: string): string => (id.includes('seed') ? 'seed' : /^(blast|crackle|orb)\d/.test(id) ? id : id.replace(/\d+(_\d+)?$/, ''));
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([el, p]) => {
  const L = look(p, el);
  return [el, Object.fromEntries(emitters.map((e) => {
    const g = L[keyOf(e.id)];
    if (!g) throw new Error(`aoe/cross: no gradient for ${e.id} (${keyOf(e.id)})`);
    return [e.id, g];
  }))];
}));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'aoe/cross',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 3,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'blast_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2.5], [0.4, 1.2], [1, 0.3]], range: 5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 22, seconds: 0.22 }], hitstop: { seconds: 0.04 } },
});
