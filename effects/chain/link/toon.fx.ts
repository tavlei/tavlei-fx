// chain/link, toon (lightning, poison; damage): one link of a chain, a thin tether that locks two targets together.
// Anticipation: a banded orb charges on the source with a pop. Travel: a bright head shoots across. Lightning lays a
// jagged bolt stroke by stroke behind it (flat blade meshes, after chain/bounce: a saturated sleeve, a thin
// near-white core), a small star popping at each kink; poison streams a straight banded tether (dark outline, body,
// thin light core). Impact: a star pop on a dark backing star, a burst of sparks on the target and a smaller pop on
// the source. Hold: a banded node on each end (the light centre is the contact point); the bolt flickers in steps
// and re-strikes three times (corners spike, the core flashes white) while flash stars crackle along it and zaps
// spit off the target; on poison, bubbles ride across one after another and pop, drops fall off and gas puffs rise
// off the nodes.
// Fade-out, staggered: the bolt retracts from the source end (poison: the tether snaps thin and drains into the
// target), the node centres go out, the node discs shrink in steps and outlive the rest with sparks or gas.
// Element-only layers are drawn at alpha 0 for the other element (elements change gradients only).
// Alpha-blended flat bands with dark outlines, so it reads on dark and light. Numbers are art, by eye.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'lightning' | 'poison';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

type Look = (p: Palette, el: El) => Gradient;
const LOOKS: Record<string, Look> = {};
/** Only drawn for one element; hidden (alpha 0) for the other. */
const only = (want: El, look: (p: Palette) => Gradient): Look => (p, el) => (el === want ? look(p) : hidden);

const STEP = 1 / 60; // render step (spec/render-rig.json stepSeconds)
const SPAN = 2; // rig from/to distance (m)
const TRAVEL = 12 * STEP; // the link is drawn across in 0.2 s
const SPEED = SPAN / TRAVEL; // tether stream speed (m/s), the same as the projectile head
const REACH = SPAN / SPEED; // the life that carries a stream particle from source to target

const T_A = 7 * STEP - 0.001; // travel starts just before a step, so the projectile enters the phase at s ~ 0
const T_T = T_A + TRAVEL + 0.0025;
const T_I = T_T + 0.12;
const T_H = 0.95;
const T_L = 1.18;
const DURATION = 1.4;

