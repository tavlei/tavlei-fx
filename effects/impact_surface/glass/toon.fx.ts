// impact_surface/glass, toon (physical): a shot hits a pane of glass lying on the ground. Impact: an eight-point
// sparkle (two outlined four-point stars, one turned 45 degrees) pops for two frames while a thin spider-web crack
// grows out of the hit: eight straight radial cracks at half length (frame 1), at full length (frame 2), then an inner
// ring of short chords between them (frame 3) and an outer ring (frame 4). Every crack line is a thin tapered blade with
// a dark slate outline band and a white core that cools to ice. Bright angular shards fly up and out: tapered blades
// that stretch along their flight and turn as they arc over, and wider triangle chips at random angles; both flash
// white and steel blue in turn as they tumble, and land. Linger: outlined glints twinkle on and off over several frames.
// No dust. Dissipation: the web steps down in alpha (stepped dissolve) and is gone by the last frame.
// Own cold glass ramp and an explicit neutral element (cool slate ramp, mapped stop by stop); every band has its own
// luminance. Basic tier, elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cold glass ramp, dark to light: outline slate, steel body, cold rim, ice highlight, near-white glint. */
const GLASS: Palette = ['#1a2636', '#3d6280', '#7cb0d0', '#c6eaf6', '#f6fdff'];
const p = GLASS;
/** Cool slate ramp for the explicit neutral element, dark to light (as death/electrocute): outline, body, rim, core. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Neutral gradients: every colour of the authored ones swapped through `map` (band times and alphas kept). */
const recolour = (g: Gradient, map: Record<string, string>): Gradient => g.map((k) => ({ ...k, color: map[k.color] ?? k.color }));
/** Own ramp -> neutral, stop by stop. */
const toNeutral = (): Record<string, string> => Object.fromEntries(GLASS.map((c, i) => [c, NEUTRAL[i]!]));

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'star' | 'streak';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const streak = (stretch: number) => ({ mode: 'stretched' as const, stretch, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 });
const ground = { plane: 'ground' as const, bounce: 0.25, dampen: 0.6, lifetimeLoss: 0.15 };
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

// ---- Spider-web crack -------------------------------------------------------------------------------------------
/** End of the web: everything in it has stepped out by then. */
const WEB_END = 0.95;
/** Line widths (m): the dark outline band and the white core inside it. */
const W_OUT = 0.19;
const W_CORE = 0.08;
/** Slow drift that only sets a line's axis (bands.ts `capsule`). */
const DRIFT = 0.05;
/** Radial cracks: [angle (degrees), length (m)], uneven on purpose. */
const SPOKES: [number, number][] = [[8, 1.7], [55, 1.3], [101, 1.75], [148, 1.4], [196, 1.7], [243, 1.25], [289, 1.6], [334, 1.45]];
const dirOf = (deg: number): Vec3 => [Math.cos((deg * Math.PI) / 180), 0, Math.sin((deg * Math.PI) / 180)];
/** Outline: dark slate, steps down in alpha at the end. Core: white for a frame, then ice, then steps down. */
const lineOut = bandsAt([[0, p[0], 1], [0.72, p[0], 0.6], [0.86, p[0], 0.28]]);
/** Burst at absolute time `t`: impact-phase bursts only fire inside the phase (0-0.08), later ones go on the linger. */
const at = (t: number) => (t < 0.08 ? { phase: 'impact' as const, bursts: [{ time: t, count: 1 }] } : { phase: 'linger' as const, bursts: [{ time: t - 0.08, count: 1 }] });
const lineCore = bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.72, p[3], 0.6], [0.86, p[3], 0.28]]);

/**
 * One radial crack at `share` of its length, from the hit outward: a stretched blade whose round head sits on the hit
 * and whose tail tapers out along the spoke (it drifts a few cm the other way, which only sets its axis).
 */
function spoke(i: number, share: number, time: number, life: number, tag: string): Emitter[] {
  const [deg, len] = SPOKES[i]!;
  const d = dirOf(deg);
  const v: Vec3 = [-d[0] * DRIFT, 0, -d[2] * DRIFT];
  const band = (id: string, w: number, extra: number, grad: Gradient): Emitter => em({
    id, ...at(time), lifetime: life, size: w, velocity: v, colorOverLifetime: grad,
    render: streak((len * share + extra - w) / DRIFT),
  });
  return [band(`web${tag}_out_${i}`, W_OUT, 0.06, lineOut), band(`web${tag}_${i}`, W_CORE, 0, lineCore)];
}

/**
 * Ring chords between neighbouring spokes at radius `r` (slightly uneven), each dropped at its head by a hidden carrier
 * and drawn as two concentric bands of one capsule stroke (same `reach`, so they share the stroke).
 */
