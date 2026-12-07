// explosion/concussion, toon: a blast with no fire (damage intensity), wind and neutral. Anticipation: a small
// outlined pressure bead darts up off the ground and squeezes in. Impact (fired where the bead stops): a pure-white
// star flash over a darker backing star for two frames, then the pressure core: a cream-white disc in a dark outline
// that pops past full size and shrinks away (the brightest value of the effect). At the same beat a fat shock ring snaps
// out flat along the ground (a light band with a dark outline band outside it), stepping down in alpha over a few
// frames: the blast's reach. Clean streaks (wind) / sparks (neutral) fly out of the core. Hold and linger: a dust
// skirt of lobed puffs rolls out flat along the ground behind the ring, and a few dust puffs hang over the blast point;
// every puff has a dark outline shell and shrinks away instead of fading. The dust outlives everything else.
// Light-background read: alpha-blended flat bands, every light body inside a dark shell. Numbers are art, tuned by eye
// on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light; dust pair (fill, shade) and its outline shell per element. */
const RAMPS: Record<string, { p: Palette; dust: readonly [string, string]; shell: string }> = {
  wind: { p: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'], dust: ['#a3c7c5', '#77a3a2'], shell: '#1f3d3f' },
  neutral: { p: ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'], dust: ['#7b8fa9', '#5c6e88'], shell: '#141a24' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const look = ({ p, dust, shell }: (typeof RAMPS)[string]): Record<string, Gradient> => ({
  bead_o: bandsAt([[0, p[0], 1]]),
  bead: bandsAt([[0, p[3], 1]]),
  ring_o: bandsAt([[0, p[0], 1], [0.45, p[0], 0.75], [0.7, p[0], 0.45], [0.88, p[0], 0.2]]),
  ring: bandsAt([[0, p[3], 1], [0.45, p[2], 0.85], [0.7, p[2], 0.5], [0.88, p[2], 0.25]]),
  skirt_o: bandsAt([[0, shell, 1]]),
  skirt: bandsAt([[0, p[3], 1], [0.12, dust[0], 1], [0.55, dust[1], 1]]),
  hang_o: bandsAt([[0, shell, 1]]),
  hang: bandsAt([[0, p[3], 1], [0.1, dust[0], 1], [0.5, dust[1], 1]]),
  core_o: bandsAt([[0, p[0], 1]]),
  core: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
  streaks: bandsAt([[0, p[4], 1], [0.25, p[2], 1], [0.6, p[1], 1]]),
  flash_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  flash: bandsAt([[0, p[4], 1], [0.4, p[3], 1]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, look(r)]));
const BASE = ELEMENTS.wind!;
const baseId = (id: string) => id.replace(/_\d+$/, '');
const one = { loop: false, rate: 0, speed: 0, maxParticles: 1, shape: { type: 'point' }, space: 'world' } as const;

/** The pressure bead darts up to the blast point and fires the impact layers where it stops. */
const LIFT = 0.08;
const H = 0.6;
const BEAD_V = carry([0, H, 0], LIFT);
const BEAD_SIZE: [number, number][] = [[0, 0.5], [0.5, 1], [1, 0.55]];

/** Flat fan: one emitter per horizontal direction, fixed path (no random spread) so shell and puff stay together. */
const fan = (e: Emitter, n: number, v: number, turn = 0): Emitter[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [vx, vy, vz] = e.velocity ?? [0, 0, 0];
    const jitter = 1 + 0.12 * Math.sin(i * 2.7 + turn);
    return { ...e, id: `${e.id}_${i}`, rotation: (i * 67) % 360, velocity: [vx + Math.cos(a) * v * jitter, vy, vz + Math.sin(a) * v * jitter] as Vec3 };
  });

/** Dust: pops out over-size, rolls and swells, then shrinks to nothing (toon dissipation). */
const SKIRT: [number, number][] = [[0, 0.3], [0.1, 1.05], [0.5, 1.15], [0.8, 0.95], [1, 0]];
const HANG: [number, number][] = [[0, 0], [0.15, 0.4], [0.35, 1], [0.75, 1.1], [1, 0]];
const SKIRT_N = 14;
const skirt = (shell: boolean): Emitter[] =>
  fan({
    id: shell ? 'skirt_o' : 'skirt', phase: 'impact', anchor: 'target', ...one,
    lifetime: 1.3, size: shell ? 0.5 * 1.2 : 0.5, bursts: [{ time: 0.02, count: 1 }],
    velocity: [0, 0.14, 0], colorOverLifetime: [], sizeOverLifetime: SKIRT,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, ...(shell ? { order: -1 } : {}) },
  }, SKIRT_N, 1.1);
