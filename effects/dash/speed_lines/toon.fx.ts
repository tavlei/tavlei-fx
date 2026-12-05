// dash/speed_lines, toon (wind; basic): a quick dash from `from` to `to` drawn with wind lines. Anticipation: at the
// start point a crescent kicks out behind the body (squash, then stretch) with two small puffs. Travel: a small bright
// bow-wave arc leads; one bold tapered wind ribbon (dark teal outline, light band) runs behind it along the path, curved
// speed lines wrap over and under it (laid in world space, stepping darker and closing in on the path) and leaves
// tumble off. Impact: an arc swirls out round the end point and a lobed puff pops there; dissipation: the ribbon peels
// away from its tail and the puff shrinks out last, so the dash ends on it. Low saturation, small, simple silhouette
// (basic tier). perf 'pc': ribbon, lines, leaves and the backed bow wave take 7 draw calls, one over the mobile guess.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TRAVEL = { start: 0.18, end: 0.55 };
const SWEEP = TRAVEL.end - TRAVEL.start;

const look = (p: Palette): Record<string, Gradient> => ({
  kick: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 0.8]]),
  kick_puffs: bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.7]]),
  // Ribbon bands stay hidden for their first few records (a ribbon of a few points folds into a bow tie).
  ribbon_back: bandsAt([[0, p[1], 0], [0.12, p[1], 1]]),
  ribbon: bandsAt([[0, p[3], 0], [0.14, p[3], 1], [0.6, p[2], 1]]),
  lines_over: bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.75, p[1], 0.6]]),
  lines_under: bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.75, p[1], 0.6]]),
  leaves: bandsAt([[0, p[2], 1], [0.5, p[1], 1], [0.8, p[1], 0.6]]),
  bow_back: bandsAt([[0, p[1], 1]]),
  bow: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
  swirl: bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.6, p[1], 0.8]]),
  puff_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
  puff: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 0.9]]),
});
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.wind!;

/** An arc mesh (crescent: centred on +X in XZ, tapering to points at both tips). `rotation3d` [90, yaw, 0] spins it in
 * XZ by `yaw` first, then stands it up facing the camera, so yaw 90 puts the arc over the path (bulging up) and 270
 * under it, both running along the dash; yaw 0 puts it ahead, a ")" bow wave, and 180 behind, a "(". */
const arc = (radius: number, width: number, deg: number) =>
  ({ mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const });
const sprite = (texture: 'puff' | 'crescent' | 'disc', order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Omit<Emitter, 'colorOverLifetime'> {
  return {
    anchor: 'projectile', loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
/** A ribbon band: one particle rides the body and draws a real ribbon (FXIR `trail`) of `len` seconds behind it, one
 * continuous hard-edged strip. Width runs head (0) to tail (1): pointed head, full a quarter back, thin tail. After the
 * dash the body stops, the ribbon peels away from its tail and the particle dies as it is gone. */
const ribbon = (id: string, size: number, len: number, order: number) => {
  const life = SWEEP + len;
  return em({
    id, phase: 'travel', lifetime: life, size, maxParticles: 1,
    trail: { lifetime: len / life, width: [[0, 0.15], [0.25, 1], [0.65, 0.55], [1, 0.04]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', order),
  });
};

const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  // Anticipation: a crescent kicks out behind the start point, squashed first, then stretched; two small puffs.
  em({
    id: 'kick', phase: 'anticipation', anchor: 'source', aim: true, lifetime: 0.24, size: 1, maxParticles: 1,
    rotation3d: [90, 180, 0], sizeOverLifetime: [[0, 0.35], [0.35, 1.2], [0.6, 1], [1, 0.85]], render: arc(0.36, 0.11, 150),
  }),
  em({
    id: 'kick_puffs', phase: 'anticipation', anchor: 'source', lifetime: [0.3, 0.36], size: [0.2, 0.26], maxParticles: 2,
    bursts: [{ time: 0.06, count: 2 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world', speed: [0.4, 0.7],
    rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.2]], render: sprite('puff'),
  }),
  // Travel: the bold ribbon (outline under, light band over).
  ribbon('ribbon_back', 0.34, 0.32, 0),
  ribbon('ribbon', 0.22, 0.28, 1),
  // Curved lines over and under the path, laid in world space as the body passes.
  ...(['lines_over', 'lines_under'] as const).map((id) => em({
    id, phase: 'travel', aim: true, loop: true, space: 'world', lifetime: [0.32, 0.4], size: [0.75, 1.1], rate: 20,
    maxParticles: 12, bursts: [{ time: 0.03, count: 1 }], shape: { type: 'sphere', radius: 0.06 },
    rotation3d: [90, id === 'lines_over' ? [70, 110] : [250, 290], 0],
    sizeOverLifetime: [[0, 1.12], [0.15, 1], [1, 0.62]], render: arc(0.42, 0.11, 64),
  })),
  em({
    // Leaves tumbling off the path, gone before the end.
    id: 'leaves', phase: 'travel', loop: true, space: 'world', lifetime: [0.36, 0.44], size: [0.14, 0.18], rate: 12,
    maxParticles: 8, bursts: [], shape: { type: 'sphere', radius: 0.25 }, speed: [0.3, 0.6], rotation: [0, 360],
    velocity: [0, 0.4, 0], gravity: 1.2, noise: { strength: 0.8, frequency: 2, scrollSpeed: 1.5, octaves: 1 },
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.3]], render: sprite('crescent'),
  }),
  // Bow wave: a small bright ")" ahead of the body, the brightest thing of the dash, on a dark backing.
  em({
    id: 'bow_back', phase: 'travel', aim: true, lifetime: SWEEP, size: 1, maxParticles: 1, rotation3d: [90, 0, 0],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.9]], render: arc(0.325, 0.13, 118),
  }),
  em({
    id: 'bow', phase: 'travel', aim: true, lifetime: SWEEP, size: 1, maxParticles: 1, rotation3d: [90, 0, 0],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.9]], render: arc(0.3, 0.08, 110),
  }),
  // Impact: an arc swirls out round the end point; a lobed puff pops there and shrinks out last (dark backing first).
  em({
    id: 'swirl', phase: 'impact', anchor: 'target', lifetime: 0.28, size: 1, rotation3d: [90, 40, 0],
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.3]], render: arc(0.38, 0.09, 230),
  }),
  em({
    id: 'puff_back', phase: 'impact', anchor: 'target', lifetime: 0.42, size: 0.62, rotation: 20,
    sizeOverLifetime: [[0, 0.3], [0.18, 1.15], [0.35, 1], [1, 0]], render: sprite('puff', 1),
  }),
  em({
    id: 'puff', phase: 'impact', anchor: 'target', lifetime: 0.42, size: 0.5, rotation: 20,
    sizeOverLifetime: [[0, 0.3], [0.18, 1.15], [0.35, 1], [1, 0]], render: sprite('puff', 1),
  }),
];

export default defineEffect({
  id: 'dash/speed_lines',
  style: 'toon',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: TRAVEL.start },
    { name: 'travel', start: TRAVEL.start, end: TRAVEL.end },
    { name: 'impact', start: TRAVEL.end, end: 0.62 },
    { name: 'dissipation', start: 0.62, end: 1 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'wind',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! }) as Emitter),
});
