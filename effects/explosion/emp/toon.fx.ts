// explosion/emp, toon: an EMP charge pops up off the ground and bursts in the air (damage intensity): a blue-white flash
// and a hollow sphere of crackling arcs, no fire and no smoke. Anticipation: an outlined puck hops up from the ground,
// its core blinking faster as it climbs while a small jag crackles round it. Impact (at the top of the hop): a
// two-frame flash (a near-white heart and six white rays over a blue disc with a navy edge), then a hollow sphere: a
// thin pale rim on a navy outline ring that pops past full size and wobbles on twos, arc segments snapping round the
// rim and curved tendrils inside it, both re-rolled every other frame; two thin pulse rings race out one after the
// other (each fades over three frames), a flat ring marks the reach on the ground and tapered sparks crackle out.
// Hold: the sphere shrinks while its arcs thin out. Linger: a few last tendrils, and static motes hang and blink as
// they drift down, last to go. Lightning adds big arcs leaping off the sphere; tech adds hex cells drifting off the rim
// and scanlines blinking across it. One look, recoloured per element. Light-background read: every shape is alpha with
// the ramp's darkest stop as its outline or edge band; there is no additive layer. Numbers are art, tuned by eye on
// the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

// Timeline (seconds).
const HOP = 0.22; // anticipation: the puck's hop, ending at its apex
const DURATION = 1.3;
/** The hop: up at RISE m/s against PULL m/s², at its apex after HOP s (about 1 m up). */
const PULL = 42;
const RISE = PULL * HOP;

/** Every-other-frame bursts from `t0` to `t1` (s): the 12 fps crackle. */
const twos = (t0: number, t1: number, count: number) => {
  const out: { time: number; count: number }[] = [];
  for (let t = t0; t <= t1 + 1e-6; t += 1 / 12) out.push({ time: Math.round(t * 1000) / 1000, count });
  return out;
};
/** A blink life: one frame on twos, gone before the next burst. */
const BLINK = 1 / 12 - 0.005;

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  ground_ring: bandsAt([[0, p[2], 0.9], [0.35, p[1], 0.7], [0.7, p[1], 0.4]]),
  kick: bandsAt([[0, p[2], 1], [0.5, p[1], 0.7]]),
  pulse: bandsAt([[0, p[3], 1], [0.35, p[2], 0.85], [0.7, p[1], 0.5]]),
  pulse_b: bandsAt([[0, p[3], 1], [0.35, p[2], 0.85], [0.7, p[1], 0.5]]),
  rim_outline: bandsAt([[0, p[0], 1], [0.75, p[0], 0.7]]),
  rim_outline_b: bandsAt([[0, p[0], 1], [0.75, p[0], 0.7]]),
  rim: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.7]]),
  rim_b: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.7]]),
  arcs_dark: bandsAt([[0, p[1], 1]]),
  arcs: bandsAt([[0, p[4], 1]]),
  tendrils: bandsAt([[0, p[3], 1]]),
  tendrils_dark: bandsAt([[0, p[1], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.5, p[0], 0.9]]),
  flash_mid: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
  flash_rays: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  flash: bandsAt([[0, '#ffffff', 1], [0.45, p[4], 1]]),
  puck_outline: bandsAt([[0, p[0], 1]]),
  puck: bandsAt([[0, p[1], 1]]),
  // the core blinks, faster as it climbs, and is lit when it bursts
  puck_core: bandsAt([[0, p[2], 1], [0.35, p[4], 1], [0.58, p[2], 1], [0.74, p[4], 1]]),
  puck_zap: bandsAt([[0, p[3], 1]]),
  fl_bolts: only(el, ['lightning'], bandsAt([[0, p[3], 1]])),
  fl_hex: only(el, ['tech'], bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 0.8]])),
  fl_scan: only(el, ['tech'], bandsAt([[0, p[2], 1]])),
  motes: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.8]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.lightning!;
/** A sub emitter fired where the puck dies (the burst point). */
const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'target', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o,
});
const sprite = (texture: 'disc' | 'ring_hard' | 'flash' | 'streak', mode: 'billboard' | 'stretched' = 'billboard') =>
  ({ mode, texture, blend: 'alpha' as const, intensity: 1 });
type Turn = number | [number, number];
/** A thin ring in the camera plane (ring mesh in XZ stood up). The `disc` mask thins it to nothing at its seam, so every
 * ring is two copies, the second turned 180 degrees. */
