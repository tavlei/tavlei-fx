// death/electrocute, toon, lightning (basic): a unit is shocked out of the world. A unit-sized stand-in silhouette (a
// tall hard capsule with a dark outline band, built in over the first frames: it swells from a faint sliver to full
// width) stands in a growing storm of short jagged arcs that crawl over its whole
// height (three aligned bands each: dark violet outline, blue body, near-white core) and spit crackle stars; the body
// flickers lit and dark, then flares white and is gone under a white-blue six-ray flash at chest height, with four long
// arcs and a spray of sparks thrown out and a thin ring on the ground that fades over three frames. A column of
// desaturated, lobed slate puffs rises where the body stood and shrinks away; a faint scorch steps out last.
// Placement: every layer above the ground rides an unseen carrier that flies up from the feet and fires its sub emitters
// where it dies (spec/src/bands.ts `carry`), so arcs, flash and smoke sit on the body, not at the ground point.
// The stand-in is part of the preview: in a game the capsule layers are the fallback silhouette when the effect plays
// without the unit's own shader. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];
/** Neutral as a cool slate (a pure grey ramp reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Per element: the unlit body, the smoke's dark and light bands (desaturated, below the arcs in value), the scorch. */
const REST: Record<string, [body: string, smokeDark: string, smokeLight: string, scorch: string]> = {
  lightning: ['#3a3866', '#4a4862', '#8a88a6', '#2a2858'],
  neutral: ['#33404f', '#46505e', '#8a95a3', '#253040'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const PEAK = 0.45; // the flash: end of the crawl
const CHEST = 0.85; // flash height
const BODY_W = 0.5;
const BODY_H = 1.6;
const DRIFT = 0.05; // stretched quads: a slow drift only sets the axis (length = size + speed * stretch)

const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });
const dir = (deg: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * DRIFT, Math.sin((deg * Math.PI) / 180) * DRIFT, 0];

/** Unseen carrier: no colour, a speck. */
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const carrier = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'bursts' | 'subEmitters'>): Emitter => ({
  phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 16, speed: 0, size: 0.01, rate: 0,
  shape: { type: 'point' }, space: 'world', colorOverLifetime: HIDDEN,
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  ...o,
});
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, maxParticles: 24, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});

/** One arc: three aligned stretched bolt quads (same head, axis, size), outline, dark blue body (a dark edge on light
 * backgrounds), near-white core. Hot for 60% of its life,
 * then one band cooler: a flicker. */
