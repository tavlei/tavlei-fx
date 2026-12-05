// cast/channel, toon: a precast loop at the caster's hands while a spell is channelled. Intro: a banded core pops in
// with a scale overshoot and a ring snaps out. Loop: energy streams in (streaks, brightening as they near the hands, fly inward from all around),
// partly see-through crescent arcs sweep in onto the hands at random angles, and the core (dark outline, saturated mid band, near-white heart)
// pulses at the centre with a few crackle stars; no light and no soft glow, the flat bands carry it. Outro: the core
// swells and pops into a star flash, the hand-off to the delivery effect. One look recoloured per element from its taxonomy ramp; dark keeps the value order (a pale heart
// edged in mid-violet). Basic tier: small, few layers. Numbers are art, tuned by eye on the factory renders; none is a target.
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

const INTRO = 0.25;
const LOOP_END = 1.85;
const END = 2.45;
/** Loop period 1.6 s: every looping layer repeats a whole number of times in it, so the seam does not show. */

/** `dark` keeps the normal value order (a pale heart) but edges the core in mid-violet instead of its near-black low
 * band, which read as dirt and a black tile on a light background. */
const look = (p: Palette, dark = false): Record<string, Gradient> => {
  const ink = dark ? p[1] : p[0];
  const hot = p[4];
  const warm = p[3];
  return {
    // The arc backing is the element's low mid band, not near-black: it edges the arc without reading as a stain.
    // Arcs are partly see-through, so the two in flight do not fill a solid disc during the hold.
    rings_back: bandsAt([[0, p[1], 0], [0.12, p[1], 0.35], [0.8, p[1], 0.35], [0.92, p[1], 0]]),
    rings: bandsAt([[0, p[2], 0], [0.12, p[2], 0.7], [0.55, warm, 0.7], [0.92, warm, 0]]),
    streaks: bandsAt([[0, p[2], 0], [0.15, p[2], 1], [0.55, warm, 1], [0.8, hot, 1]]),
    core_back: bandsAt([[0, ink, 1]]),
    core: bandsAt([[0, p[2], 1]]),
    core_hot: bandsAt([[0, hot, 1]]),
    crackle: bandsAt([[0, hot, 1], [0.5, warm, 1]]),
    pop_ring: bandsAt([[0, p[2], 1], [0.5, p[2], 0.8], [0.8, p[2], 0.35]]),
    out_pinch: bandsAt([[0, warm, 0.9], [0.5, hot, 1]]),
    pop_back: bandsAt([[0, p[1], 1], [0.6, p[1], 0.7]]),
    pop: bandsAt([[0, hot, 1], [0.45, warm, 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.arcane!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

/** Core pulse: one disc per 0.4 s (4 per period), each living a hair longer so the next always covers the seam. */
const PULSE = 0.4;
const pulse: [number, number][] = [[0, 0.92], [0.5, 1.06], [1, 0.92]];
const coreLayer = (id: string, size: number): Emitter =>
  em({
    id, phase: 'loop', loop: true, lifetime: PULSE + 0.03, size, rate: 1 / PULSE, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: pulse,
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  });

const emitters: Emitter[] = [
  // Closing arcs: crescents at random angles sweep in from wide onto the hands (gathering), a dark outline arc under
  // each; two in flight at a time, so the centre never reads as a bullseye.
  em({
    id: 'rings_back', phase: 'loop', loop: true, lifetime: 0.4, size: 1.62, rate: 5, bursts: [{ time: 0, count: 1 }],
    rotation: [0, 360], sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'rings', phase: 'loop', loop: true, lifetime: 0.4, size: 1.52, rate: 5, bursts: [{ time: 0, count: 1 }],
    rotation: [0, 360], sizeOverLifetime: [[0, 1], [1, 0.35]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  // Inflow: streaks spawn on a sphere around the hands and fly inward (negative speed), stretched along their path.
  em({
    id: 'streaks', phase: 'loop', loop: true, lifetime: [0.3, 0.34], size: [0.34, 0.4], speed: -3.8, rate: 40,
    maxParticles: 20, bursts: [], shape: { type: 'sphere', radius: 1.45 }, space: 'local',
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // Core: three flat bands, pulsing.
  coreLayer('core_back', 0.74),
  coreLayer('core', 0.62),
  coreLayer('core_hot', 0.32),
  // Crackle: a few small stars flicker on the core's edge.
  em({
    id: 'crackle', phase: 'loop', loop: true, lifetime: 0.1, size: [0.18, 0.26], rate: 15, maxParticles: 4, bursts: [],
    rotation: [0, 90], shape: { type: 'sphere', radius: 0.38 }, space: 'local',
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Intro: the core pops in past full size, and a ring snaps out.
  em({
    id: 'in_back', phase: 'intro', lifetime: INTRO + 0.02, size: 0.74, sizeOverLifetime: [[0, 0], [0.45, 1.3], [1, 0.92]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'in_core', phase: 'intro', lifetime: INTRO + 0.02, size: 0.62, sizeOverLifetime: [[0, 0], [0.45, 1.3], [1, 0.92]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'in_ring', phase: 'intro', lifetime: 0.22, size: 1.2, sizeOverLifetime: [[0, 0.3], [1, 1.1]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  // Outro: the core swells, then pops into a star flash and a ring (the release hand-off).
  em({
    id: 'out_back', phase: 'outro', lifetime: 0.16, size: 0.74, sizeOverLifetime: [[0, 0.92], [0.7, 1.35], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'out_core', phase: 'outro', lifetime: 0.16, size: 0.62, sizeOverLifetime: [[0, 0.92], [0.7, 1.35], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Anticipation of the release: a ring pinches in onto the swelling core.
  em({
    id: 'out_pinch', phase: 'outro', lifetime: 0.13, size: 1.7, sizeOverLifetime: [[0, 1], [1, 0.42]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'pop_ring', phase: 'outro', lifetime: 0.44, size: 2.3, bursts: [{ time: 0.14, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.3, 0.9], [1, 1.12]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'pop_back', phase: 'outro', lifetime: 0.34, size: 2.0, rotation: 0, bursts: [{ time: 0.14, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.25], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'pop', phase: 'outro', lifetime: 0.32, size: 1.62, rotation: 0, bursts: [{ time: 0.14, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.15, 1.25], [0.6, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
];

/** Element gradients: every emitter id has one; intro and outro layers reuse the core's bands. */
const gradientsFor = (g: Record<string, Gradient>): Record<string, Gradient> => ({
  ...g,
  in_back: g.core_back!, in_core: g.core!, in_ring: g.pop_ring!,
  out_back: g.core_back!, out_core: g.core!,
});

export default defineEffect({
  id: 'cast/channel',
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
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: gradientsFor(g) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: gradientsFor(BASE)[e.id]! })),
});
