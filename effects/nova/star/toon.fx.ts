// nova/star, toon (fire / lightning; damage): points of light shoot out of the caster in a star and flash at their
// tips, seen from above (rigView elevated). Anticipation: a charge ball squashes and shrinks in on the caster over a
// dark ground disc that pulls in with it. Impact: a flash pops in the middle; eight fat blades (four long, four short,
// straight out, no twist) grow from darts and fly out over ~0.45 s, each a bright tapered blade on a dark backing
// blade, turned to point out on screen; a flat ring runs out under them and reaches the damage edge as they land.
// Every blade bursts at its end: a small dark-backed six-ray flash and, for fire, a round fireball of stacked banded
// discs (dark rim, body, lit band, highlight drifting up-left; for lightning, a flickering crackle round a plasma
// orb). Hold: the tip bursts rise and step down in value; the ring thins. Dissipation: the tip bursts shrink out;
// irregular scorch splats near the centre fade last. The star is only ever made of moving blades and separate
// bursts, never a filled star outline or a star decal. Numbers are art, tuned by eye on the factory renders; none is
// a target.
//
// Positions: the centre bursts are lifted by unseen carriers (spec/src/bands.ts `carry`); the tip bursts are the
// points' own death sub emitters, so they land where each point stops.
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
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: [], ...o,
});
type Tex = 'disc' | 'puff' | 'flash' | 'streak';
const R = (texture: Tex, order?: number): Emitter['render'] => ({ mode: 'billboard', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });
const FLAT = (texture: Tex, order?: number): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1, ...(order === undefined ? {} : { order }) });
/** Flat rings: ring meshes filled with a held full-alpha cell of `disc` (radii in metres), as in nova/flashbang. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number, order: number): Emitter['render'] => ({
  mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order,
});

const REACH = 1.3; // long points stop here: the damage edge (m)
const DUR = 1.6;
const PHASES: { name: PhaseName; start: number; end: number }[] = [
  { name: 'anticipation', start: 0, end: 0.2 },
  { name: 'impact', start: 0.2, end: 0.45 },
  { name: 'hold', start: 0.45, end: 0.9 },
  { name: 'dissipation', start: 0.9, end: DUR },
];
const CY = 0.35; // point height above the ground
const CL = 0.04; // carrier life (two steps)
const SQUASH = 0.63; // ground depth on screen in the elevated rig view (ring height / width)
/** Spikes: [angle deg, length share]. Six, uneven, set by hand off the rig axes. */
const SPIKES: [deg: number, len: number][] = [[12, 1], [70, 0.62], [128, 0.9], [190, 0.58], [246, 0.95], [305, 0.7]];
const SPIKE_MAX = 1.6; // billboard size of the longest spike (m); the drawn spike is ~0.9 of it
const SPIKE_LIFE = 0.34;
/** Pop out past full length, hold ~2 frames, shrink out. */
const SPIKE_SIZE: [number, number][] = [[0, 0.45], [0.12, 1.15], [0.22, 1], [0.6, 1], [0.8, 0.55], [1, 0]];
/** Tip sparkles: hold to ~frame 7, then shrink out in steps by ~frame 10 (value steps in the gradient). */
const SPARK_LIFE = 1.05;
const SPARKLE: [number, number][] = [[0, 0.3], [0.07, 1.2], [0.14, 1], [0.5, 1], [0.62, 0.78], [0.75, 0.55], [0.88, 0.3], [1, 0]];

