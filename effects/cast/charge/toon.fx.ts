// cast/charge, toon: a charge-up that fills, holds, then releases. Intro (the build): fast rings collapse onto the hand
// and a banded orb grows from nothing to an overshoot. Loop (charged, held): the full orb (dark outline, saturated mid
// band, near-white heart) throbs, an eight-spiked star corona behind it throbs against it, motes keep streaming in and sparks spit out
// of it; the orb is bigger and spikier than cast/channel, so "ready" reads at a glance. Outro (release): the orb pinches,
// then a star flash, a ring and a spray of sparks pop out. One look recoloured per element from its taxonomy ramp; dark
// inverts the value order. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.6;
const LOOP_END = 1.8;
const END = 2.3;
/** Loop period 1.2 s: every looping layer repeats a whole number of times in it (0.4 s beats), so the seam does not show. */
const BEAT = 0.4;

const look = (p: Palette, invert = false): Record<string, Gradient> => {
  const ink = invert ? p[3] : p[0];
  const hot = invert ? p[0] : p[4];
  const warm = invert ? p[1] : p[3];
  return {
    gather_back: bandsAt([[0, ink, 0], [0.1, ink, 0.9]]),
    gather: bandsAt([[0, p[2], 0], [0.1, p[2], 1], [0.6, warm, 1]]),
    corona_back: bandsAt([[0, ink, 1]]),
    corona: bandsAt([[0, p[2], 1]]),
    orb_back: bandsAt([[0, ink, 1]]),
    orb: bandsAt([[0, p[2], 1]]),
    orb_mid: bandsAt([[0, warm, 1]]),
    orb_hot: bandsAt([[0, hot, 1]]),
    motes: bandsAt([[0, p[2], 0], [0.15, p[2], 1], [0.55, warm, 1]]),
    spit: bandsAt([[0, hot, 1], [0.35, warm, 1], [0.7, p[2], 1]]),
    burst_ring: bandsAt([[0, warm, 1], [0.45, p[2], 0.85], [0.8, p[1], 0.35]]),
    burst_back: bandsAt([[0, ink, 1], [0.6, ink, 0.6]]),
    burst: bandsAt([[0, hot, 1], [0.4, warm, 1]]),
    burst_sparks: bandsAt([[0, hot, 1], [0.3, warm, 1], [0.65, p[2], 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.fire!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
const sprite = (texture: 'disc' | 'star' | 'ring_hard' | 'streak') => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });

/** Orb band sizes (outline, mid, warm, hot). */
const ORB: [string, number][] = [['orb_back', 1.2], ['orb', 1.03], ['orb_mid', 0.67], ['orb_hot', 0.36]];
/** Build: the orb grows from nothing with an overshoot at the end of the intro. */
const grow = ORB.map(([id, size]) =>
  em({ id: `${id}_in`, phase: 'intro', lifetime: INTRO + 0.02, size, sizeOverLifetime: [[0, 0], [0.75, 0.75], [0.9, 1.08], [1, 0.92]], render: sprite('disc') }),
);
/** Hold: one disc per beat, each a hair longer than the beat, so the next always covers the seam; a quick throb. */
const hold = ORB.map(([id, size]) =>
  em({
    id, phase: 'loop', loop: true, lifetime: BEAT + 0.03, size, rate: 1 / BEAT,
    sizeOverLifetime: [[0, 0.92], [0.3, 1.16], [0.7, 0.96], [1, 0.92]], render: sprite('disc'),
  }),
);
/** Release: the orb pinches to a point before the flash. */
const pinch = ORB.map(([id, size]) =>
  em({ id: `${id}_out`, phase: 'outro', lifetime: 0.12, size, sizeOverLifetime: [[0, 0.92], [0.6, 0.7], [1, 0]], render: sprite('disc') }),
);
/** Corona: two stars behind the orb (straight and 45 degrees = eight spikes), re-born every beat, spikes throbbing. */
const corona = (id: string, size: number, rotation: number): Emitter =>
  em({
    id, phase: 'loop', loop: true, lifetime: BEAT + 0.03, size, rotation, rate: 1 / BEAT,
    sizeOverLifetime: [[0, 1.08], [0.4, 0.88], [1, 1.08]], render: sprite('star'),
  });

const emitters: Emitter[] = [
  // Build: rings collapse onto the hand, three in the intro, dark outline ring under each.
  em({
    id: 'gather_back', phase: 'intro', lifetime: 0.24, size: 3.2, maxParticles: 3,
    bursts: [{ time: 0, count: 1 }, { time: 0.16, count: 1 }, { time: 0.32, count: 1 }],
    sizeOverLifetime: [[0, 1], [1, 0.25]], render: sprite('ring_hard'),
  }),
  em({
    id: 'gather', phase: 'intro', lifetime: 0.24, size: 3.02, maxParticles: 3,
    bursts: [{ time: 0, count: 1 }, { time: 0.16, count: 1 }, { time: 0.32, count: 1 }],
    sizeOverLifetime: [[0, 1], [1, 0.25]], render: sprite('ring_hard'),
  }),
  corona('corona_back', 2.0, 0),
  corona('corona_back_b', 1.66, 45),
  corona('corona', 1.72, 0),
  corona('corona_b', 1.4, 45),
  ...grow,
  ...hold,
  ...pinch,
  // Motes: energy keeps streaming in from all around while the charge holds.
  em({
    id: 'motes', phase: 'loop', loop: true, lifetime: [0.3, 0.34], size: [0.3, 0.36], speed: -4.2, rate: 25,
    maxParticles: 12, bursts: [], shape: { type: 'sphere', radius: 1.7 }, space: 'local',
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.4]], render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Spit: sparks thrown out of the orb while it holds.
  em({
    id: 'spit', phase: 'loop', loop: true, lifetime: [0.2, 0.26], size: [0.3, 0.38], speed: [2.8, 3.6], rate: 30,
    maxParticles: 12, bursts: [], shape: { type: 'sphere', radius: 0.45 }, space: 'local',
    sizeOverLifetime: [[0, 1], [1, 0.3]], render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Release.
  em({
    id: 'burst_ring', phase: 'outro', lifetime: 0.3, size: 3.3, bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.4, 0.9], [1, 1.08]], render: sprite('ring_hard'),
  }),
  em({
    id: 'burst_back', phase: 'outro', lifetime: 0.16, size: 2.7, bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.3]], render: sprite('star'),
  }),
  em({
    id: 'burst', phase: 'outro', lifetime: 0.16, size: 2.2, bursts: [{ time: 0.1, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.3]], render: sprite('star'),
  }),
  em({
    id: 'burst_sparks', phase: 'outro', lifetime: [0.22, 0.3], size: [0.26, 0.34], speed: [4.5, 5.8], maxParticles: 12,
    bursts: [{ time: 0.1, count: 10 }], shape: { type: 'sphere', radius: 0.2 }, space: 'local',
    sizeOverLifetime: [[0, 1], [1, 0.2]], render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
];

const gradientsFor = (g: Record<string, Gradient>): Record<string, Gradient> => ({
  ...g,
  corona_back_b: g.corona_back!, corona_b: g.corona!,
  ...Object.fromEntries(ORB.flatMap(([id]) => [[`${id}_in`, g[id]!], [`${id}_out`, g[id]!]])),
});

export default defineEffect({
  id: 'cast/charge',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: gradientsFor(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradientsFor(BASE)[e.id]! })),
});
