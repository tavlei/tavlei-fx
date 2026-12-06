// sky_strike/barrage, toon (fire, arcane, ice): a rain of bolts onto a marked area (ultimate). Telegraph: a thin
// outlined edge ring marks the zone (no fill; it fades out over f7-f9) while thin rings sweep out from the centre to the edge like a
// countdown (no filled plate; the rim stays below the hits in value); travel: about a dozen tapered bolts drop out of
// the sky one after another, and a second wave follows; impact: each bolt lands at its own spot inside the ring with a
// four-point flash, a flat shock ring and lobed puffs of its own size (sub emitters on the bolt's death, so every
// splash sits where its bolt hit), the hits running from the first wave into the second, while the ring flashes once;
// linger: a greyed spiky scorch, rising embers and greyed smoke; dissipation: the smoke shrinks out last.
// The bolts are ballistic: thrown up from the target with a random spread in the ground plane (circle shape), hidden
// until the apex, then falling back; every bolt's life is exactly its flight time, so it dies on the ground. Elevated
// rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'target', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

/** Bolt flight: thrown up at V0 and pulled back by G, so it lands 2 * V0 / G = 1 s later, at the end of its LIFE. Visible
 * from HIDE (life fraction, a little after the apex at 0.5). */
const V0 = 8;
const G = 16;
const LIFE = (2 * V0) / G;
const HIDE = 0.55;
/** Bolt launch times in the telegraph phase (s): uneven, so the hits come as a ragged barrage. */
const LAUNCH = [0.08, 0.15, 0.2, 0.28, 0.33, 0.4, 0.45, 0.5, 0.56];
const MARK = 3.1;
/** The telegraph marks live past the hits and fade out over the last third of their life (f7-f9). */
const MARK_LIFE = 2.2;
/** Second wave, launched in the travel phase (s from its start), so the hits run on through the impact phase. */
const LAUNCH2 = [0.06, 0.14, 0.2, 0.28];
/** Telegraph sweeps: rings that run out from the centre to the edge, one after another. */
const SWEEPS = [0, 0.2, 0.4];
/** Thin flat rings are ring meshes (they lie in the ground plane) filled with a held full-alpha cell of `disc`;
 * `ring_hard` has a fixed thickness, which turns a ring this size into a heavy plate rim. Radii in metres. */
const SOLID = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const flatRing = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
});
/** Halfway from `a` to `b` in sRGB: smoke stays duller than the hits. */
function mix(a: string, b: string): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round((h(a, i) + h(b, i)) / 2).toString(16).padStart(2, '0')).join('');
}
const GREY = '#6e6a74';
/** Outro smoke greys toward a light grey, so it stays light on the light background too. */
const ASH = '#a9a5ae';

/** Telegraph alpha: in quickly, held, then faded smoothly over the last third of the mark's life. */
const markFade = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.03, color, a }, { t: 0.7, color, a }, { t: 0.82, color, a: a * 0.55 }, { t: 0.93, color, a: a * 0.2 },
  { t: 1, color, a: 0 },
];

