// movement/slide, toon, earth: a ground slide, played at the feet (attach to the unit; the body moves along +X). The
// heel plants (a flat crescent of dirt flicks up in front), then while it slides two flat scrape grooves stream back
// from the heels and part into a V on the ground, lobed dust rolls back off the contact point, short cream friction
// glints flick off the heel and a few chips hop; at the stop the last dust rolls into the wake head and the grooves drift
// away last. Basic tier: low, small, pale; never over the body. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
/** Low saturation for the trailing dust: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Mixes two colours, `k` of the way from `a` to `b`. */
function mix(a: string, b: string, k: number): string {
  const ch = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * k).toString(16).padStart(2, '0')).join('');
}

function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const arc = (radius: number, width: number, deg: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: -1,
});
const puff = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };

/** Near-white warm cream: the hottest value, only at the contact point. */
const HOT = '#fffbea';
const groove = (p: Palette): Gradient => bandsAt([[0, p[2], 0.85], [0.4, p[2], 0.6], [0.75, p[2], 0.3]]);
const look = (p: Palette): Record<string, Gradient> => {
  // Dust is a muted tan, below the streaks in saturation and below the contact point in value, so the wedge reads
  // front (hot cream tip) to back (pale dust). Outros stay warm (no dark band): on a light ground it reads as grey dirt.
  const dust = mute(mix(p[2], p[3], 0.3), 0.3);
  const dustHi = mute(p[3], 0.3);
  return {
    plant: bandsAt([[0, p[4], 0.95], [0.25, p[3], 0.85], [0.55, p[2], 0.55], [0.8, p[2], 0.25]]),
    groove_l: groove(p),
    groove_r: groove(p),
    // Core: the hot contact point at the leading tip, the brightest value of the slide.
    contact: bandsAt([[0, HOT, 1], [0.5, p[4], 1]]),
    contact_rim: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    wave_back: bandsAt([[0, dust, 0.85], [0.5, dust, 0.6], [0.78, dust, 0.32]]),
    wave: bandsAt([[0, dustHi, 0.95], [0.3, dust, 0.85], [0.6, dust, 0.6]]),
    glints: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    chips: bandsAt([[0, p[2], 1], [0.6, p[2], 0.8], [0.85, p[2], 0.45]]),
    bank_back: bandsAt([[0, dust, 0.85], [0.5, dust, 0.55], [0.78, dust, 0.28]]),
    bank: bandsAt([[0, dustHi, 0.95], [0.4, dust, 0.8], [0.7, dust, 0.45]]),
  };
};

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  return [
    em({
      // Anticipation: the heel plants; a flat crescent of dirt flicks up ahead of the foot (+X, the slide direction).
      id: 'plant', phase: 'anticipation', lifetime: 0.4, size: 1, textureSheet: FLAT,
      colorOverLifetime: g.plant!, sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.4, 1], [1, 1.1]], render: arc(0.3, 0.09, 120),
    }),
    ...([['groove_l', 0.85, 22], ['groove_r', -0.85, -22]] as const).map(([id, z, rot]) => em({
      // Residue: two flat scrape grooves streaming back from the heels, parting into a V on the ground.
      id, phase: 'travel', loop: true, lifetime: [0.42, 0.5], size: 0.42, rotation: rot, maxParticles: 30,
      rate: 45, bursts: [], space: 'world', velocity: [-2.1, 0, z],
      colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 0.5], [0.12, 1], [0.7, 1], [1, 0.6]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    })),
    em({
      // Body: the wake, lobed dust that rolls back off the contact point and widens into a wedge.
      id: 'wave_back', phase: 'travel', loop: true, lifetime: [0.36, 0.44], size: [0.24, 0.3], maxParticles: 12,
      rate: 14, bursts: [{ time: 0, count: 2 }], space: 'world', speed: [0.6, 1.1],
      velocity: [-1.7, 0.35, 0], gravity: 1, rotation: [0, 360], colorOverLifetime: g.wave_back!,
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1.1], [1, 0]], render: puff,
    }),
    em({
      id: 'wave', phase: 'travel', loop: true, lifetime: [0.3, 0.36], size: [0.17, 0.22], maxParticles: 12,
      rate: 14, bursts: [{ time: 0, count: 2 }], space: 'world', speed: [0.6, 1.1],
      velocity: [-1.7, 0.4, 0], gravity: 1, rotation: [0, 360], colorOverLifetime: g.wave!,
      sizeOverLifetime: [[0, 0.3], [0.3, 1], [0.7, 1.05], [1, 0]], render: puff,
    }),
    ...([['contact_rim', 0.15, 1], ['contact', 0.085, 2]] as const).map(([id, size, order]) => em({
      // Core: the hot contact point where the heel scrapes the ground, a cream rim round a near-white centre, flickering.
      id, phase: 'travel', loop: true, lifetime: 0.1, size: [size * 0.85, size], rate: 24, maxParticles: 4,
      bursts: [{ time: 0, count: 1 }], colorOverLifetime: g[id]!, sizeOverLifetime: [[0, 1.25], [0.3, 1], [1, 0.85]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
    })),
    em({
      // Core: friction glints flicking back off the heel.
      id: 'glints', phase: 'travel', loop: true, lifetime: [0.08, 0.12], size: [0.04, 0.055], maxParticles: 10,
      rate: 30, bursts: [], space: 'world', speed: [0.2, 0.5], velocity: [-3.2, 0.7, 0],
      colorOverLifetime: g.glints!, render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    em({
      // Secondary: a few chips hop back and drop.
      id: 'chips', phase: 'travel', loop: true, lifetime: [0.35, 0.45], size: [0.045, 0.065], maxParticles: 4, rate: 5,
      bursts: [], space: 'world', speed: [0.4, 0.8], velocity: [-1.4, 1.8, 0],
      gravity: 9, rotation: [0, 360], collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
      colorOverLifetime: g.chips!, sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    em({
      // Stop: the last dust rolls back into the wake head (no separate cloud ahead of the slide).
      id: 'bank_back', phase: 'impact', lifetime: [0.42, 0.55], size: [0.26, 0.34], maxParticles: 6,
      bursts: [{ time: 0, count: 4 }], space: 'world', speed: [0.2, 0.4],
      velocity: [-1.1, 0.35, 0], gravity: 1, rotation: [0, 360], colorOverLifetime: g.bank_back!,
      sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.6, 0.9], [1, 0]], render: puff,
    }),
    em({
      id: 'bank', phase: 'impact', lifetime: [0.36, 0.48], size: [0.19, 0.25], maxParticles: 6,
      bursts: [{ time: 0, count: 4 }], space: 'world', speed: [0.2, 0.4],
      velocity: [-1.1, 0.4, 0], gravity: 1, rotation: [0, 360], colorOverLifetime: g.bank!,
      sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.6, 0.9], [1, 0]], render: puff,
    }),
  ];
};

export default defineEffect({
  id: 'movement/slide',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 9,
  phases: [
    { name: 'anticipation', start: 0, end: 0.1 },
    { name: 'travel', start: 0.1, end: 0.7 },
    { name: 'impact', start: 0.7, end: 0.78 },
    { name: 'dissipation', start: 0.78, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: look(EARTH) } },
  emitters: build(EARTH),
  rigView: 'elevated',
});
