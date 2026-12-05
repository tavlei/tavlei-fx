// weapon_trail/glow, toon: a charged weapon edge that leaves a crisp blade of light in the air. The tip rides the rig's
// arc from `from` to `to` and draws nested ribbons (FXIR trail) with no dark outline: a thin near-white core line, a
// light band, a solid element band and a mid-value edge, each pointed at the head and thinning to the tail; the core is
// shortest, so the hottest value sits right behind the edge. Jagged six-ray forks crackle off the blade and hang a
// moment where they were shed, with a burst of bigger forks at the top of the swing; small star sparkles hang after the
// blade has peeled away, and a star pops where the swing ends. All edges are hard (no soft glow): "glow" is the value
// order, not blur. Thinner and longer than weapon_trail/ribbon (a solid outlined smear), it reads as light. Fire,
// physical, lightning, ice from their taxonomy ramps. Basic tier. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** The swing: the weapon tip rides the `projectile` anchor from `from` over an arc to `to` during travel (motion arc). */
const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.1 },
  { name: 'travel' as const, start: 0.1, end: 0.5 },
  { name: 'impact' as const, start: 0.5, end: 0.54 },
  { name: 'dissipation' as const, start: 0.54, end: 0.85 },
];
const SWING_HEIGHT = 0.9;
const DURATION = 0.85;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'star' | 'ring_hard' | 'flash';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** Swing time: the tip rides the arc for the whole travel phase. */
const SWING = PHASES[1].end - PHASES[1].start;
/** A trail band: one particle rides the tip and draws a real ribbon (FXIR `trail`) of `len` seconds behind it, so the
 * band is one continuous strip with hard edges, not a stack of stamped discs (those were spaced one simulation step
 * apart, ~0.1 units at swing speed, and showed as bead chains wherever they were small). The width curve runs head (0)
 * to tail (1): pointed head, full width a quarter back, thinning to the tail. After the swing the tip stops, the
 * ribbon keeps recording the same point and peels away from its tail; the particle dies as the ribbon is gone. */
const band = (id: string, size: number, len: number, order: number): Emitter => {
  const life = SWING + len;
  return em({
    id, phase: 'travel', lifetime: life, size,
    trail: { lifetime: len / life, width: [[0, 0.12], [0.22, 1], [0.6, 0.62], [1, 0.05]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }], minVertexDistance: 0 },
    render: sprite('disc', order),
  });
};

const look = (p: Palette): Record<string, Gradient> => ({
  ready: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  // Bands stay hidden for their first ~0.09 s: a ribbon of a few records folds into a bow tie.
  edge: bandsAt([[0, p[1], 0], [0.13, p[1], 1]]),
  body: bandsAt([[0, p[2], 0], [0.13, p[2], 1]]),
  light: bandsAt([[0, p[3], 0], [0.16, p[3], 1]]),
  core: bandsAt([[0, p[4], 0], [0.18, p[4], 1]]),
  forks: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.5, p[2], 1]]),
  sparkles: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
  end_back: bandsAt([[0, p[2], 1]]),
  end: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
});

const emitters: Emitter[] = [
  // Anticipation: a light ring tightens on the tip.
  em({ id: 'ready', phase: 'anticipation', lifetime: 0.1, size: 0.7, sizeOverLifetime: [[0, 1], [1, 0.3]], render: sprite('ring_hard') }),
  // The light blade: edge, element band, light band, core line; each inner band shorter, so the hot core leads.
  // Thinner and longer than weapon_trail/ribbon's smear: a blade of light, not a solid swipe.
  band('edge', 0.52, 0.36, 0),
  band('body', 0.36, 0.36, 1),
  band('light', 0.22, 0.26, 2),
  band('core', 0.1, 0.16, 3),
  // Charged edge: jagged six-ray forks crackle off the blade and hang a moment where they were shed (so the edge reads
  // as arcing energy), with a burst of bigger forks at the top of the swing.
  em({
    id: 'forks', phase: 'travel', loop: true, lifetime: [0.12, 0.2], size: [0.55, 0.8], rate: 36, maxParticles: 14,
    bursts: [{ time: 0.19, count: 3 }], shape: { type: 'sphere', radius: 0.28 }, space: 'world', rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.25, 1.1], [1, 0.3]], render: sprite('flash', 5),
  }),
  // Sparkles: shed off the edge, drift a little and hang after the blade has peeled away.
  em({
    id: 'sparkles', phase: 'travel', loop: true, lifetime: [0.3, 0.45], size: [0.12, 0.17], speed: [0.3, 0.6], rate: 26, maxParticles: 16,
    bursts: [], shape: { type: 'sphere', radius: 0.22 }, space: 'world', rotation: [0, 45],
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]], render: sprite('star', 4),
  }),
  // End of the swing: a star pops where the tip stops.
  em({ id: 'end_back', phase: 'impact', lifetime: 0.13, size: 0.86, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 5) }),
  em({ id: 'end', phase: 'impact', lifetime: 0.12, size: 0.66, sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.3]], render: sprite('star', 6) }),
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.lightning!;

export default defineEffect({
  id: 'weapon_trail/glow',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