/** Pop: squash in past full size, settle, swell a little as it rises, then shrink out over several frames. */
const POP: [number, number][] = [[0, 0.15], [0.06, 1.2], [0.12, 0.9], [0.18, 1], [0.55, 1.08], [0.78, 0.95], [0.9, 0.55], [1, 0]];
/** Crackle flicker: pops, jitters in size on twos, shrinks out. */
const FLICK: [number, number][] = [[0, 0.2], [0.05, 1.25], [0.12, 0.8], [0.2, 1.1], [0.28, 0.75], [0.36, 1.05], [0.46, 0.8], [0.58, 1], [0.7, 0.7], [0.85, 0.5], [1, 0]];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const F = (gr: Gradient): Gradient => (fire ? gr : HIDDEN);
  const L = (gr: Gradient): Gradient => (fire ? HIDDEN : gr);
  return {
    seed: HIDDEN,
    splat: bandsAt([[0, p[0], 0.7], [0.5, p[0], 0.5], [0.72, p[0], 0.3], [0.88, p[0], 0.14]]),
    pull_disc: bandsAt([[0, p[0], 0.55], [0.5, p[0], 0.8]]),
    charge_ol: bandsAt([[0, p[0], 1]]),
    charge: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
    spike_back: bandsAt([[0, p[0], 1]]),
    spike: bandsAt([[0, '#ffffff', 1], [0.25, p[4], 1], [0.5, fire ? p[3] : p[2], 1]]),
    // Ring: opaque bands only (no alpha fade); it shrinks away with its dark outline.
    ring_back: bandsAt([[0, p[0], 1]]),
    ring: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1]]),
    sparkle_back: bandsAt([[0, p[0], 1]]),
    sparkle: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.64, p[2], 1], [0.78, p[1], 1]]),
    flash_back: bandsAt([[0, p[0], 1]]),
    flash: bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1], [0.65, p[3], 1]]),
    core_ol: F(bandsAt([[0, p[0], 1], [0.7, p[0], 0.85]])),
    core: F(bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.4, p[2], 1], [0.7, p[1], 1]])),
    core_mid: F(bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
    core_hi: F(bandsAt([[0, '#ffffff', 1], [0.25, p[4], 1], [0.65, p[3], 1]])),
    core_crackle_back: L(bandsAt([[0, p[0], 1], [0.7, p[0], 0.8]])),
    core_crackle: L(bandsAt([[0, '#ffffff', 1], [0.1, p[3], 1], [0.35, p[2], 1], [0.65, p[1], 1]])),
    core_orb: L(bandsAt([[0, '#ffffff', 1], [0.2, p[4], 1], [0.45, p[3], 1], [0.7, p[2], 1]])),
    tipflash_back: bandsAt([[0, p[0], 1]]),
    tipflash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.7, p[3], 1]]),
    tip_ol: F(bandsAt([[0, p[0], 1], [0.7, p[0], 0.85]])),
    tip: F(bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.35, p[2], 1], [0.68, p[1], 1]])),
    tip_mid: F(bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
    tip_hi: F(bandsAt([[0, '#ffffff', 1], [0.25, p[4], 1], [0.65, p[3], 1]])),
    tip_crackle_back: L(bandsAt([[0, p[0], 1], [0.7, p[0], 0.8]])),
    tip_crackle: L(bandsAt([[0, '#ffffff', 1], [0.08, p[3], 1], [0.3, p[2], 1], [0.62, p[1], 1]])),
    tip_orb: L(bandsAt([[0, '#ffffff', 1], [0.2, p[4], 1], [0.45, p[3], 1], [0.7, p[2], 1]])),
    sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  };
};

const carrier = (id: string, phase: PhaseName, time: number, to: [number, number, number], subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }], velocity: carry(to, CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: R('disc'),
});

const emitters: Emitter[] = [];
const add = (...e: Emitter[]) => emitters.push(...e);

// ---- Ground: irregular scorch splats near the centre (fade last), the pull-in disc of the anticipation.
const SPLATS: [x: number, z: number, s: number, rot: number][] = [[0.18, 0.08, 1.15, 20], [-0.22, -0.12, 0.85, 75], [0.02, -0.3, 0.7, 140], [-0.1, 0.26, 0.6, 200]];
SPLATS.forEach(([x, z, sz, rot], k) => {
  add(carrier(`splat_seed${k}`, 'impact', 0.02 + k * 0.01, [x, 0.01, z], [`splat${k}`]));
  add(em({
    id: `splat${k}`, sub: true, lifetime: 1.05 - k * 0.05, size: sz, rotation: rot,
    sizeOverLifetime: [[0, 0.2], [0.08, 1.06], [0.14, 1], [1, 0.92]], render: FLAT('puff', -3),
  }));
});
add(em({
  id: 'pull_disc', phase: 'anticipation', lifetime: 0.2, size: 1.6,
  sizeOverLifetime: [[0, 1], [0.6, 0.55], [1, 0.3]], render: FLAT('disc', -3),
}));

// ---- Anticipation: a charge ball squashes and shrinks in on the caster.
const CHARGE: [number, number][] = [[0, 1.3], [0.3, 0.85], [0.45, 1.0], [0.65, 0.7], [0.8, 0.82], [1, 0.55]];
add(carrier('charge_seed', 'anticipation', 0, [0, CY, 0], ['charge_ol', 'charge']));
add(em({ id: 'charge_ol', sub: true, lifetime: 0.2 - CL, size: 0.66, sizeOverLifetime: CHARGE, render: R('disc', 6) }));
add(em({ id: 'charge', sub: true, lifetime: 0.2 - CL, size: 0.52, sizeOverLifetime: CHARGE, render: R('disc', 7) }));