const look = (p: Palette): Record<string, Gradient> => ({
  mark_sweep: bandsAt([[0, p[2], 0], [0.1, p[2], 0.9], [0.6, p[3], 1], [0.9, p[3], 0.5]]),
  mark_edge_back: markFade(p[1], 0.7),
  mark_edge: markFade(p[2], 1),
  scorch: bandsAt([[0, mix(p[0], GREY), 0.5], [0.6, mix(p[0], GREY), 0.32], [0.85, mix(p[0], GREY), 0.15]]),
  bolts: bandsAt([[0, p[3], 0], [HIDE, p[3], 1], [0.55, p[2], 1]]),
  bolt_cores: bandsAt([[0, p[4], 0], [HIDE, p[4], 1], [0.55, p[3], 1]]),
  bolts2: bandsAt([[0, p[3], 0], [HIDE, p[3], 1], [0.55, p[2], 1]]),
  bolt_cores2: bandsAt([[0, p[4], 0], [HIDE, p[4], 1], [0.55, p[3], 1]]),
  splash_ring: bandsAt([[0, p[3], 1], [0.4, p[2], 0.8], [0.75, p[1], 0.4]]),
  splash_puffs: bandsAt([[0, p[2], 1], [0.4, p[1], 1]]),
  splash_flash_back: bandsAt([[0, p[1], 1]]),
  splash_flash: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
  hit_ring: bandsAt([[0, p[2], 0.9], [0.3, p[2], 0.6], [0.7, p[1], 0.35]]),
  smoke: bandsAt([[0, mix(mix(p[2], ASH), ASH), 1], [0.6, mix(mix(p[1], ASH), ASH), 1]]),
  embers: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.7]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

const bolt = {
  space: 'world' as const, velocity: [0, V0, 0] as [number, number, number], gravity: G, lifetime: LIFE,
  speed: [0.2, 1.15] as [number, number], shape: { type: 'circle' as const, radius: 0.05 }, maxParticles: 12,
  bursts: LAUNCH.map((time, i) => ({ time, count: i % 3 === 1 ? 2 : 1 })),
};

// Draw order (one order, emitter order): ground marks, scorch, splashes, bolts, flashes, smoke and embers on top.
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Telegraph: the area, a fill growing from the centre, a dark-backed edge ring; they hold until the barrage ends.
  // Sweeps: thin rings running out from the centre to the edge, one after another, like a countdown.
  em({
    id: 'mark_sweep', phase: 'telegraph', lifetime: 0.55, size: 1, textureSheet: SOLID, maxParticles: 3,
    bursts: SWEEPS.map((time) => ({ time, count: 1 })),
    sizeOverLifetime: [[0, 0.05], [0.6, 0.75], [1, 1]],
    render: flatRing((MARK / 2) * 0.93, (MARK / 2) * 0.97),
  }),
  em({
    id: 'mark_edge_back', phase: 'telegraph', lifetime: MARK_LIFE, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.9], [0.05, 1], [1, 1]],
    render: flatRing((MARK / 2) * 0.965, (MARK / 2) * 1.025),
  }),
  em({
    id: 'mark_edge', phase: 'telegraph', lifetime: MARK_LIFE, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.9], [0.05, 1], [1, 1]],
    render: flatRing((MARK / 2) * 0.977, (MARK / 2) * 1.013),
  }),
  // Linger: a spiky scorch over the area, fading in steps.
  em({
    id: 'scorch', phase: 'linger', lifetime: 1.05, size: MARK * 0.9, rotation: 15,
    sizeOverLifetime: [[0, 0.8], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // Splashes: spawned where each bolt dies on the ground.
  em({
    id: 'splash_ring', sub: true, space: 'world', lifetime: [0.28, 0.36], size: [1.05, 1.5], bursts: [{ time: 0, count: 1 }], maxParticles: 16,
    sizeOverLifetime: [[0, 0.15], [0.3, 0.75], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'splash_puffs', sub: true, space: 'world', lifetime: [0.4, 0.5], size: [0.34, 0.42], maxParticles: 40,
    bursts: [{ time: 0, count: 3 }], speed: [0.6, 1.1], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.9, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // Bolts: a tapered streak (head leading down) with a pale core streak.
  em({
    id: 'bolts', phase: 'telegraph', size: 0.42, ...bolt,
    subEmitters: [
      { trigger: 'death', emitter: 'splash_ring' },
      { trigger: 'death', emitter: 'splash_puffs' },
      { trigger: 'death', emitter: 'splash_flash_back' },
      { trigger: 'death', emitter: 'splash_flash' },
    ],
    sizeOverLifetime: [[0, 0], [HIDE - 0.01, 0], [HIDE, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'bolt_cores', phase: 'telegraph', size: 0.2, ...bolt,
    sizeOverLifetime: [[0, 0], [HIDE - 0.01, 0], [HIDE, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Second wave from the travel phase: the same bolts, later, so the hits keep coming through the impact phase.
  em({
    id: 'bolts2', phase: 'travel', size: 0.42, ...bolt, bursts: LAUNCH2.map((time) => ({ time, count: 1 })),
    subEmitters: [
      { trigger: 'death', emitter: 'splash_ring' },
      { trigger: 'death', emitter: 'splash_puffs' },
      { trigger: 'death', emitter: 'splash_flash_back' },
      { trigger: 'death', emitter: 'splash_flash' },
    ],
    sizeOverLifetime: [[0, 0], [HIDE - 0.01, 0], [HIDE, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'bolt_cores2', phase: 'travel', size: 0.2, ...bolt, bursts: LAUNCH2.map((time) => ({ time, count: 1 })),
    sizeOverLifetime: [[0, 0], [HIDE - 0.01, 0], [HIDE, 1], [1, 1]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'splash_flash_back', sub: true, space: 'world', lifetime: 0.12, size: [0.95, 1.25], maxParticles: 16,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'splash_flash', sub: true, space: 'world', lifetime: 0.12, size: [0.7, 0.92], maxParticles: 16,
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Impact: the edge ring flashes once as the first bolt lands.
  em({
    id: 'hit_ring', phase: 'impact', lifetime: 0.3, size: 1, textureSheet: SOLID,
    sizeOverLifetime: [[0, 0.98], [0.3, 1.04], [1, 1.08]],
    render: flatRing((MARK / 2) * 0.97, (MARK / 2) * 1.03),
  }),
  // Linger: smoke rising off the area (opaque flat bands, shrinking out), embers drifting up.
  em({
    id: 'smoke', phase: 'linger', lifetime: [0.85, 1.05], size: [0.8, 1.05], maxParticles: 10, speed: [0.1, 0.3],
    rotation: [0, 360], bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 1.1 }, space: 'world', velocity: [0, 0.9, 0],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.05], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'embers', phase: 'linger', lifetime: [0.7, 0.95], size: [0.1, 0.14], maxParticles: 14, speed: [0.2, 0.5],
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 1.2 }, space: 'world', velocity: [0, 1.2, 0], rotation: [-30, 30],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

export default defineEffect({
  id: 'sky_strike/barrage',
  style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: 3,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.6 },
    { name: 'travel', start: 0.6, end: 1.1 },
    { name: 'impact', start: 1.1, end: 1.85 },
    { name: 'linger', start: 1.85, end: 2.45 },
    { name: 'dissipation', start: 2.45, end: 3 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.18, frequency: 22, seconds: 0.7 }] },
});
