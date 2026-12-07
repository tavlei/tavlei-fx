// pickup/weapon_drop, toon (neutral; idle): the marker under a dropped weapon. Loop (idle): a flat ring lies on the
// ground round the weapon (a dark edge band under a pale band and a thin near-white inner line) over a faint pale disc,
// and breathes gently; a soft pulse ring swells out of it twice a loop and steps down in value. Slow upward glints rise
// out of the ring: a near-white streak head over a dark backing streak drifts up and thins away, now here, now there, and
// small four-point stars twinkle as they float up. Proc (picked up): a six-ray pop over a darker backing burst, the
// ring snaps out and fades in steps, and small stars spray up and fall. Clean sparks and rings only; idle tier, so
// small and muted. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Neutral: a cool slate ramp (not pure grey), dark to light, with the neutral ramp's values. */
const NEUTRAL: Palette = ['#22272f', '#5f6a7a', '#a0abbb', '#d8dee8', '#f8fafc'];
/** Accent: a pale ice tint on the glint tails and the ring line's glow band (a secondary layer only). */
const ACCENT = '#a9dcec';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_END = 2.4;
const PROC_END = 1.0;
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});
const bill = (texture: 'disc' | 'star' | 'flash' | 'puff', order: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** A flat ring mesh on the ground plane. */
const ringMesh = (inner: number, order: number, outer = 1) => ({
  textureSheet: FLAT,
  rotation3d: [0, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order,
  },
});

/** Ring diameter (m). */
const D = 1.7;
/** Breathing: starts and ends on the same size, so the loop has no seam. */
const BREATH: [number, number][] = [[0, 1], [0.25, 1.035], [0.5, 1], [0.75, 1.035], [1, 1]];
/** Glints: [x, z, start time] in the loop; each rises slowly out of the ring. */
const GLINTS: [number, number, number][] = [[-0.48, 0.2, 0], [0.42, -0.3, 0.6], [0.1, 0.55, 1.2], [-0.25, -0.5, 1.8]];
const GLINT_LIFE = 1.1;
/** Stars: [x, z, start time]. */
const STARS: [number, number, number][] = [[0.3, 0.3, 0.3], [-0.35, -0.1, 0.9], [0.2, -0.45, 1.5], [-0.1, 0.4, 2.1]];
const GLINT_V = 0.9;

const build = (p: Palette): Emitter[] => [
  // The ring: dark edge band, pale band, thin near-white inner line; one particle a loop, reborn in place.
  ...([['ring_o', 0.78, 1, p[1]], ['ring', 0.83, 0.96, p[3]], ['ring_line', 0.855, 0.885, p[4]]] as const).map(([id, inner, outer, c], i) => em({
    id, phase: 'loop', loop: true, lifetime: LOOP_END, size: D / 2, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: bandsAt([[0, c, 1]]), sizeOverLifetime: BREATH, ...ringMesh(inner, i - 2, outer),
  })),
  // Pulse: a thin ring swells out of the main ring twice a loop and steps down in value and coverage.
  ...([['pulse_o', 0.86, p[1]], ['pulse', 0.9, p[3]]] as const).map(([id, inner, c], i) => em({
    id, phase: 'loop', loop: true, maxParticles: 3, lifetime: 0.9, size: D / 2,
    bursts: [{ time: 0.3, count: 1 }, { time: 0.3 + LOOP_END / 2, count: 1 }],
    colorOverLifetime: i === 0
      ? bandsAt([[0, c, 0.8], [0.4, c, 0.5], [0.7, c, 0.25]])
      : bandsAt([[0, p[4], 1], [0.2, c, 1], [0.45, p[2], 0.7], [0.7, p[2], 0.35]]),
    sizeOverLifetime: [[0, 1], [0.35, 1.18], [1, 1.3]], ...ringMesh(inner, i - 2, 0.97),
  })),
  // Slow upward glints: invisible carriers fly to a spot on the ring and fire a long thin streak head over a dark backing
  // streak there; it drifts up and thins away.
  ...GLINTS.map(([x, z, time], g) => em({
    id: `glint${g}_seed`, phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
    velocity: carry([x * (D / 2), 0.05, z * (D / 2)], CL), colorOverLifetime: HIDDEN,
    subEmitters: [{ trigger: 'death', emitter: 'glint_back' }, { trigger: 'death', emitter: 'glint' }],
    render: bill('disc', 0),
  })),
  ...([['glint_back', 0.36, bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]), 1, 0.4],
    ['glint', 0.22, bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, ACCENT, 1]]), 2, 0.38]] as const).map(([id, size, c, order, stretch]) => em({
    id, sub: true, space: 'world', maxParticles: 4, lifetime: GLINT_LIFE, size, bursts: [{ time: 0, count: 1 }],
    velocity: [0, GLINT_V, 0], colorOverLifetime: c, sizeOverLifetime: [[0, 0], [0.15, 1.1], [0.3, 1], [0.75, 0.7], [1, 0]],
    render: { mode: 'stretched', stretch, texture: 'disc', blend: 'alpha', intensity: 1, order },
  })),
  // Rising stars: small four-point twinkles float up out of the ring now and then, each over a dark backing star so it
  // holds on a light ground. Carriers place each pair on one spot.
  ...STARS.map(([x, z, time], k) => em({
    id: `star${k}_seed`, phase: 'loop', loop: true, space: 'world', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
    velocity: carry([x * (D / 2), 0.15, z * (D / 2)], CL), colorOverLifetime: HIDDEN,
    subEmitters: [{ trigger: 'death', emitter: 'star_back' }, { trigger: 'death', emitter: 'star' }],
    render: bill('disc', 0),
  })),
  ...([['star_back', 0.36, bandsAt([[0, p[1], 1], [0.75, p[1], 0.7]]), 3], ['star', 0.26, bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, ACCENT, 1]]), 4]] as const).map(
    ([id, size, c, order]) => em({
      id, sub: true, space: 'world', maxParticles: 4, lifetime: 1.2, size, rotation: 45, bursts: [{ time: 0, count: 1 }],
      velocity: [0, 0.6, 0], colorOverLifetime: c,
      sizeOverLifetime: [[0, 0], [0.1, 1.35], [0.2, 0.9], [0.45, 1.05], [0.6, 0.75], [0.75, 0.95], [0.9, 0.5], [1, 0]], render: bill('star', order),
    })),
  // Proc: a six-ray pop over a darker backing burst.
  ...([['pop_back', 1.1, bandsAt([[0, p[2], 1], [0.5, p[1], 1]])], ['pop', 0.8, bandsAt([[0, p[4], 1], [0.5, p[3], 1]])]] as const).map(
    ([id, size, c]) => em({
      id, phase: 'proc', lifetime: 0.18, size, rotation: 10, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: c, sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [1, 0]], render: bill('flash', 5),
    })),
  // Proc: the ring snaps out and fades in steps.
  ...([['snap_o', 0.88, (q: Palette) => bandsAt([[0, q[1], 1], [0.45, q[1], 0.6], [0.75, q[1], 0.3]])],
    ['snap', 0.91, (q: Palette) => bandsAt([[0, q[4], 1], [0.25, q[3], 1], [0.55, q[2], 0.8], [0.8, q[2], 0.4]])]] as const).map(
    ([id, inner, c], i) => em({
      id, phase: 'proc', lifetime: 0.45, size: D / 2, bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: c(p),
      sizeOverLifetime: [[0, 1], [0.35, 1.3], [0.8, 1.42], [1, 1.2]], ...ringMesh(inner, i, 1),
    })),
  // Proc: small stars spray up and fall, stepping down in value.
  em({
    id: 'sparks', phase: 'proc', maxParticles: 14, lifetime: [0.45, 0.6], size: [0.2, 0.26], speed: [1.8, 2.6],
    bursts: [{ time: 0.02, count: 12 }], shape: { type: 'cone', angle: 55, radius: 0.2 }, velocity: [0, 1.8, 0], gravity: 6,
    rotation: [0, 90], colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.15], [0.7, 0.85], [1, 0]], render: bill('star', 6),
  }),
];

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'pickup/weapon_drop',
  style: 'toon',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  duration: LOOP_END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'proc', start: 0, end: PROC_END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(NEUTRAL),
  rigView: 'elevated',
});