function ring(tag: string, r: number, time: number): Emitter[] {
  const carrierLife = 0.05;
  const out: Emitter[] = [];
  SPOKES.forEach(([deg, len], i) => {
    const [deg2, len2] = SPOKES[(i + 1) % SPOKES.length]!;
    const ri = Math.min(r * (1 + 0.08 * Math.sin(i * 2.3)), len * 0.92);
    const rj = Math.min(r * (1 + 0.08 * Math.sin((i + 1) * 2.3)), len2 * 0.92);
    const a = dirOf(deg).map((c) => c * ri) as Vec3;
    const b = dirOf(deg2).map((c) => c * rj) as Vec3;
    const reach = 0.05;
    const capOut = capsule(a, b, W_OUT, { drift: DRIFT, reach });
    const capCore = capsule(a, b, W_CORE, { drift: DRIFT, reach });
    const life = WEB_END - time - carrierLife;
    const id = `ring${tag}_${i}`;
    out.push(
      em({
        id: `${id}_seed`, ...at(time), lifetime: carrierLife, size: 0.05, velocity: carry(capOut.head, carrierLife),
        colorOverLifetime: hidden, render: sprite('disc'),
        subEmitters: [{ trigger: 'death', emitter: `${id}_out` }, { trigger: 'death', emitter: id }],
      }),
      em({ id: `${id}_out`, sub: true, phase: undefined, space: 'world', lifetime: life, size: W_OUT, velocity: capOut.velocity, colorOverLifetime: lineOut, render: streak(capOut.stretch) }),
      em({ id, sub: true, phase: undefined, space: 'world', lifetime: life, size: W_CORE, velocity: capCore.velocity, colorOverLifetime: lineCore, render: streak(capCore.stretch) }),
    );
  });
  return out;
}

const web: Emitter[] = [
  // Frame 1: half-length spokes; frame 2 on: full length; frames 3 and 4: inner and outer chord rings.
  ...SPOKES.flatMap((_, i) => spoke(i, 0.5, 0, 0.09, 'a')),
  ...SPOKES.flatMap((_, i) => spoke(i, 1, 0.09, WEB_END - 0.09, '')),
  ...ring('a', 0.5, 0.11),
  ...ring('b', 1.0, 0.19),
];

// ---- Shards, glints, flash --------------------------------------------------------------------------------------
/** Tumble flicker: white, steel, white, cold blue: the faces catch the light in turn. */
const flicker = (t0: number) => bandsAt([[0, p[4], 1], [t0, p[1], 1], [t0 + 0.22, p[4], 1], [t0 + 0.32, p[2], 1]]);
/** Twinkle: on, off, on, off, a last small flash; each glint lives long enough to show it over several frames. */
const twinkle: [number, number][] = [[0, 0.2], [0.08, 1.2], [0.2, 0.9], [0.3, 0], [0.42, 0], [0.5, 1], [0.6, 0.7], [0.7, 0], [0.8, 0], [0.86, 0.6], [1, 0]];
const glintSub = { sub: true, phase: undefined, space: 'world' as const, maxParticles: 8, lifetime: 0.62, gravity: 0.6, rotation: 12 };
const SPARKLE: [number, number][] = [[0, 0.6], [0.3, 1.2], [1, 0.3]];

const emitters: Emitter[] = [
  ...web,
  // Shards: long sharp blades thrown up and out; they stretch along their flight, turn as they arc over, and land.
  em({
    id: 'shards', phase: 'impact', lifetime: [0.6, 0.8], size: [0.17, 0.23], speed: [2.2, 3.4], maxParticles: 16,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 3.8, 0], gravity: 10,
    collision: ground, colorOverLifetime: flicker(0.16), sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.4]], render: streak(0.1),
  }),
  // Chips: wider triangle shards at random angles, tumbling up and down (their faces flash in turn).
  em({
    id: 'chips', phase: 'impact', lifetime: [0.6, 0.8], size: [0.3, 0.42], speed: [1.4, 2.6], maxParticles: 10,
    bursts: [{ time: 0.01, count: 9 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 4.2, 0], gravity: 10,
    rotation: [0, 360], collision: ground, colorOverLifetime: flicker(0.24), sizeOverLifetime: [[0, 0.6], [0.1, 1], [0.85, 1], [1, 0.4]],
    render: sprite('streak'),
  }),
  // Glint carriers: unseen, they fly out with the shards and drop a twinkling glint where each one dies.
  em({
    id: 'glint_seed', phase: 'impact', lifetime: [0.06, 0.32], size: 0.05, speed: [1.2, 2.4], maxParticles: 8,
    bursts: [{ time: 0.02, count: 7 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 1.6, 0], gravity: 3,
    colorOverLifetime: hidden, render: sprite('disc'),
    subEmitters: [{ trigger: 'death', emitter: 'glint_back' }, { trigger: 'death', emitter: 'glint' }],
  }),
  em({ id: 'glint_back', ...glintSub, size: 0.62, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: twinkle, render: sprite('star', 1) }),
  em({ id: 'glint', ...glintSub, size: 0.46, colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), sizeOverLifetime: twinkle, render: sprite('star', 1) }),
  // Flash: an eight-point sparkle (two outlined four-point stars, 45 degrees apart), two frames, over everything.
  em({ id: 'flash_back', phase: 'impact', lifetime: 0.13, size: 2.5, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: SPARKLE, render: sprite('star', 1) }),
  em({ id: 'flash2_back', phase: 'impact', lifetime: 0.11, size: 1.6, rotation: 45, colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: SPARKLE, render: sprite('star', 1) }),
  em({ id: 'flash', phase: 'impact', lifetime: 0.12, size: 2.05, colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]), sizeOverLifetime: SPARKLE, render: sprite('star', 1) }),
  em({ id: 'flash2', phase: 'impact', lifetime: 0.1, size: 1.25, rotation: 45, colorOverLifetime: bandsAt([[0, p[4], 1]]), sizeOverLifetime: SPARKLE, render: sprite('star', 1) }),
];

export default defineEffect({
  id: 'impact_surface/glass',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) },
    neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, recolour(e.colorOverLifetime, toNeutral())])) },
  },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 32, seconds: 0.06 }] },
  rigView: 'elevated',
});