// ---- Impact: the ring runs out on the ground to the reach with the spikes, holds, then shrinks away (hard edges).
const RING_POP: [number, number][] = [[0, 0.08], [0.3, 1.06], [0.36, 0.97], [0.42, 1], [0.66, 1.02], [0.78, 0.75], [0.86, 0.45], [0.93, 0.15], [1, 0]];
add(em({ id: 'ring_back', phase: 'impact', lifetime: 0.85, size: 1, textureSheet: SOLID, sizeOverLifetime: RING_POP, render: flatRing(REACH * 0.89, REACH * 1.05, -2) }));
add(em({ id: 'ring', phase: 'impact', lifetime: 0.85, size: 1, textureSheet: SOLID, sizeOverLifetime: RING_POP, render: flatRing(REACH * 0.92, REACH, -1) }));

// ---- Impact: six sharp spikes of uneven length burst out of the centre. Each is a billboard `streak` turned so its
// round head sits under the core and its sharp tail points out on screen; unseen carriers set each spike's centre and
// each tip burst in place (world offsets undo the rig view's depth squash, so screen lengths come out as authored).
const TIP_SUBS = ['tipflash_back', 'tipflash', 'tip_ol', 'tip', 'tip_mid', 'tip_hi', 'tip_crackle_back', 'tip_crackle', 'tip_orb', 'sparkle_back', 'sparkle'];
SPIKES.forEach(([deg, len], k) => {
  const a = (deg * Math.PI) / 180;
  const f = Math.hypot(Math.cos(a), Math.sin(a) * SQUASH); // screen metres per world metre along this ground direction
  const S = SPIKE_MAX * len;
  const rot = 180 - (Math.atan2(Math.sin(a) * SQUASH, Math.cos(a)) * 180) / Math.PI; // head in, tail out
  const at = (screen: number): [number, number, number] => [(Math.cos(a) * screen) / f, CY, (Math.sin(a) * screen) / f];
  const t = 0.01 + (k % 3) * 0.01;
  add(carrier(`spike_seed${k}`, 'impact', t, at(0.3 * S), [`spike_back${k}`, `spike${k}`]));
  add(em({ id: `spike_back${k}`, sub: true, lifetime: SPIKE_LIFE, size: S * 1.24, rotation: rot, sizeOverLifetime: SPIKE_SIZE, render: R('streak', 4) }));
  add(em({ id: `spike${k}`, sub: true, lifetime: SPIKE_LIFE, size: S, rotation: rot, sizeOverLifetime: SPIKE_SIZE, render: R('streak', 5) }));
  add(carrier(`tip_seed${k}`, 'impact', t + 0.03, at(0.75 * S), TIP_SUBS));
});

// Tip bursts, shared by all spikes: a flash, a short burst (fire: round fireball of stacked discs; lightning: crackle
// round an orb) that is gone by ~frame 6, and a six-ray sparkle that outlives it and shrinks out in value steps.
const TIP_LIFE = 0.5;
const rise: [number, number, number] = [0, 0.3, 0];
add(em({ id: 'tipflash_back', sub: true, maxParticles: 8, lifetime: 0.14, size: 0.95, rotation: [0, 360], sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.4]], render: R('flash', 8) }));
add(em({ id: 'tipflash', sub: true, maxParticles: 8, lifetime: 0.12, size: 0.75, rotation: [0, 360], sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.4]], render: R('flash', 9) }));
add(em({ id: 'tip_ol', sub: true, maxParticles: 8, lifetime: TIP_LIFE, size: 0.56, velocity: rise, sizeOverLifetime: POP, render: R('disc', 6) }));
add(em({ id: 'tip', sub: true, maxParticles: 8, lifetime: TIP_LIFE, size: 0.45, velocity: rise, sizeOverLifetime: POP, render: R('disc', 7) }));
add(em({ id: 'tip_mid', sub: true, maxParticles: 8, lifetime: TIP_LIFE * 0.92, size: 0.3, velocity: [-0.07, 0.37, 0.03], sizeOverLifetime: POP, render: R('disc', 8) }));
add(em({ id: 'tip_hi', sub: true, maxParticles: 8, lifetime: TIP_LIFE * 0.85, size: 0.12, velocity: [-0.14, 0.45, 0.06], sizeOverLifetime: POP, render: R('disc', 9) }));
add(em({ id: 'tip_crackle_back', sub: true, maxParticles: 8, lifetime: TIP_LIFE, size: 0.85, velocity: [0, 0.12, 0], rotation: [0, 360], sizeOverLifetime: FLICK, render: R('flash', 6) }));
add(em({ id: 'tip_crackle', sub: true, maxParticles: 8, lifetime: TIP_LIFE, size: 0.66, velocity: [0, 0.12, 0], rotation: [0, 360], sizeOverLifetime: FLICK, render: R('flash', 7) }));
add(em({ id: 'tip_orb', sub: true, maxParticles: 8, lifetime: TIP_LIFE, size: 0.24, velocity: [0, 0.12, 0], sizeOverLifetime: POP, render: R('disc', 8) }));
add(em({ id: 'sparkle_back', sub: true, maxParticles: 8, lifetime: SPARK_LIFE, size: 0.66, velocity: [0, 0.22, 0], rotation: [0, 20], sizeOverLifetime: SPARKLE, render: R('flash', 6) }));
add(em({ id: 'sparkle', sub: true, maxParticles: 8, lifetime: SPARK_LIFE, size: 0.5, velocity: [0, 0.22, 0], rotation: [0, 20], sizeOverLifetime: SPARKLE, render: R('flash', 7) }));