/** Hanging dust over the blast point: `[vx, vy, vz, size, rotation]`. */
const HANGS: [number, number, number, number, number][] = [
  [-0.3, 0.22, 0.05, 0.6, 20], [0.28, 0.26, -0.05, 0.56, 140], [0.02, 0.4, 0.1, 0.5, 260], [-0.1, 0.12, -0.2, 0.46, 300],
];
const hang = (shell: boolean): Emitter[] =>
  HANGS.map(([vx, vy, vz, s, rot], i) => ({
    id: `${shell ? 'hang_o' : 'hang'}_${i}`, sub: true, anchor: 'target', ...one,
    lifetime: 1.45, size: shell ? s * 1.16 : s, rotation: rot, bursts: [{ time: 0, count: 1 }],
    velocity: [vx, vy, vz] as Vec3, colorOverLifetime: [], sizeOverLifetime: HANG,
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, ...(shell ? { order: -1 } : {}) },
  }));

const RING: [number, number][] = [[0, 0.12], [0.2, 0.8], [1, 1.08]];
const CORE: [number, number][] = [[0, 0.55], [0.08, 1.25], [0.25, 1], [0.6, 0.85], [1, 0]];
const FLASH: [number, number][] = [[0, 0.6], [0.25, 1.15], [1, 0.1]];

const BURST = ['hang_o_0', 'hang_o_1', 'hang_o_2', 'hang_o_3', 'core_o', 'hang_0', 'hang_1', 'hang_2', 'hang_3', 'core', 'streaks', 'flash_back', 'flash']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));

// Draw order: order -1 holds every dark shell (puffs, discs, ring outline) under the bodies; order 0 the bodies in
// emitter order (ground ring and dust first, the core disc over them); order 1 and 2 the backing star and the flash.
const emitters: Emitter[] = [
  {
    id: 'ring_o', phase: 'impact', anchor: 'target', ...one,
    lifetime: 0.6, size: 3.2, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.001, 0],
    colorOverLifetime: [], sizeOverLifetime: RING,
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
  },
  ...skirt(true),
  ...hang(true),
  {
    id: 'bead_o', phase: 'anticipation', anchor: 'target', ...one,
    lifetime: LIFT, size: 0.5, bursts: [{ time: 0, count: 1 }], velocity: BEAD_V,
    colorOverLifetime: [], sizeOverLifetime: BEAD_SIZE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'core_o', sub: true, anchor: 'target', ...one,
    lifetime: 0.45, size: 1.08, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: CORE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    // Shock ring: flat on the ground, snapping out to the blast's reach and stepping down in alpha.
    id: 'ring', phase: 'impact', anchor: 'target', ...one,
    lifetime: 0.6, size: 3.0, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.001, 0],
    colorOverLifetime: [], sizeOverLifetime: RING,
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  ...skirt(false),
  ...hang(false),
  {
    // Anticipation: the pressure bead, darting up and squeezing in; its death fires the blast.
    id: 'bead', phase: 'anticipation', anchor: 'target', ...one,
    lifetime: LIFT, size: 0.38, bursts: [{ time: 0, count: 1 }], velocity: BEAD_V,
    colorOverLifetime: [], sizeOverLifetime: BEAD_SIZE, subEmitters: BURST,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pressure core: the brightest value, popping past full size and shrinking away.
    id: 'core', sub: true, anchor: 'target', ...one,
    lifetime: 0.45, size: 0.9, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: CORE,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Streaks (wind) / sparks (neutral): thrown out of the core, cooling down the ramp, shrinking out.
    id: 'streaks', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 14,
    lifetime: [0.26, 0.34], speed: [2.4, 3.2], size: 0.14, bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 0.2, 0],
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash_back', sub: true, anchor: 'target', ...one,
    lifetime: 0.12, size: 1.85, rotation: 15, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: FLASH,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'flash', sub: true, anchor: 'target', ...one,
    lifetime: 0.12, size: 1.55, rotation: 15, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: [], sizeOverLifetime: FLASH,
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  },
];

export default defineEffect({
  id: 'explosion/concussion',
  style: 'toon',
  taxonomy: { role: 'explosion', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.7,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LIFT },
    { name: 'impact', start: LIFT, end: 0.3 },
    { name: 'hold', start: 0.3, end: 0.6 },
    { name: 'linger', start: 0.6, end: 1.1 },
    { name: 'dissipation', start: 1.1, end: 1.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'wind',
  rigView: 'elevated',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id] ?? g[baseId(e.id)]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id] ?? BASE[baseId(e.id)]! })),
  feel: { shake: [{ phase: 'impact', amplitude: 0.035, frequency: 22, seconds: 0.14 }] },
});
