// weather/snow, realistic (ice; idle): a steady snowfall over the whole view, in three depths, with a gust rhythm.
// Far: a sheet of fine faint flakes across the whole frame (circle shape, a vertical disc wider than the view). Mid: the
// body of the snowfall, clump flakes (procedural textures/procedural/snow_flake.png: one soft white body with a faint
// soft near-white fleck, slightly darker cool core, no rim, so they read on a dark and a light ground) on a slow noise sway,
// filling the view top to bottom. Near: a few big out-of-focus flakes falling faster past the camera
// (snow_flake_soft.png, the same clump blurred), faint so they frame the view and never hide it. Gusts: twice per loop
// the wind builds over a few frames, blows thin streaks of flakes sideways in the same direction the snow drifts, and
// dies away again (many small staggered bursts that ramp up and down). Cool near-white snow, never grey ash.
// Loop: steady rates whose count per loop period is a whole number, random start positions, wide lifetime ranges, so
// there is no seam and no cohort pulse; the gusts are bursts inside the loop phase (they repeat every period) and are
// gone at the loop's ends. Intro: a prewarm burst of every steady layer, so frame 1 already looks like steady snow;
// frame 12 (outro, still snowing at the loop rate) matches it. Numbers are art, tuned by eye on the renders; none is
// a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp (#0c2438 #2a6f9c #5ec4e6 #b5ebf7 #f2fcff) as a cool cast on snow: the flake body a
 * near-white with a faint cool tint, a small soft fleck with no rim: bright on a dark ground, a faint grey-blue fleck
 * on a light one (the texture's slightly darker core), never a blue disc or grey ash. The far sheet and gust streaks a step cooler and deeper. */
const FLAKE = '#a4b6c9';
const FAR = '#7c96b0';
const GUST = '#6e88a4';
const NEAR = '#7a8c9e';
const FLAKE_TEX = { file: 'textures/procedural/snow_flake.png' } as const;
const SOFT_TEX = { file: 'textures/procedural/snow_flake_soft.png' } as const;

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
/** Fall with a light wind to the right (m/s). */
const FALL: [number, number, number] = [0.22, -0.75, 0];
/** Slow sway: a low-frequency noise field pushes the flakes side to side. */
const SWAY = { strength: 0.35, frequency: 0.6, scrollSpeed: 0.3, octaves: 2 as const };
/** Gust times inside the 4 s loop period (s from the loop start). */
const GUSTS = [0.2, 2.3];

/** Fade in over the first tenth of life, fade out over the last (no flake pops in or out of thin air). */
const fadeLine = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: 0.1, color, a }, { t: 0.85, color, a }, { t: 1, color, a: 0 },
];

/** The prewarm copy is already there at the first frame: it starts at its full alpha instead of fading in. */
const prewarmed = (g: Gradient): Gradient => g.map((k, i) => (i === 0 ? { ...k, a: g[1]!.a } : k));

/** A loop layer, its intro copy (a prewarm burst, then the loop rate) and its outro copy (keeps falling at the loop rate). */
const both = (e: Emitter, introBurst: number): Emitter[] => [
  // The prewarm flakes are caught at every point of their fall, so their remaining lives spread from almost nothing to a
  // full life: the intro cohort thins out evenly while the loop rate fills in (no density bump at the seam).
  { ...e, id: `${e.id}_in`, phase: 'intro', bursts: [{ time: 0, count: introBurst }], colorOverLifetime: prewarmed(e.colorOverLifetime),
    lifetime: [0.2, Array.isArray(e.lifetime) ? e.lifetime[1] : e.lifetime] },
  { ...e, phase: 'loop' },
  { ...e, id: `${e.id}_out`, phase: 'outro', loop: false },
];

/** A gust: many small staggered bursts over ~1.4 s whose counts ramp up and back down, so the wind builds over a few
 * frames, peaks and dies away instead of switching on and off as a sheet. */
const GUST_RAMP = [3, 6, 10, 14, 17, 18, 17, 14, 10, 7, 4, 2];
const gustBursts = (scale: number) => GUSTS.flatMap((t) => GUST_RAMP.map((n, i) => ({ time: t + i * 0.12, count: Math.round(n * scale) })));

const emitters: Emitter[] = [
  // Far sheet: fine faint flakes across the whole frame, behind the action.
  ...both({
    id: 'far', anchor: 'source', loop: true, rate: 120, bursts: [], maxParticles: 700,
    lifetime: [3.5, 5.5], speed: [0, 0.05], size: [0.03, 0.04],
    shape: { type: 'circle', radius: 4.2 }, space: 'world', velocity: FALL, noise: SWAY,
    colorOverLifetime: fadeLine(FAR, 0.8),
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }, 480),
  // Mid volume: the body of the snowfall, clump flakes tumbling through the space around the target.
  ...both({
    id: 'mid', anchor: 'source', loop: true, rate: 240, bursts: [], maxParticles: 1500,
    lifetime: [3.5, 5.5], speed: [0, 0.08], size: [0.1, 0.14], rotation: [0, 360],
    shape: { type: 'sphere', radius: 3.8 }, space: 'world', velocity: [0.2, -0.6, 0], noise: SWAY,
    colorOverLifetime: fadeLine(FLAKE, 0.88),
    render: { mode: 'billboard', texture: FLAKE_TEX, blend: 'alpha', intensity: 1 },
  }, 480),
  // Gusts: thin streaks of flakes blown to the right, twice per loop, building and dying over a few frames.
  {
    id: 'gust', phase: 'loop', anchor: 'source', loop: true, rate: 0, bursts: gustBursts(1.2), maxParticles: 500,
    lifetime: [1.0, 1.6], speed: [0, 0.1], size: [0.035, 0.05], rotation: [0, 360],
    shape: { type: 'circle', radius: 3.6 }, space: 'world', velocity: [1.8, -0.9, 0],
    noise: { strength: 0.6, frequency: 0.8, scrollSpeed: 0.8, octaves: 2 },
    colorOverLifetime: fadeLine(GUST, 0.6),
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  // Near: a few big out-of-focus flakes falling faster past the camera (parallax), faint so they never hide the view.
  ...both({
    id: 'near', anchor: 'source', loop: true, rate: 24, bursts: [], maxParticles: 120,
    lifetime: [2.4, 3.4], speed: [0, 0.1], size: [0.45, 0.7], rotation: [0, 360],
    shape: { type: 'sphere', radius: 4.6 }, space: 'world', velocity: [0.4, -1.3, 0], noise: SWAY,
    colorOverLifetime: fadeLine(NEAR, 0.14),
    render: { mode: 'billboard', texture: SOFT_TEX, blend: 'alpha', intensity: 1, order: 1 },
  }, 45),
];

export default defineEffect({
  id: 'weather/snow',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 7,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  // Draw order: far, mid, gusts, near on top. Rates x 4 s loop period are whole numbers.
  emitters,
});
