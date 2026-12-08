// chain/link, toon (lightning, poison; damage): one link of a chain, a thin tether that locks two targets together and
// pulses. Anticipation: a banded orb charges on the source with a pop. Travel: a bright head shoots across, the tether
// streaming in behind it. Impact: a star pop on a dark backing star, a hard ring and sparks on the target, and a smaller
// pop on the source (both ends lock on). Hold: a thin banded tether (dark outline, saturated body, near-white core) with
// a banded node on each end; three times it pulses together: the whole tether swells at once (stepped widths) while
// both nodes pop a star and a ring. Between pulses the element moves on it: lightning crackles (zig blades turned
// every way flicker across the line, tiny flash stars along it); poison bubbles ride across and pop, drops fall
// off it and gas puffs rise off both nodes. Linger: the tether snaps thin; dissipation: it is gone, sparks or gas
// linger on the ends. Element-only layers are drawn at alpha 0 for the other element (elements change gradients only).
// Alpha-blended flat bands with a dark outline throughout, so it reads on dark and light. Numbers are art, by eye.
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

const SPAN = 2; // rig from/to distance (m)
const SPEED = 13; // tether stream speed (m/s)
const REACH = SPAN / SPEED; // the life that carries a stream particle from source to target

const T_A = 0.12;
const T_T = T_A + REACH;
const T_I = T_T + 0.14;
const T_H = 1.12;
const T_L = 1.2;
const DURATION = 1.4;
/** Pulse times inside the hold phase. */
const PULSES = [0.06, 0.3, 0.55];

function em(o: Pick<Emitter, 'id' | 'anchor' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: Look): Emitter {
  LOOKS[o.id] = look;
  return {
    loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'flash' | 'star' | 'ring_hard' | 'puff' | 'streak';
const sprite = (texture: Tex, order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const streaked = (texture: Tex, stretch: number, order: number) => ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1, order });

/** A stream along the tether: aimed, local space, from source to target. */
const stream = (id: string, phase: Emitter['phase'], size: number, order: number, look: Look, o: Partial<Emitter> = {}): Emitter =>
  em({
    id, phase, anchor: 'source', aim: true, loop: true, maxParticles: 40, lifetime: REACH, size, rate: 200,
    space: 'local', velocity: [SPEED, 0, 0], render: streaked('disc', 0.022, order), ...o,
  }, look);

/** Tether bands: outline, body, core. Lightning's core flickers on twos between its two lightest bands. */
const TETHER: [string, number, number, Look][] = [
  ['outline', 0.22, 0, (p) => bandsAt([[0, p[0], 1]])],
  ['body', 0.145, 1, (p) => bandsAt([[0, p[2], 1]])],
  ['core', 0.06, 2, (p, el) => (el === 'lightning' ? bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.6, p[4], 1]]) : bandsAt([[0, p[4], 1]]))],
];
const tether = (phase: Emitter['phase'], suffix: string, scale = 1): Emitter[] =>
  TETHER.map(([id, size, order, look]) => stream(`${id}_${suffix}`, phase, size * scale, order, look));

/** Pulse swell: one stretched bar per band, head on the target and its tail back on the source (length = size +
 * speed * stretch at a crawl), so the whole tether swells at once. Stepped widths: pop wide, hold, step down. */
const SWELL: [string, number, number, Look][] = [
  ['swell_back', 0.32, 0, (p) => bandsAt([[0, p[0], 1]])],
  ['swell', 0.22, 1, (p) => bandsAt([[0, p[3], 1], [0.35, p[2], 1]])],
  ['swell_core', 0.09, 2, (p) => bandsAt([[0, '#ffffff', 1], [0.35, p[4], 1]])],
];
const swell = SWELL.map(([id, size, order, look]) =>
  em({
    id, phase: 'hold', anchor: 'target', aim: true, lifetime: 0.15, size, maxParticles: 2, space: 'local',
    velocity: [0.1, 0, 0], bursts: PULSES.map((time) => ({ time, count: 1 })),
    sizeOverLifetime: [[0, 1.3], [0.25, 1.3], [0.26, 1], [0.6, 1], [0.61, 0.62], [1, 0.62]],
    render: streaked('disc', (SPAN - size * 0.6) / 0.1, order),
  }, look));