const ringMesh = (inner: number, outer: number, turn: Turn = 0) => ({
  rotation3d: [90, turn, 0] as [number, Turn, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1 },
});
/** A tapered arc in the camera plane (crescent mesh stood up), turned at random: one crackling arc. */
const arcMesh = (radius: number, width: number, arc: number) => ({
  rotation3d: [90, [0, 360], 0] as [number, Turn, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc, segments: 24 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** Sphere pop: past full size, a wobble on twos, then it shrinks away through the hold. */
const RIM: [number, number][] = [[0, 0.25], [0.08, 1.15], [0.16, 0.95], [0.24, 1.04], [0.32, 0.97], [0.42, 1],
  [0.75, 0.85], [1, 0.4]];
const RIM_LIFE = 0.62;
const PULSE: [number, number][] = [[0, 0.35], [0.35, 1.1], [1, 1.55]];
const puckPath = { phase: 'anticipation' as const, anchor: 'target' as const, loop: false, rate: 0, speed: 0,
  bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: HOP, shape: { type: 'point' as const }, space: 'world' as const,
  velocity: [0, RISE, 0] as [number, number, number], gravity: PULL, colorOverLifetime: [] };
const BURST_SUBS = ['motes', 'pulse', 'pulse_b', 'tendrils_dark', 'tendrils', 'rim_outline', 'rim_outline_b', 'rim', 'rim_b',
  'arcs_dark', 'arcs', 'fl_bolts', 'fl_hex', 'fl_scan', 'sparks', 'flash_back', 'flash_mid', 'flash_rays', 'flash']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order (render.order): 0 the ground ring, motes, pulses, tendrils, the sphere rim and its arcs, sparks; 1 the puck;
// 2 the flash and its backing over everything.
const emitters: Emitter[] = [
  {
    // The reach on the ground: a flat hard ring snapping out under the burst, fading over three bands.
    id: 'ground_ring', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, bursts: [{ time: 0.01, count: 1 }],
    maxParticles: 1, lifetime: 0.36, size: 3.4, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.15], [0.3, 0.85], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // The hop's kick: a small flat ring on the ground as the puck leaves.
    id: 'kick', phase: 'anticipation', anchor: 'target', loop: false, rate: 0, speed: 0, bursts: [{ time: 0, count: 1 }],
    maxParticles: 1, lifetime: 0.14, size: 0.9, shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Residue: static motes left hanging where the sphere was, blinking and drifting down; the last to go.
  sub({ id: 'motes', lifetime: [0.6, 0.72], size: [0.07, 0.1], speed: [0.2, 0.5], maxParticles: 10,
    bursts: [{ time: 0.34, count: 8 }], shape: { type: 'sphere', radius: 0.95 }, gravity: 0.8,
    sizeOverLifetime: [[0, 0.3], [0.1, 1.2], [0.25, 1], [0.35, 0.4], [0.45, 1], [0.7, 0.8], [1, 0]],
    render: sprite('disc') }),
  // Two thin pulse rings racing out past the sphere, one after the other; each fades over ~3 frames.
  sub({ id: 'pulse', lifetime: 0.22, size: 1, maxParticles: 3, bursts: [{ time: 0, count: 1 }, { time: 0.13, count: 1 }],
    sizeOverLifetime: PULSE, ...ringMesh(0.98, 1.06) }),
  sub({ id: 'pulse_b', lifetime: 0.22, size: 1, maxParticles: 3, bursts: [{ time: 0, count: 1 }, { time: 0.13, count: 1 }],
    sizeOverLifetime: PULSE, ...ringMesh(0.98, 1.06, 180) }),
  // Tendrils: short curved arcs snapping inside the sphere on twos (a dark set and a bright set), the last few in the
  // linger where it was.
  sub({ id: 'tendrils_dark', lifetime: BLINK, size: [0.8, 1.1], maxParticles: 6,
    bursts: [...twos(0.03, 0.45, 2), ...twos(0.53, 0.86, 1)], shape: { type: 'sphere', radius: 0.55 }, ...arcMesh(0.32, 0.09, 120) }),
  sub({ id: 'tendrils', lifetime: BLINK, size: [0.8, 1.1], maxParticles: 6,
    bursts: [...twos(0.03, 0.45, 2), ...twos(0.53, 0.86, 1)], shape: { type: 'sphere', radius: 0.55 }, ...arcMesh(0.3, 0.06, 110) }),
  // The hollow sphere: a thin pale rim over a navy outline ring.
  sub({ id: 'rim_outline', lifetime: RIM_LIFE, size: 1, sizeOverLifetime: RIM, ...ringMesh(0.97, 1.16) }),
  sub({ id: 'rim_outline_b', lifetime: RIM_LIFE, size: 1, sizeOverLifetime: RIM, ...ringMesh(0.97, 1.16, 180) }),
  sub({ id: 'rim', lifetime: RIM_LIFE, size: 1, sizeOverLifetime: RIM, ...ringMesh(1.0, 1.12) }),
  sub({ id: 'rim_b', lifetime: RIM_LIFE, size: 1, sizeOverLifetime: RIM, ...ringMesh(1.0, 1.12, 180) }),
  // Arcs crawling round the rim on twos (dark arcs outside, bright arcs on it), shrinking with the sphere.
  sub({ id: 'arcs_dark', lifetime: BLINK, size: [0.95, 1.05], maxParticles: 6, bursts: twos(0, 0.5, 2),
    ...arcMesh(1.2, 0.13, 75) }),
  sub({ id: 'arcs', lifetime: BLINK, size: [0.9, 1.02], maxParticles: 8, bursts: twos(0, 0.5, 3),
    ...arcMesh(1.1, 0.1, 60) }),
  // Flavour, lightning: big arcs leaping off the sphere on twos.
  sub({ id: 'fl_bolts', lifetime: BLINK, size: [0.9, 1.1], maxParticles: 4, bursts: twos(0.04, 0.38, 1),
    ...arcMesh(1.45, 0.11, 45) }),
  // Flavour, tech: hex cells drifting off the rim, and scanlines blinking across the sphere.
  sub({ id: 'fl_hex', lifetime: [0.4, 0.55], size: [0.9, 1.2], maxParticles: 10, speed: [0.6, 1.1], bursts: [{ time: 0.05, count: 7 }],
    shape: { type: 'sphere', radius: 0.95 }, rotation3d: [90, [0, 60], 0],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [0.6, 1], [0.8, 0.5], [1, 0.5]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: 0.07, outer: 0.12, segments: 6 }, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  sub({ id: 'fl_scan', lifetime: BLINK, size: [0.05, 0.065], maxParticles: 8, bursts: twos(0.08, 0.5, 2),
    shape: { type: 'sphere', radius: 0.7 }, velocity: [0.05, 0, 0], render: { ...sprite('disc', 'stretched'), stretch: 26 } }),
  // Sparks crackling out of the burst.
  sub({ id: 'sparks', lifetime: [0.2, 0.3], size: [0.26, 0.32], speed: [5, 7], maxParticles: 16, bursts: [{ time: 0, count: 12 }],
    shape: { type: 'sphere', radius: 0.3 }, gravity: 3, sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 } }),
  // The puck: outline disc, body, a blinking core (the carrier), a small jag crackling round it near the top.
  { id: 'puck_outline', ...puckPath, size: 0.46, sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.35, 1], [0.85, 1], [1, 1.25]],
    render: { ...sprite('disc'), order: 1 } },
  { id: 'puck', ...puckPath, size: 0.35, sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.35, 1], [0.85, 1], [1, 1.25]],
    render: { ...sprite('disc'), order: 1 } },
  { id: 'puck_core', ...puckPath, size: 0.18, sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.35, 1], [0.85, 1], [1, 1.4]],
    subEmitters: BURST_SUBS, render: { ...sprite('disc'), order: 1 } },
  { id: 'puck_zap', ...puckPath, size: 0.85, rotation: 20,
    sizeOverLifetime: [[0, 0], [0.55, 0], [0.56, 0.8], [0.7, 0.6], [0.71, 0], [0.8, 0], [0.81, 1], [1, 1.1]],
    render: { ...sprite('flash'), order: 1 } },
  // The flash: a near-white heart and six white rays shooting past a blue disc on a navy backing disc, popping past
  // full size and collapsing in ~3 frames.
  sub({ id: 'flash_back', lifetime: 0.11, size: 2.55, sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [0.6, 0.9], [1, 0.2]],
    render: { ...sprite('disc'), order: 2 } }),
  sub({ id: 'flash_mid', lifetime: 0.1, size: 2.05, sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [0.6, 0.88], [1, 0.15]],
    render: { ...sprite('disc'), order: 2 } }),
  sub({ id: 'flash_rays', lifetime: 0.08, size: 3.0, rotation: 12, sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [0.6, 0.8], [1, 0.1]],
    render: { ...sprite('flash'), order: 2 } }),
  sub({ id: 'flash', lifetime: 0.09, size: 0.95, sizeOverLifetime: [[0, 0.5], [0.3, 1.12], [0.6, 0.85], [1, 0.1]],
    render: { ...sprite('disc'), order: 2 } }),
];

export default defineEffect({
  id: 'explosion/emp',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HOP },
    { name: 'impact', start: HOP, end: 0.42 },
    { name: 'hold', start: 0.42, end: 0.85 },
    { name: 'linger', start: 0.85, end: DURATION },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [{ id: 'blast', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 5], [1, 0.5]], range: 5 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 30, seconds: 0.2 }], hitstop: { seconds: 0.05 } },
});