// ---- Sparks scatter from the centre.
add(em({
  id: 'sparks', phase: 'impact', lifetime: [0.25, 0.4], size: [0.1, 0.14], speed: [2.5, 4], maxParticles: 16,
  bursts: [{ time: 0.02, count: 12 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.4, 0], gravity: 9,
  collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.5 }, sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.1]],
  render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 5 },
}));

// ---- Centre: flash and burst ball over everything.
add(carrier('flash_seed', 'impact', 0, [0, CY, 0], ['flash_back', 'flash']));
add(carrier('core_seed', 'impact', 0.01, [0, CY, 0], ['core_ol', 'core', 'core_mid', 'core_hi', 'core_crackle_back', 'core_crackle', 'core_orb']));
add(em({ id: 'flash_back', sub: true, lifetime: 0.13, size: 1.9, rotation: 0, sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.6]], render: R('flash', 8) }));
add(em({ id: 'flash', sub: true, lifetime: 0.11, size: 1.5, rotation: 0, sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.5]], render: R('flash', 9) }));
add(em({ id: 'core_ol', sub: true, lifetime: 0.7, size: 0.66, velocity: [0, 0.22, 0], sizeOverLifetime: POP, render: R('disc', 6) }));
add(em({ id: 'core', sub: true, lifetime: 0.7, size: 0.53, velocity: [0, 0.22, 0], sizeOverLifetime: POP, render: R('disc', 7) }));
add(em({ id: 'core_mid', sub: true, lifetime: 0.64, size: 0.34, velocity: [-0.08, 0.28, 0.04], sizeOverLifetime: POP, render: R('disc', 8) }));
add(em({ id: 'core_hi', sub: true, lifetime: 0.58, size: 0.14, velocity: [-0.15, 0.36, 0.07], sizeOverLifetime: POP, render: R('disc', 9) }));
add(em({ id: 'core_crackle_back', sub: true, lifetime: 0.6, size: 1.15, rotation: [0, 360], velocity: [0, 0.12, 0], sizeOverLifetime: FLICK, render: R('flash', 6) }));
add(em({ id: 'core_crackle', sub: true, lifetime: 0.6, size: 0.9, rotation: [0, 360], velocity: [0, 0.12, 0], sizeOverLifetime: FLICK, render: R('flash', 7) }));
add(em({ id: 'core_orb', sub: true, lifetime: 0.6, size: 0.36, velocity: [0, 0.12, 0], sizeOverLifetime: POP, render: R('disc', 8) }));

/** Gradient key of an emitter id: carriers share one hidden ramp, per-point copies share their layer's ramp. */
const keyOf = (id: string): string => (id.includes('seed') ? 'seed' : id.replace(/\d+$/, ''));
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([el, p]) => {
  const L = look(p, el);
  return [el, Object.fromEntries(emitters.map((e) => {
    const g = L[keyOf(e.id)];
    if (!g) throw new Error(`nova/star: no gradient for ${e.id}`);
    return [e.id, g];
  }))];
}));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'nova/star',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 5,
  phases: PHASES,
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'star_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 2.5], [0.4, 1], [1, 0.25]], range: 4.5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.07, frequency: 22, seconds: 0.2 }], hitstop: { seconds: 0.04 } },
});
