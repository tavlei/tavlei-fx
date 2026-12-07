// muzzle/plasma, toon, lightning (and tech): the firing flash of a plasma gun at the barrel (basic intensity), pointing at
// `to`. No smoke. Very short. Charge (frame 1): a small bright plasma bead already sits at the muzzle. Burst (frames
// 2-4, the peak): the bead swells into a lobed plasma flash (indigo outline, pale-blue body, a four-point white heart
// pushed forward off its centre) and a long banded plasma flare, the largest shape, tapers forward out of it to a point;
// hot streaks shoot forward, with short crackle rays snapping out round the flash.
// Falloff: the heart goes first, the flare next, then the flash shrinks out over three frames; an outlined plasma ring is
// thrown forward and shrinks out, and crackle sparks spit out and step down in value. Tech swaps
// the ramp for the tech one (cyan body on a deep-blue outline). Light-background read: every shape is alpha with the
// ramp's second stop as its outline; the only additive layer is a small low glow. Numbers are art, tuned by eye on the
// factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Emitters are aimed (local +X points at `to`, so "forward" is +X), except the round orb. */
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', aim: true, space: 'local', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, ...o,
});

/** Core pop: a bead at birth (frame 1), past full size at the peak (frames 3-4), then it shrinks to nothing over three
 * frames (no alpha fade, no lingering disc). */
const CORE_POP: [number, number][] = [[0, 0.35], [0.2, 1.15], [0.4, 1], [0.65, 0.55], [1, 0]];
/** Core bands, back to front: [id, texture, size, life, rotation, forward drift m/s, colours]. A lobed puff outline and
 * body (one rotation, so the outline rings every lobe) and a four-point white-hot heart that drifts forward off the
 * centre toward the barrel direction: a lobed flash, not a bullseye. */
const CORE: [string, 'puff' | 'star', number, number, number, number, (p: Palette) => Gradient][] = [
  ['core_o', 'puff', 0.86, 0.24, 17, 0, (p) => bandsAt([[0, p[1], 1]])],
  ['core', 'puff', 0.72, 0.24, 17, 0.4, (p) => bandsAt([[0, p[3], 1], [0.3, p[2], 1]])],
  ['heart', 'star', 0.5, 0.17, 0, 1.6, (p) => bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]])],
];
/** Flare bands: a streak billboard turned round, so its round end sits in the orb and its point leads forward. */
const DROP: [string, number, (p: Palette) => Gradient][] = [
  ['drop_o', 3.4, (p) => bandsAt([[0, p[1], 1]])],
  ['drop', 3.05, (p) => bandsAt([[0, p[2], 1]])],
  ['drop_c', 1.7, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1]])],
];
/** Crackle rays: [angle degrees from forward, length]. */
const RAYS: [number, number][] = [[18, 1.5], [-22, 1.35], [44, 1.0], [-48, 0.95]];
const RAY_V = 3;
const RAY_W = { o: 0.36, c: 0.22 } as const;

const build = (p: Palette): Emitter[] => [
  // Low glow at the muzzle: additive, small, one beat.
  em({
    id: 'glow', lifetime: 0.16, size: 1.0,
    colorOverLifetime: [{ t: 0, color: p[2], a: 0.1 }, { t: 1, color: p[1], a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Plasma ring thrown forward along the firing line: an outlined thin ring on the barrel axis (an ellipse).
  // It steps down in value and shrinks out over its last frames (no alpha fade, no one-frame vanish).
  ...([['ring_o', 0.72, (q: Palette) => bandsAt([[0, q[1], 1]])],
    ['ring', 0.82, (q: Palette) => bandsAt([[0, q[3], 1], [0.25, q[2], 1], [0.6, q[1], 1]])]] as const)
    .map(([id, inner, c]) => em({
      id, lifetime: 0.26, size: 0.55, bursts: [{ time: 0.07, count: 1 }], velocity: [3.4, 0, 0],
      rotation3d: [0, 25, 90],
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: 5 },
      colorOverLifetime: c(p),
      sizeOverLifetime: [[0, 0.4], [0.3, 1], [0.6, 1.2], [1, 0]],
      render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer: 1, segments: 40 }, texture: 'disc', blend: 'alpha',
        intensity: 1, cull: 'none', order: 1 },
    })),
  // Crackle sparks: stars spit forward and out, stepping down in value (they end on the outline blue, so they read on
  // light ground too).
  em({
    id: 'sparks', maxParticles: 10, lifetime: [0.2, 0.26], size: [0.2, 0.26], speed: [4, 6],
    bursts: [{ time: 0.06, count: 5 }, { time: 0.1, count: 4 }], shape: { type: 'cone', angle: 65, radius: 0.15 },
    velocity: [2.5, 0, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.45, p[2], 1], [0.7, p[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  }),
  // Peak streaks: short hot energy streaks shot forward out of the burst on the peak frames.
  // Drawn under the orb (order 3), so they leave from behind it and never mark the orb face.
  em({
    id: 'streaks', maxParticles: 6, lifetime: [0.09, 0.13], size: [0.1, 0.13], speed: [4.5, 6.5],
    bursts: [{ time: 0.035, count: 5 }], shape: { type: 'cone', angle: 30, radius: 0.15 }, velocity: [3, 0, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  }),
  // Crackle rays: three short pointed blades snap out of the orb (outline under a pale core), gone in three frames.
  ...RAYS.flatMap(([deg, len], i) => (['o', 'c'] as const).map((band) => {
    const a = (deg * Math.PI) / 180;
    return em({
      id: `ray${i}${band}`, lifetime: 0.08, size: RAY_W[band], bursts: [{ time: 0.04, count: 1 }],
      velocity: [-Math.cos(a) * RAY_V, -Math.sin(a) * RAY_V, 0],
      colorOverLifetime: band === 'o' ? bandsAt([[0, p[1], 1]]) : bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1], [0.6, 0.85], [1, 0.3]],
      render: { mode: 'stretched', stretch: +((len - RAY_W[band]) / RAY_V).toFixed(4), texture: 'star', blend: 'alpha',
        intensity: 1, order: band === 'o' ? 2 : 3 },
    });
  })),
  // Flare: a long banded plasma flare tapering forward from the orb to a point, ~3 frames.
  ...DROP.map(([id, size, c]) => em({
    id, lifetime: 0.17, size, bursts: [{ time: 0.03, count: 1 }], velocity: [8, 0, 0], rotation: 180,
    colorOverLifetime: c(p), sizeOverLifetime: [[0, 0.3], [0.35, 1.1], [0.65, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 4 },
  })),
  // Core: a bead on frame 1, a lobed flash at the peak, then it shrinks out over three frames.
  ...CORE.map(([id, texture, size, life, rot, drift, c]) => em({
    id, lifetime: life, size, rotation: rot, velocity: [drift, 0, 0],
    colorOverLifetime: c(p), sizeOverLifetime: CORE_POP,
    render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order: 5 },
  })),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'muzzle/plasma',
  style: 'toon',
  taxonomy: { role: 'muzzle', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.41,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.12 },
    { name: 'dissipation', start: 0.12, end: 0.41 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, { gradients: grads(p) }])),
  emitters: build(RAMPS.lightning!).map((e) => ({ ...e, phase: 'impact' })),
});