function em(o: Pick<Emitter, 'id' | 'anchor' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: Look): Emitter {
  LOOKS[o.id] = look;
  return {
    loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'flash' | 'puff' | 'streak';
const sprite = (texture: Tex, order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streaked = (texture: Tex, stretch: number, order: number) => ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1, order });

/** A stream along the tether: aimed, local space, from source to target. */
const stream = (id: string, phase: Emitter['phase'], size: number, order: number, look: Look, o: Partial<Emitter> = {}): Emitter =>
  em({
    id, phase, anchor: 'source', aim: true, loop: true, maxParticles: 48, lifetime: REACH, size, rate: 200,
    space: 'local', velocity: [SPEED, 0, 0], render: streaked('disc', 0.022, order), ...o,
  }, look);

/** Straight tether bands (poison only; lightning draws the jagged bolt below): outline, body, thin core. */
const TETHER: [string, number, number, (p: Palette) => Gradient][] = [
  ['outline', 0.2, 0, (p) => bandsAt([[0, p[0], 1]])],
  ['body', 0.13, 1, (p) => bandsAt([[0, p[2], 1]])],
  ['core', 0.04, 2, (p) => bandsAt([[0, p[4], 1]])],
];
const tether = (phase: Emitter['phase'], suffix: string, scale = 1): Emitter[] =>
  TETHER.map(([id, size, order, look]) => stream(`${id}_${suffix}`, phase, size * scale, order, only('poison', look)));

/** Lightning bolt (after chain/bounce): a jagged polyline that touches the from-to line at irregular vertices (render
 * steps of travel) and kinks out to one apex per tooth, alternating sides with uneven heights and leans. Each tooth is
 * a rise (first vertex to apex) and a fall (second vertex back to apex): flat tapered blade meshes laid by the
 * projectile as it passes, one emitter per band, shape and stroke (every piece of one emitter has one angle). */
type Tooth = { gap: number; h: number; apex: number };
const SHAPES: Record<'A' | 'B', Tooth> = {
  A: { gap: 3, h: 0.3, apex: 0.25 }, // tall, leaning back
  B: { gap: 3, h: -0.22, apex: 0.68 }, // below, leaning forward
};
const ORDER: (keyof typeof SHAPES)[] = ['A', 'B', 'A', 'B'];
const STEP_M = SPAN / 12;
const VERTS = ORDER.reduce<number[]>((v, k) => [...v, v[v.length - 1]! + SHAPES[k].gap], [0]);
const deg = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const piece = (dx: number, dy: number) => ({ deg: deg(dy, dx), len: Math.hypot(dx, dy) });
const rise = (t: Tooth) => piece(t.gap * STEP_M * t.apex, t.h);
const fall = (t: Tooth) => piece(-t.gap * STEP_M * (1 - t.apex), t.h);
/** One inner cell of a 4 x 4 sheet over `disc` lies inside the disc: a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const blade = (kind: 'rise' | 'fall', radius: number, tip: number, len: number) => ({
  procedural: 'cone' as const, radiusBottom: kind === 'rise' ? radius : tip, radiusTop: kind === 'rise' ? tip : radius, height: len, segments: 12,
});
const WIDTH: Record<'A' | 'B', { rise: number; fall: number }> = {
  A: { rise: 1.15, fall: 0.95 },
  B: { rise: 0.85, fall: 1.1 },
};
/** rotation3d that lays the cone's +Y at `deg` in the XY plane (Euler XYZ of Rz(deg - 90) * Ry(90)). */
function lay(d0: number): [number, number, number] {
  const d = ((d0 % 360) + 360) % 360;
  if (d < 90 || d > 270) return [90, d > 270 ? d - 360 : d, -90];
  return [-90, 180 - d, 90];
}
/** Bursts on the projectile at line vertices (half a step early, so the particle takes the vertex position). */
const at = (steps: number[]) => steps.map((k) => ({ time: Math.max(0, (k - 0.5) * STEP), count: 1 }));
/** Blades live until the hold ends, then retract with an on-twos flicker, source end first (spawn order). */
const BOLT_LIFE = T_H - T_A + 0.06;
type Band = { id: string; r: number; tip: number; reach: number; order: number; look: (p: Palette) => Gradient };
const BANDS: Band[] = [
  { id: 'sleeve', r: 0.1, tip: 0.07, reach: 0.06, order: 0, look: (p) => bandsAt([[0, p[1], 1]]) },
  // Thin core: white on the strike and on the big re-strike, light between.
  { id: 'bolt', r: 0.045, tip: 0.028, reach: 0.04, order: 1, look: (p) => bandsAt([[0, '#ffffff', 1], [0.06, p[4], 1], [0.5, '#ffffff', 1], [0.56, p[4], 1]]) },
];
/** Scale over a blade's life (pivot on its line vertex). Re-strikes: the rises overshoot their apex at 0.36 and 0.66,
 * the falls at 0.5 (with the white core flash), so the corners spike and the zigzag changes shape a few times in the
 * hold, rippling from the source end (blades are born in order). Fade-out: stepped retract into the vertex. */
const RETRACT: [number, number][] = [[0.78, 1], [0.79, 0.72], [0.85, 0.72], [0.86, 0.48], [0.92, 0.48], [0.93, 0.22], [0.98, 0.22], [0.99, 0], [1, 0]];
const pop = (a: number): [number, number][] => [[a - 0.005, 1], [a, 1.32], [a + 0.05, 1.32], [a + 0.055, 1]];
const STRIKE: Record<'rise' | 'fall', [number, number][]> = {
  rise: [[0, 1.25], [0.03, 1], ...pop(0.36), ...pop(0.66), ...RETRACT],
  fall: [[0, 1.25], [0.03, 1], ...pop(0.5), ...RETRACT],
};
/** Joints: a core-coloured disc on every line vertex closes the core where two strokes meet (the sleeves overlap past
 * the joints on their own). A billboard in a disc batch the nodes already use: no draw call of its own. */
const joints: Emitter[] = BANDS.filter((b) => b.id === 'bolt').map((b) => em({
  id: `${b.id}_joint`, phase: 'travel', anchor: 'projectile', lifetime: BOLT_LIFE, size: b.r * 2.2, maxParticles: VERTS.length,
  bursts: at(VERTS), sizeOverLifetime: [[0, 1.25], [0.03, 1], ...RETRACT], render: sprite('disc', b.order + 3),
}, only('lightning', b.look)));
const bolt: Emitter[] = BANDS.flatMap((b) =>
  (Object.keys(SHAPES) as (keyof typeof SHAPES)[]).flatMap((k) => {
    const t = SHAPES[k];
    const idx = ORDER.flatMap((o, i) => (o === k ? [i] : []));
    const strokes = [['rise', rise(t), idx.map((i) => VERTS[i]!)], ['fall', fall(t), idx.map((i) => VERTS[i + 1]!)]] as const;
    return strokes.map(([kind, pc, steps]): Emitter => ({
      ...em({
        id: `${b.id}_${k.toLowerCase()}_${kind}`, phase: 'travel', anchor: 'projectile', aim: true, maxParticles: steps.length,
        lifetime: BOLT_LIFE, size: 1, bursts: at([...steps]), rotation3d: lay(pc.deg),
        sizeOverLifetime: STRIKE[kind],
        textureSheet: FLAT,
        render: { mode: 'mesh', mesh: blade(kind, b.r * WIDTH[k][kind], b.tip, pc.len + b.reach), texture: 'disc', blend: 'alpha', intensity: 1, order: b.order },
      }, only('lightning', b.look)),
    }));
  }),
);

/** Held nodes on both ends: a banded disc, renewed steadily so it never blinks; the light centre is the contact point. */
const nodes = (['source', 'target'] as const).flatMap((anchor): Emitter[] =>
  ([['node_back', 0.34, 3, (p: Palette) => bandsAt([[0, p[0], 1]])], ['node', 0.25, 4, (p: Palette) => bandsAt([[0, p[2], 1]])], ['node_hi', 0.12, 4, (p: Palette) => bandsAt([[0, p[4], 1]])]] as const).map(
    ([id, size, order, look]) => em({
      id: `${id}_${anchor}`, phase: 'hold', anchor, loop: true, lifetime: 0.3, size, rate: 5, space: 'local',
      sizeOverLifetime: [[0, 0.92], [0.5, 1.05], [1, 0.92]], render: sprite('disc', order),
    }, look)),
);

const emitters: Emitter[] = [
  // Anticipation: a banded orb charges on the source and pops just before the release.
  em({ id: 'charge_back', phase: 'anticipation', anchor: 'source', lifetime: T_A, size: 0.5, sizeOverLifetime: [[0, 0.5], [0.5, 1], [0.8, 1.25], [1, 1.05]], render: sprite('disc', 3) }, (p) => bandsAt([[0, p[0], 1]])),
  em({ id: 'charge', phase: 'anticipation', anchor: 'source', lifetime: T_A, size: 0.36, sizeOverLifetime: [[0, 0.5], [0.5, 1], [0.8, 1.25], [1, 1.05]], render: sprite('disc', 4) }, (p) => bandsAt([[0, p[2], 1], [0.5, p[3], 1], [0.8, p[4], 1]])),
  em({
    id: 'motes', phase: 'anticipation', anchor: 'source', lifetime: 0.1, size: [0.05, 0.07], speed: -3.5, maxParticles: 10,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.4 }, render: streaked('disc', 0.04, 4),
  }, (p) => bandsAt([[0, p[2], 1], [0.6, p[3], 1]])),
  // Travel: a bright head shoots across; the tether (poison) streams in behind it, the bolt (lightning) is laid
  // stroke by stroke as it passes, a small hard star popping at each kink.
  em({ id: 'shot_back', phase: 'travel', anchor: 'source', aim: true, lifetime: REACH - 0.045, size: 0.22, space: 'local', velocity: [SPEED, 0, 0], render: streaked('disc', 0.02, 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'shot', phase: 'travel', anchor: 'source', aim: true, lifetime: REACH - 0.045, size: 0.17, space: 'local', velocity: [SPEED, 0, 0], render: streaked('streak', 0.022, 4) }, (p) => bandsAt([[0, p[4], 1]])),
  ...tether('travel', 'travel'),
  ...bolt,
  ...joints,
  em({
    id: 'kinks', phase: 'travel', anchor: 'projectile', lifetime: 0.12, size: [0.24, 0.32], rotation: [-20, 20], maxParticles: 6,
    bursts: VERTS.slice(1, -1).map((k) => ({ time: (k - 0.5) * STEP, count: 1 })),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.3]], render: sprite('flash', 4),
  }, only('lightning', (p) => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]))),
  // Impact: the link locks on: a star pop on a dark backing star and sparks on the target; a smaller
  // pop on the source.
  ...tether('impact', 'impact'),
  em({ id: 'hit_back', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 0.9, rotation: [12, 12], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 1], [0.61, 0.7], [1, 0.6]], render: sprite('flash', 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'hit', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 0.68, rotation: [12, 12], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 1], [0.61, 0.7], [1, 0.6]], render: sprite('flash', 4) }, (p) => bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.65, p[3], 1]])),
  em({ id: 'lock_back', phase: 'impact', anchor: 'source', lifetime: 0.12, size: 0.56, rotation: [-10, -10], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.6]], render: sprite('flash', 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'lock', phase: 'impact', anchor: 'source', lifetime: 0.12, size: 0.42, rotation: [-10, -10], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.6]], render: sprite('flash', 4) }, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
  em({
    id: 'sparks', phase: 'impact', anchor: 'target', lifetime: [0.16, 0.26], size: [0.05, 0.075], speed: [2.4, 4], maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.05 }, gravity: 6, sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: streaked('disc', 0.035, 4),
  }, (p, el) => (el === 'poison' ? bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]))),
  // Hold: the tether (poison) or the flickering bolt (lightning) and a node on each end.
  ...tether('hold', 'hold'),
  ...nodes,
  // Lightning: tiny flash stars crackle along the link and small zaps spit off the target now and then.
  em({
    id: 'crackle', phase: 'hold', anchor: 'source', aim: true, loop: true, lifetime: [0.05, 0.2], size: [0.16, 0.24], rate: 30,
    maxParticles: 8, space: 'local', velocity: [SPEED, 0, 0], shape: { type: 'sphere', radius: 0.08 }, rotation: [0, 90],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.45, 0.8], [0.46, 1.05], [0.75, 0.6], [1, 0.3]], render: sprite('flash', 4),
  }, only('lightning', (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]))),
  em({
    id: 'zaps', phase: 'hold', anchor: 'target', loop: true, lifetime: [0.12, 0.2], size: [0.045, 0.06], speed: [1.6, 2.8], maxParticles: 8, rate: 14,
    bursts: [], shape: { type: 'sphere', radius: 0.05 }, gravity: 5,
    sizeOverLifetime: [[0, 1], [1, 0.35]], render: streaked('disc', 0.035, 4),
  }, only('lightning', (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]))),
  // Poison: bubbles ride across the tether one after another and pop on the target (a dark rim under a light fill).
  ...([['bub_back', 0.2, 3, (p: Palette) => bandsAt([[0, p[0], 1]])], ['bub', 0.14, 4, (p: Palette) => bandsAt([[0, p[3], 1]])]] as const).map(
    ([id, size, order, look]) => em({
      id, phase: 'hold', anchor: 'source', aim: true, lifetime: REACH * 3, size, maxParticles: 6, space: 'local',
      velocity: [SPEED / 3, 0, 0], bursts: [0, 0.12, 0.24, 0.36, 0.48].map((time) => ({ time, count: 1 })),
      sizeOverLifetime: [[0, 0.4], [0.1, 1.15], [0.2, 1], [0.8, 1], [0.92, 1.3], [0.93, 0], [1, 0]], render: sprite('disc', order),
    }, only('poison', look))),
  // Poison: hidden carriers ride the tether and die at random points on it, each dropping a drip that falls.
  em({
    id: 'drip_carrier', phase: 'hold', anchor: 'source', aim: true, loop: true, lifetime: [0.04, 0.19], size: 0.01, rate: 9,
    maxParticles: 6, space: 'local', velocity: [SPEED, 0, 0], render: sprite('disc', 4),
    subEmitters: [{ trigger: 'death', emitter: 'drip_back' }, { trigger: 'death', emitter: 'drip' }],
  }, () => hidden),
  ...([['drip_back', 0.11, 3, (p: Palette) => bandsAt([[0, p[0], 1]])], ['drip', 0.07, 4, (p: Palette) => bandsAt([[0, p[3], 1], [0.4, p[2], 1]])]] as const).map(
    ([id, size, order, look]) => ({
      ...em({
        id, anchor: 'source', lifetime: 0.26, size, maxParticles: 10, velocity: [0, -0.4, 0], gravity: 7,
        sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.3, 1], [0.8, 1], [0.81, 0.6], [1, 0.5]], render: sprite('disc', order),
      }, only('poison', look)),
      sub: true,
    } as Emitter)),
  // Poison: lobed gas puffs rise off both nodes, darkening as they go.
  ...(['source', 'target'] as const).map((anchor) => em({
    id: `gas_${anchor}`, phase: 'hold', anchor, loop: true, lifetime: [0.4, 0.55], size: [0.24, 0.32], rate: 6, maxParticles: 6,
    speed: [0.2, 0.4], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.6, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [0.7, 1], [0.71, 0.7], [1, 0.55]], render: sprite('puff', 3),
  }, only('poison', (p) => bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.7, p[0], 1]])))),
  // Linger: the tether snaps thin (the full-width part drains into the target); the bolt retracts from the source end.
  // The nodes step down: the light centre goes first, then the disc shrinks in steps and outlives everything.
  ...tether('linger', 'linger', 0.55),
  ...(['source', 'target'] as const).flatMap((anchor) => [
    em({ id: `end_back_${anchor}`, phase: 'linger', anchor, lifetime: 0.44, size: 0.32, sizeOverLifetime: [[0, 1], [0.35, 1], [0.36, 0.8], [0.65, 0.8], [0.66, 0.55], [0.88, 0.55], [0.89, 0.3], [1, 0.3]], render: sprite('disc', 3) }, (p) => bandsAt([[0, p[0], 1]])),
    em({ id: `end_${anchor}`, phase: 'linger', anchor, lifetime: 0.44, size: 0.23, sizeOverLifetime: [[0, 1], [0.35, 1], [0.36, 0.8], [0.65, 0.8], [0.66, 0.55], [0.88, 0.55], [0.89, 0.3], [1, 0.3]], render: sprite('disc', 4) }, (p) => bandsAt([[0, p[2], 1], [0.36, p[1], 1]])),
    em({ id: `end_hi_${anchor}`, phase: 'linger', anchor, lifetime: 0.12, size: 0.11, sizeOverLifetime: [[0, 1], [0.5, 1], [0.51, 0.6], [1, 0.6]], render: sprite('disc', 4) }, (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]])),
  ]),
  // Dissipation: crackle sparks (lightning) or gas (poison) linger on both ends.
  ...(['source', 'target'] as const).flatMap((anchor) => [
    em({
      id: `residue_${anchor}`, phase: 'dissipation', anchor, loop: true, lifetime: [0.1, 0.16], size: [0.12, 0.18], speed: [0.3, 0.8],
      rate: 14, maxParticles: 4, shape: { type: 'sphere', radius: 0.16 }, rotation: [-20, 20], sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0]],
      render: sprite('flash', 4),
    }, only('lightning', (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]))),
    em({
      id: `fume_${anchor}`, phase: 'dissipation', anchor, lifetime: [0.22, 0.3], size: [0.2, 0.28], speed: [0.2, 0.4], maxParticles: 4,
      bursts: [{ time: 0, count: 2 }, { time: 0.06, count: 1 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.7, 0], rotation: [0, 360],
      sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.5, 1], [0.51, 0.65], [1, 0.3]], render: sprite('puff', 3),
    }, only('poison', (p) => bandsAt([[0, p[1], 1], [0.5, p[0], 1]]))),
  ]),
];

const gradients = (el: El) => {
  const p = RAMPS[el];
  return Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(p, el)])) as Record<string, Gradient>;
};
const ELEMENTS = { lightning: { gradients: gradients('lightning') }, poison: { gradients: gradients('poison') } };

export default defineEffect({
  id: 'chain/link',
  style: 'toon',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_A },
    { name: 'travel', start: T_A, end: T_T },
    { name: 'impact', start: T_T, end: T_I },
    { name: 'hold', start: T_I, end: T_H },
    { name: 'linger', start: T_H, end: T_L },
    { name: 'dissipation', start: T_L, end: DURATION },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.lightning.gradients[e.id]! })),
});