/** Node pops on both ends with each pulse: a dark backing star, a light star, a hard ring. */
const pops = (['source', 'target'] as const).flatMap((anchor): Emitter[] => {
  const s = anchor === 'target' ? 1 : 0.85;
  const at = { phase: 'hold' as const, anchor, maxParticles: 2, bursts: PULSES.map((time) => ({ time, count: 1 })), rotation: [0, 40] as [number, number] };
  return [
    em({ id: `pop_back_${anchor}`, ...at, lifetime: 0.14, size: 0.7 * s, sizeOverLifetime: [[0, 0.5], [0.2, 1.25], [0.5, 1], [0.51, 0.7], [1, 0.5]], render: sprite('flash', 3) }, (p) => bandsAt([[0, p[1], 1]])),
    em({ id: `pop_${anchor}`, ...at, lifetime: 0.14, size: 0.52 * s, sizeOverLifetime: [[0, 0.5], [0.2, 1.25], [0.5, 1], [0.51, 0.7], [1, 0.5]], render: sprite('flash', 4) }, (p) => bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.6, p[3], 1]])),
    em({ id: `ring_${anchor}`, ...at, rotation: undefined, lifetime: 0.2, size: 0.95 * s, sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1.05]], render: sprite('ring_hard', 3) }, (p) => bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, p[1], 1]])),
  ];
});