const arc = (id: string, L: Palette, o: { shape: 'a' | 'b'; deg: number; w: number; len: number; life: number; max: number }): Emitter[] =>
  ([['out', L[0], L[0]], ['body', L[1], L[1]], ['core', L[4], L[3]]] as const).map(([layer, hot, cool]) => sub({
    id: `${id}_${layer}`, lifetime: o.life, size: o.w, maxParticles: o.max, velocity: dir(o.deg),
    colorOverLifetime: bandsAt([[0, hot, 1], [0.6, cool, 1]]),
    sizeOverLifetime: [[0, 0.7], [0.2, 1.1], [0.6, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: (o.len - o.w) / DRIFT, texture: boltTex(o.shape, layer), blend: 'alpha', intensity: 1, order: 1 },
  }));

/** Crawl arcs: four families (shape, axis); each family's carriers die all over the body volume. Bursts thicken toward
 * the flash: one arc every ~0.07 s early, then pairs. Offsets differ per family, so the crawl is irregular. */
const FAMILIES = [
  { shape: 'a', deg: 70, offset: 0 },
  { shape: 'b', deg: 200, offset: 0.025 },
  { shape: 'a', deg: 120, offset: 0.045 },
  { shape: 'b', deg: -20, offset: 0.012 },
] as const;
const crawlBursts = (offset: number) => {
  const out: { time: number; count: number }[] = [];
  for (let t = offset; t < PEAK - 0.02; t += 0.055) out.push({ time: +t.toFixed(3), count: t < 0.15 && t > 0 ? 1 : 2 });
  return out;
};

const build = (L: Palette, [bodyC, smokeD, smokeL, scorchC]: [string, string, string, string]): Emitter[] => {
  const crawlSubs = FAMILIES.flatMap((f, i) => [
    ...arc(`arc${i}`, L, { shape: f.shape, deg: f.deg, w: 0.3, len: 0.66, life: 0.09, max: 12 }),
  ]);
  const peakArcs = ([['a', 40], ['b', 140], ['b', 215], ['a', 320]] as const).flatMap(([shape, deg], i) =>
    arc(`bolt${i}`, L, { shape, deg, w: 0.42, len: 1.3, life: 0.14, max: 1 }));
  const heartUp = carry([0, CHEST, 0], 0.05);
  return [
    // Residue: a faint flat scorch where the unit stood; it steps out last (almost nothing is left).
    {
      id: 'scorch', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.95, speed: 0, size: 0.95,
      rate: 0, bursts: [{ time: 0.03, count: 1 }], rotation: 20, shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, scorchC, 0.7], [0.55, scorchC, 0.45], [0.75, scorchC, 0.22], [0.9, scorchC, 0.08]]),
      sizeOverLifetime: [[0, 0.5], [0.08, 1.05], [0.2, 1], [1, 0.95]],
      render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order: -1 },
    },
    // Ground ring at the flash: thin, quick, fades over three frames.
    {
      id: 'ring', phase: 'impact', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.34, speed: 0, size: 1.7,
      rate: 0, bursts: [{ time: 0.02, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, L[2], 1], [0.35, L[1], 0.85], [0.65, L[1], 0.45]]),
      sizeOverLifetime: [[0, 0.35], [0.3, 1], [1, 1.25]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    },
    // Smoke: carriers fly up the body line and leave one lobed puff pair each (dark shadow lobe, lighter top lobe
    // drifting a little faster); the puffs rise, swell and shrink away. Lower value and saturation than the arcs.
    carrier({
      id: 'smoke_nodes', phase: 'impact', lifetime: [0.02, 0.2], bursts: [{ time: 0.03, count: 4 }, { time: 0.1, count: 3 }],
      shape: { type: 'sphere', radius: 0.18 }, speed: [0, 0.6], velocity: [0, 7, 0],
      subEmitters: [{ trigger: 'death', emitter: 'smoke' }, { trigger: 'death', emitter: 'smoke_top' }],
    }),
    sub({
      id: 'smoke', lifetime: [0.75, 0.95], size: [0.5, 0.62], maxParticles: 10, velocity: [0, 0.75, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, smokeD, 0.95], [0.6, smokeD, 0.7]]),
      sizeOverLifetime: [[0, 0.3], [0.18, 1], [0.7, 1.1], [1, 0.15]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'smoke_top', lifetime: [0.6, 0.75], size: [0.32, 0.4], maxParticles: 10, velocity: [0, 0.95, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, smokeL, 0.95], [0.6, smokeL, 0.7]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1], [1, 0.1]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // The stand-in: a disc stretched up from the feet (outline band, body). The body flickers dark and lit as the arcs
    // crawl, swells and flares white just before the flash, and is gone at the flash.
    ...(['body_out', 'body'] as const).map((id, i): Emitter => ({
      id, phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1, lifetime: PEAK + 0.06, speed: 0,
      size: i === 0 ? BODY_W + 0.07 : BODY_W, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      velocity: [0, -0.01, 0],
      colorOverLifetime: i === 0
        ? bandsAt([[0, L[0], 1], [0.72, L[1], 1]])
        : bandsAt([[0, bodyC, 0.6], [0.25, L[2], 1], [0.42, bodyC, 1], [0.72, L[3], 1]]),
      sizeOverLifetime: [[0, 0.2], [0.12, 0.4], [0.3, 0.8], [0.5, 1.04], [0.6, 1], [0.78, 1], [0.86, 1.08], [1, 1.14]],
      render: { mode: 'stretched', stretch: (BODY_H - BODY_W) / 0.01, texture: 'disc', blend: 'alpha', intensity: 1 },
    })),
    // Crawl: carriers fly up from the feet at random speeds and lives and fire an arc (and sometimes a crackle star)
    // where they stop, anywhere over the body's height.
    ...FAMILIES.map((f, i) => carrier({
      id: `crawl${i}`, lifetime: [0.02, 0.19], bursts: crawlBursts(f.offset), maxParticles: 8,
      shape: { type: 'sphere', radius: 0.2 }, speed: [0, 1.4], velocity: [0, 7.5, 0],
      subEmitters: [
        { trigger: 'death', emitter: `arc${i}_out` }, { trigger: 'death', emitter: `arc${i}_body` },
        { trigger: 'death', emitter: `arc${i}_core` }, ...(i % 2 === 0 ? [{ trigger: 'death' as const, emitter: 'crackle' }] : []),
      ],
    })),
    ...crawlSubs,
    sub({
      id: 'crackle', lifetime: [0.12, 0.2], size: [0.1, 0.15], maxParticles: 16, speed: [0.6, 1.4],
      shape: { type: 'sphere', radius: 0.05 }, rotation: [0, 90], gravity: 3,
      colorOverLifetime: bandsAt([[0, L[4], 1], [0.4, L[3], 1], [0.75, L[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.2], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The flash at chest height: a six-ray burst in three bands (blue outline, pale body, white core), each smaller
    // and shorter-lived, four long arcs thrown out of it and a spray of sparks that fall and bounce.
    carrier({
      id: 'heart', phase: 'impact', lifetime: 0.05, bursts: [{ time: 0, count: 1 }], maxParticles: 1, velocity: heartUp,
      subEmitters: [
        ...['flash_out', 'flash', 'flash_core', 'sparks'].map((e) => ({ trigger: 'death' as const, emitter: e })),
        ...peakArcs.map((e) => ({ trigger: 'death' as const, emitter: e.id })),
      ],
    }),
    sub({
      id: 'flash_out', lifetime: 0.17, size: 2.4, rotation: 12,
      colorOverLifetime: bandsAt([[0, L[0], 1], [0.6, L[0], 0.7]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.12], [1, 0.55]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
    }),
    sub({
      id: 'flash', lifetime: 0.14, size: 1.9, rotation: 12,
      colorOverLifetime: bandsAt([[0, L[2], 1], [0.6, L[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.22, 1.12], [1, 0.5]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
    }),
    sub({
      id: 'flash_core', lifetime: 0.11, size: 1.35, rotation: 42,
      colorOverLifetime: bandsAt([[0, L[4], 1], [0.65, L[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
    }),
    ...peakArcs.map((e) => ({ ...e, render: { ...e.render, order: 2 } })),
    sub({
      id: 'sparks', lifetime: [0.35, 0.55], size: [0.11, 0.16], maxParticles: 14, bursts: [{ time: 0.02, count: 11 }],
      speed: [1.6, 2.8], shape: { type: 'sphere', radius: 0.1 }, gravity: 7, rotation: [0, 90],
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.3 },
      colorOverLifetime: bandsAt([[0, L[4], 1], [0.3, L[3], 1], [0.65, L[2], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.7, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    }),
  ];
};

const grads = (p: Palette, r: [string, string, string, string]) =>
  Object.fromEntries(build(p, r).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'death/electrocute',
  style: 'toon',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: PEAK },
    { name: 'impact', start: PEAK, end: 0.68 },
    { name: 'linger', start: 0.68, end: 1.05 },
    { name: 'dissipation', start: 1.05, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: {
    lightning: { gradients: grads(LIGHTNING, REST.lightning!) },
    neutral: { gradients: grads(NEUTRAL, REST.neutral!) },
  },
  emitters: build(LIGHTNING, REST.lightning!),
  lights: [
    { id: 'crawl_light', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0.4], [0.2, 1], [0.3, 0.5], [0.55, 1.2], [0.65, 0.6], [0.85, 1.4], [1, 1.6]], range: 2.5 },
    { id: 'flash_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 3], [0.5, 1.6], [1, 0.4]], range: 3.5 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 30, seconds: 0.1 }] },
});