/** Held nodes on both ends: a banded disc, renewed steadily so it never blinks. */
const nodes = (['source', 'target'] as const).flatMap((anchor): Emitter[] =>
  ([['node_back', 0.36, 3, (p: Palette) => bandsAt([[0, p[0], 1]])], ['node', 0.27, 4, (p: Palette) => bandsAt([[0, p[2], 1]])], ['node_hi', 0.13, 4, (p: Palette) => bandsAt([[0, p[4], 1]])]] as const).map(
    ([id, size, order, look]) => em({
      id: `${id}_${anchor}`, phase: 'hold', anchor, loop: true, lifetime: 0.3, size, rate: 5, space: 'local',
      sizeOverLifetime: [[0, 0.9], [0.5, 1.06], [1, 0.9]], render: sprite('disc', order),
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
  // Travel: a bright head shoots across, the tether streaming in behind it.
  em({ id: 'shot_back', phase: 'travel', anchor: 'source', aim: true, lifetime: REACH, size: 0.5, space: 'local', velocity: [SPEED, 0, 0], render: streaked('streak', 0.05, 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'shot', phase: 'travel', anchor: 'source', aim: true, lifetime: REACH, size: 0.36, space: 'local', velocity: [SPEED, 0, 0], render: streaked('streak', 0.045, 4) }, (p) => bandsAt([[0, p[4], 1]])),
  ...tether('travel', 'travel'),
  // Impact: the tether locks on: a star pop on a dark backing star, a hard ring and sparks on the target; a smaller
  // pop on the source.
  ...tether('impact', 'impact'),
  em({ id: 'hit_back', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 1.0, rotation: [12, 12], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 1], [0.61, 0.7], [1, 0.6]], render: sprite('flash', 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'hit', phase: 'impact', anchor: 'target', lifetime: 0.14, size: 0.78, rotation: [12, 12], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [0.6, 1], [0.61, 0.7], [1, 0.6]], render: sprite('flash', 4) }, (p) => bandsAt([[0, '#ffffff', 1], [0.3, p[4], 1], [0.65, p[3], 1]])),
  em({ id: 'hit_ring', phase: 'impact', anchor: 'target', lifetime: 0.24, size: 1.25, sizeOverLifetime: [[0, 0.25], [0.35, 0.9], [1, 1.1]], render: sprite('ring_hard', 3) }, (p) => bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.55, p[1], 1]])),
  em({ id: 'lock_back', phase: 'impact', anchor: 'source', lifetime: 0.12, size: 0.62, rotation: [-10, -10], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.6]], render: sprite('flash', 3) }, (p) => bandsAt([[0, p[1], 1]])),
  em({ id: 'lock', phase: 'impact', anchor: 'source', lifetime: 0.12, size: 0.46, rotation: [-10, -10], sizeOverLifetime: [[0, 0.5], [0.25, 1.2], [1, 0.6]], render: sprite('flash', 4) }, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1]])),
  em({
    id: 'sparks', phase: 'impact', anchor: 'target', lifetime: [0.16, 0.26], size: [0.05, 0.075], speed: [2.4, 4], maxParticles: 12,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.05 }, gravity: 6, sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: streaked('disc', 0.035, 4),
  }, (p, el) => (el === 'poison' ? bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]))),
  // Hold: the tether, nodes on both ends, and the pulses that swell it all at once.
  ...tether('hold', 'hold'),
  ...nodes,
  ...swell,
  ...pops,
  // Lightning: zig blades (flat streaks riding the line, each turned a random way, flickering in and out in steps)
  // crackle across it, tiny flash stars flicker along it, and zaps spit off the target with each pulse.
  ...([['zig_a', [0.36, 0.52], 3, 40, (p: Palette) => bandsAt([[0, p[2], 1], [0.5, p[1], 1]])], ['zig_b', [0.26, 0.4], 4, 36, (p: Palette) => bandsAt([[0, p[3], 1], [0.5, p[4], 1]])]] as const).map(
    ([id, size, order, rate, look]) => em({
      id, phase: 'hold', anchor: 'source', aim: true, loop: true, lifetime: [0.03, 0.15], size: [size[0], size[1]], rate, maxParticles: 10,
      space: 'local', velocity: [SPEED, 0, 0], shape: { type: 'sphere', radius: 0.03 }, rotation: [-55, 55],
      sizeOverLifetime: [[0, 0.6], [0.2, 1.15], [0.5, 1], [0.51, 0.7], [1, 0.6]], render: sprite('streak', order),
    }, only('lightning', look))),
  em({
    id: 'crackle', phase: 'hold', anchor: 'source', aim: true, loop: true, lifetime: [0.06, 0.24], size: [0.16, 0.24], rate: 22,
    maxParticles: 8, space: 'local', velocity: [SPEED * 0.6, 0, 0], rotation: [0, 90],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.2], [0.45, 0.8], [0.46, 1.05], [0.75, 0.6], [1, 0.3]], render: sprite('flash', 4),
  }, only('lightning', (p) => bandsAt([[0, p[4], 1], [0.5, p[3], 1]]))),
  em({
    id: 'zaps', phase: 'hold', anchor: 'target', lifetime: [0.12, 0.2], size: [0.045, 0.065], speed: [2, 3.4], maxParticles: 16,
    bursts: PULSES.map((time) => ({ time, count: 5 })), shape: { type: 'sphere', radius: 0.05 }, gravity: 5,
    sizeOverLifetime: [[0, 1], [1, 0.35]], render: streaked('disc', 0.035, 4),
  }, only('lightning', (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]))),
  // Poison: bubbles ride across the tether and pop on the target (a dark rim under a light fill, same path).
  ...([['bub_back', 0.21, 3, (p: Palette) => bandsAt([[0, p[0], 1]])], ['bub', 0.15, 4, (p: Palette) => bandsAt([[0, p[3], 1]])]] as const).map(
    ([id, size, order, look]) => em({
      id, phase: 'hold', anchor: 'source', aim: true, lifetime: REACH * 4, size, maxParticles: 6, space: 'local',
      velocity: [SPEED / 4, 0, 0], bursts: [0, 0.1, 0.2, 0.3].map((time) => ({ time, count: 1 })),
      sizeOverLifetime: [[0, 0.4], [0.1, 1.15], [0.2, 1], [0.8, 1], [0.92, 1.35], [0.93, 0], [1, 0]], render: sprite('disc', order),
    }, only('poison', look))),
  // Poison: hidden carriers ride the tether and die at random points on it, each dropping a drip that falls.
  em({
    id: 'drip_carrier', phase: 'hold', anchor: 'source', aim: true, loop: true, lifetime: [0.04, 0.15], size: 0.01, rate: 9,
    maxParticles: 6, space: 'local', velocity: [SPEED, 0, 0], render: sprite('disc', 4),
    subEmitters: [{ trigger: 'death', emitter: 'drip_back' }, { trigger: 'death', emitter: 'drip' }],
  }, () => hidden),
  ...([['drip_back', 0.11, 3, (p: Palette) => bandsAt([[0, p[0], 1]])], ['drip', 0.07, 4, (p: Palette) => bandsAt([[0, p[3], 1], [0.4, p[2], 1]])]] as const).map(
    ([id, size, order, look]) => ({
      ...em({
        id, anchor: 'source', lifetime: 0.26, size, maxParticles: 10, velocity: [0, -0.4, 0], gravity: 7,
        sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.3, 1], [0.8, 1], [0.81, 0.6], [1, 0.5]], render: streaked('disc', 0.035, order),
      }, only('poison', look)),
      sub: true,
    } as Emitter)),
  // Poison: lobed gas puffs rise off both nodes, darkening as they go.
  ...(['source', 'target'] as const).map((anchor) => em({
    id: `gas_${anchor}`, phase: 'hold', anchor, loop: true, lifetime: [0.4, 0.55], size: [0.26, 0.36], rate: 6, maxParticles: 6,
    speed: [0.2, 0.4], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 0.6, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.3, 1], [0.7, 1], [0.71, 0.7], [1, 0.55]], render: sprite('puff', 3),
  }, only('poison', (p) => bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.7, p[0], 1]])))),
  // Linger: the tether snaps thin and the nodes shrink.
  ...tether('linger', 'linger', 0.5),
  ...(['source', 'target'] as const).flatMap((anchor) => [
    em({ id: `end_back_${anchor}`, phase: 'linger', anchor, lifetime: 0.27, size: 0.3, sizeOverLifetime: [[0, 1], [0.3, 1], [0.31, 0.75], [0.65, 0.75], [0.66, 0.55], [1, 0.5]], render: sprite('disc', 3) }, (p) => bandsAt([[0, p[0], 1]])),
    em({ id: `end_${anchor}`, phase: 'linger', anchor, lifetime: 0.27, size: 0.21, sizeOverLifetime: [[0, 1], [0.3, 1], [0.31, 0.75], [0.65, 0.75], [0.66, 0.55], [1, 0.5]], render: sprite('disc', 4) }, (p) => bandsAt([[0, p[2], 1], [0.5, p[1], 1]])),
  ]),
  // Dissipation: crackle sparks (lightning) or gas (poison) linger on both ends.
  ...(['source', 'target'] as const).flatMap((anchor) => [
    em({
      id: `residue_${anchor}`, phase: 'dissipation', anchor, loop: true, lifetime: [0.1, 0.16], size: [0.14, 0.22], speed: [0.3, 0.8],
      rate: 20, maxParticles: 5, shape: { type: 'sphere', radius: 0.16 }, rotation: [-20, 20], sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0]],
      render: sprite('flash', 4),
    }, only('lightning', (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]))),
    em({
      id: `fume_${anchor}`, phase: 'dissipation', anchor, lifetime: [0.22, 0.3], size: [0.22, 0.3], speed: [0.2, 0.4], maxParticles: 4,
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
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: ELEMENTS,
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.lightning.gradients[e.id]! })),
});
