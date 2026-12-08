// weather/spores, toon (nature, poison; idle): glowing spores drifting slowly up over the whole view, the mood of a
// spore forest or a poisoned marsh. A spore is one sprite (textures/toon/orb_halo.png) cut by a ramp into flat bands:
// a hard halo of low alpha (the glow, never far past the spore), a dark rim, a mid body and a pale core, the brightest
// value of the effect. Spores pop in from a bud with a scale overshoot, rise on a gently curving path (a drift bent
// by a small gravity), breathe once and shrink out in hard steps. Only a few big hero spores carry the pale core; more
// small spores sit a value band lower, a far layer of tiny dim spores rises slower (depth), and tiny motes waver up
// faster in a mid tone. Nature adds tumbling leaf bits, poison rising bubbles (dark-rimmed pale balls) that swell and
// pop into a small star. Small and spread out, so it never hides gameplay (idle).
// Spores come from fixed spots over the view, each fired by an unseen carrier on a period that divides the loop
// period (as environment_loop/fireflies), so the field repeats every loop period exactly (no seam); the spots come on
// through the intro, and a few seed spores already mid-flight at t = 0 keep the first frames from being empty. The
// small layers (motes, leaves, bubbles) are random at constant rates over a flat sheet facing the view.
// Outro: the carriers stop; the spores already on their way still bloom and drift out.
// Materials carry a spore sprite's colour and are not overridden per element, so each spore layer exists once per
// element and shows only for its own (zero alpha for the other one).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, STEP } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'nature' | 'poison';
const ELS: El[] = ['nature', 'poison'];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A layer shown only for its element: zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.6;
const LOOP_END = 4.6;
const END = 5.2;
/** The whole view: a flat circle facing the camera. */
const VOLUME = { type: 'circle' as const, radius: 2.5 };
const RISE: [number, number, number] = [0.02, 0.22, 0];
const WAVER = { strength: 0.22, frequency: 0.7, scrollSpeed: 0.3, octaves: 1 as const };
/** Pop in with an overshoot, breathe twice (a small squash), shrink away over the last frames. */
const BREATHE: [number, number][] = [[0, 0], [0.06, 1.3], [0.13, 1], [0.35, 0.86], [0.55, 1], [0.75, 0.86], [0.88, 0.9], [1, 0]];
/** A spore: pops in from a small bud with an overshoot (0.3 -> 1.25 -> 1), holds with one slow breath, then shrinks
 * out in hard steps (1 -> 0.65 -> 0.35 -> gone), never at full size. */
const POP: [number, number][] = [
  [0, 0.3], [0.14, 1.25], [0.28, 1], [0.5, 0.92], [0.7, 1], [0.76, 1], [0.77, 0.65], [0.87, 0.65], [0.88, 0.35], [0.97, 0.35], [1, 0],
];
/** Seed particles are already mid-flight at t = 0: they start at full size (no pop), then follow the layer's curve. */
const seeded = (c: [number, number][]): [number, number][] => [[0, 1], ...c.filter(([t]) => t >= 0.2)];

/** A drifting layer: a seed burst, then the same constant rate through intro, loop and outro (same look). The seed
 * puts the steady count (rate x mean life) in at t = 0 with lifetimes spread from almost 0 to full, the remaining
 * lives of a steady loop, so the count is steady from the first frame. */
const drift = (id: string, o: Partial<Emitter> & Pick<Emitter, 'size' | 'colorOverLifetime' | 'render'>, rate: number, max: number): Emitter[] => {
  const base = {
    anchor: 'source' as const, loop: true, maxParticles: max, lifetime: [1.5, 1.9] as [number, number], speed: 0,
    shape: VOLUME, space: 'world' as const, velocity: RISE, noise: WAVER, sizeOverLifetime: BREATHE, bursts: [], ...o,
  };
  const life = base.lifetime as [number, number];
  return [
    {
      ...base, id: `${id}_seed`, phase: 'intro', loop: false, rate: 0, lifetime: [0.1, life[1]], sizeOverLifetime: seeded(base.sizeOverLifetime as [number, number][]),
      bursts: [{ time: 0, count: Math.round((rate * (life[0] + life[1])) / 2) }],
    },
    { ...base, id: `${id}_in`, phase: 'intro', rate },
    { ...base, id, phase: 'loop', rate },
    { ...base, id: `${id}_out`, phase: 'outro', loop: false, rate },
  ];
};

const SPORE = { file: 'textures/toon/orb_halo.png' } as const;
const ORB = { file: 'textures/toon/orb.png' } as const;
const white = bandsAt([[0, '#ffffff', 1]]);


/** Loop period (s). Spores come from fixed spots, each on a period that divides it, so the field repeats every loop
 * period exactly (no seam) while different periods and phases keep it irregular to the eye. */
const PERIOD = LOOP_END - INTRO;
const PERIODS = [PERIOD / 2, PERIOD / 3] as const;
/** A spore lives most of its spot's period, so a spot never shows two spores on one path. */
const LIVES = PERIODS.map((p) => Math.round(p * 0.85 * 60) / 60);
const FAR_LIFE = LIVES[0]!;
/** Drifts `[vx, vy, bend]`: rise (m/s) with a little sideways drift; bend is a gravity (m/s^2, - lifts, + slows). */
const DRIFTS: [number, number, number][] = [[0.05, 0.16, -0.06], [-0.06, 0.2, 0.05], [0.02, 0.14, -0.08], [-0.03, 0.22, 0.04]];
const FAR_DRIFTS: [number, number, number][] = [[0.03, 0.1, -0.03], [-0.03, 0.12, 0.02]];

/** Fixed pseudo-random spots round the anchor `[x, y, z, phase 0..1]` (a small LCG; art, not a target). */
function spots(n: number, seed: number, rx: number, ry: [number, number], z: number): [number, number, number, number][] {
  let x = seed;
  const r = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  return Array.from({ length: n }, () => [(r() * 2 - 1) * rx, ry[0] + r() * (ry[1] - ry[0]), z + (r() - 0.5) * 0.2, r()]);
}
/** A few big hero spores (the pale core) and more small ones a value band lower. */
const HERO = spots(5, 13, 1.9, [-1.6, 1.3], 0.3);
/** Hero `[drift, period class]` kinds, one emitter each. */
const HERO_KINDS: [number, number][] = [[0, 0], [1, 1], [2, 0], [3, 1]];
const SMALL = spots(13, 5, 2.2, [-2.0, 1.7], 0.1);
const FAR = spots(26, 31, 2.4, [-1.9, 1.9], -0.8);

const hidden = bandsAt([[0, '#ffffff', 0]]);
/** One spore: fired on a spot by its carrier, it pops in, rises on its drift (no noise: it must repeat exactly). */
const spore = (id: string, [vx, vy, g]: [number, number, number], size: number, life: number, material: string, order: number, colorOverLifetime: Gradient, curve: [number, number][] = [[0, 0], [0.1, 1.15], [0.2, 1], [0.85, 1], [1, 0]]): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 16, lifetime: life, speed: 0, size, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [vx, vy, 0], gravity: g,
  colorOverLifetime, sizeOverLifetime: curve,
  render: { mode: 'billboard', texture: material.startsWith('far') ? ORB : SPORE, blend: 'alpha', intensity: 1, material, ...(order ? { order } : {}) },
});
/** An unseen carrier: born at the anchor every `period` s, it moves to its spot and fires its spores there on death;
 * its travel time sets the spot's phase. A loop rate fires its first particle one step after the loop starts
 * (spec/test-vectors/emission.json), so the intro copy fires exactly one period before the loop's first spore, or not
 * at all when that falls before the intro: the spots come on through the intro, never two spores on one path. */
const carrier = (id: string, phase: 'intro' | 'loop', [x, y, z, k]: [number, number, number, number], period: number, subs: string[]): Emitter[] => {
  const travel = Math.round(k * period * 60) / 60;
  const life = phase === 'loop' ? Math.max(0.1, travel) : INTRO + STEP + Math.max(0.1, travel) - period;
  if (life < 0.1) return [];
  return [{
    id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 4, lifetime: life, speed: 0, size: 0.01,
    rate: phase === 'loop' ? 1 / period : 0, bursts: phase === 'loop' ? [] : [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', velocity: carry([x, y, z], life), colorOverLifetime: hidden,
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }];
};
const carriers: Emitter[] = [
  ...HERO.flatMap((p, i) => (['intro', 'loop'] as const).flatMap((ph) => {
    const [d, j] = HERO_KINDS[i % HERO_KINDS.length]!;
    return carrier(`${ph}_hero${i}`, ph, p, PERIODS[j]!, ELS.map((m) => `spore_${m}${d}_${j}`));
  })),
  ...SMALL.flatMap((p, i) => (['intro', 'loop'] as const).flatMap((ph) => {
    const d = i % DRIFTS.length, j = (i >> 2) % 2;
    return carrier(`${ph}_small${i}`, ph, p, PERIODS[j]!, ELS.map((m) => `small_${m}${d}_${j}`));
  })),
  ...FAR.flatMap((p, i) => (['intro', 'loop'] as const).flatMap((ph) =>
    carrier(`${ph}_far${i}`, ph, p, PERIODS[0], ELS.map((m) => `far_${m}${i % FAR_DRIFTS.length}`)))),
];

/** Every layer for one element look (`el` = the element these gradients are for). */
const layers = (el: El): Emitter[] => {
  const R = RAMPS[el];
  return [
    // Draw order: far spores, motes, flavour, near spores on top. Rates x 4 s loop period are whole.
    // Far spores: smaller, slower, dimmer (no pale core), behind the rest; fired on fixed spots (see `spots`).
    ...ELS.flatMap((m) => FAR_DRIFTS.map((d, i) => spore(`far_${m}${i}`, d, 0.085, FAR_LIFE, `far_${m}`, 0, only(el, m, white), POP))),
    // Motes: tiny mid-tone dots rising faster through the spores.
    ...drift('motes', {
      size: [0.04, 0.05], lifetime: [1.3, 1.5], velocity: [0.03, 0.36, 0], noise: { strength: 0.18, frequency: 1.1, scrollSpeed: 0.4, octaves: 1 },
      sizeOverLifetime: [[0, 0], [0.1, 1.25], [0.2, 1], [0.85, 1], [1, 0]],
      colorOverLifetime: bandsAt([[0, R[2], 1], [0.55, R[1], 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }, 20, 48),
    // Nature: small leaf bits tumbling up on the same air, two flat greens.
    ...drift('leaves', {
      size: [0.16, 0.19], rotation: [0, 360], lifetime: [2.2, 2.4], velocity: [0.08, 0.14, 0],
      sizeOverLifetime: [[0, 0], [0.08, 1.25], [0.16, 1], [0.32, 0.55], [0.48, 1], [0.66, 0.55], [0.84, 1], [1, 0]],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, R[3], 1], [0.5, R[2], 1]])),
      render: { mode: 'stretched', stretch: 0.25, texture: { file: 'textures/toon/leaf.png' }, blend: 'alpha', intensity: 1 },
    }, 3, 14),
    // Poison: bubbles rising and wobbling (a pale ball with a dark rim and a cream glint) that swell and pop into a
    // small star at the end of life.
    ...drift('bubbles', {
      size: [0.1, 0.12], lifetime: [1.8, 2.0], velocity: [0, 0.3, 0], noise: { strength: 0.14, frequency: 1.0, scrollSpeed: 0.4, octaves: 1 },
      sizeOverLifetime: [[0, 0], [0.08, 1.25], [0.16, 1], [0.84, 1.1], [0.93, 1.35], [1, 0]],
      colorOverLifetime: only(el, 'poison', white),
      subEmitters: [{ trigger: 'death', emitter: 'pop' }],
      render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'bubble' },
    }, 5, 16),
    {
      id: 'pop', sub: true, anchor: 'source', loop: false, maxParticles: 12, lifetime: 0.25, speed: 0, size: 0.13, rate: 0,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', rotation: [0, 360],
      sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [0.6, 0.8], [1, 0]],
      colorOverLifetime: only(el, 'poison', bandsAt([[0, R[3], 1], [0.5, R[2], 1]])),
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    // Seed spores: already mid-flight at t = 0 (full size, the rest of a life), so the first frames are not empty
    // while the spots come on through the intro; the last of them is gone before the loop's first seam frame.
    ...ELS.map((m): Emitter => ({
      id: `seed_${m}`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 12, lifetime: [0.3, 1.4], speed: 0,
      size: 0.14, rate: 0, bursts: [{ time: 0, count: 6 }], shape: VOLUME, space: 'world', velocity: [0, 0.18, 0],
      colorOverLifetime: only(el, m, white), sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.65], [0.8, 0.65], [0.81, 0.35], [0.96, 0.35], [1, 0]],
      render: { mode: 'billboard', texture: SPORE, blend: 'alpha', intensity: 1, material: `small_${m}` },
    })),
    // Two hero seeds the same way, so the first frames already have a focus.
    ...ELS.map((m): Emitter => ({
      id: `seed_hero_${m}`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 4, lifetime: [0.7, 1.2], speed: 0,
      size: 0.26, rate: 0, bursts: [{ time: 0, count: 2 }], shape: { type: 'circle', radius: 1.6 }, space: 'world', velocity: [0, 0.14, 0],
      colorOverLifetime: only(el, m, white), sizeOverLifetime: [[0, 1], [0.6, 1], [0.61, 0.65], [0.8, 0.65], [0.81, 0.35], [0.96, 0.35], [1, 0]],
      render: { mode: 'billboard', texture: SPORE, blend: 'alpha', intensity: 1, material: `spore_${m}`, order: 1 },
    })),
    // Small near spores: the same banded orb, smaller and a value band lower (no pale core).
    ...ELS.flatMap((m) => DRIFTS.flatMap((d, i) => LIVES.map((life, j) =>
      spore(`small_${m}${i}_${j}`, d, 0.13, life, `small_${m}`, 0, only(el, m, white), POP)))),
    // Hero spores: few and big, the banded glowing orb (halo, dark rim, body, pale core), the brightest value; on top.
    ...ELS.flatMap((m) => HERO_KINDS.map(([i, j]) =>
      spore(`spore_${m}${i}_${j}`, [DRIFTS[i]![0], DRIFTS[i]![1] * 0.8, DRIFTS[i]![2]], 0.26, LIVES[j]!, `spore_${m}`, 1, only(el, m, white), POP))),
  ];
};
const grads = (el: El) => Object.fromEntries([...layers(el), ...carriers].map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** The spore sprite's value cut into hard bands: pale halo (grey 0, low alpha), dark rim, body, pale core. */
const sporeMat = (R: Palette) => ({
  nodes: [{ node: 'ramp' as const, input: 'luma' as const, gradient: bandsAt([[0, R[2], 1], [0.2, R[1], 1], [0.3, R[2], 1], [0.62, R[4], 1]]) }],
});
/** Small spores: a value band lower, no pale core (halo, dark rim, body, light-green inner). */
const smallMat = (R: Palette) => ({
  nodes: [{ node: 'ramp' as const, input: 'luma' as const, gradient: bandsAt([[0, R[2], 1], [0.2, R[1], 1], [0.34, R[2], 1], [0.7, R[3], 1]]) }],
});
/** Far spores: dimmer, no pale core. */
const far = (R: Palette) => ({
  nodes: [{ node: 'ramp' as const, input: 'luma' as const, gradient: bandsAt([[0, R[1], 1], [0.35, R[2], 1], [0.7, R[3], 1]]) }],
});

export default defineEffect({
  id: 'weather/spores',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 17,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: {
    nature: { gradients: {} },
    poison: { gradients: grads('poison') },
    // Tint fallback (neutral): the spores' bands multiplied down to a mid grey, so the pale halo and core keep value
    // steps on a light ground.
    neutral: { gradients: { ...grads('nature'), ...Object.fromEntries(Object.keys(grads('nature')).filter((id) => /^(spore|seed|small)_nature/.test(id)).map((id) => [id, bandsAt([[0, '#8a909a', 1]])])) } },
  },
  materials: {
    spore_nature: sporeMat(RAMPS.nature), spore_poison: sporeMat(RAMPS.poison),
    small_nature: smallMat(RAMPS.nature), small_poison: smallMat(RAMPS.poison),
    far_nature: far(RAMPS.nature), far_poison: far(RAMPS.poison),
    // Poison bubble: dark rim, pale body, cream glint.
    bubble: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, RAMPS.poison[1], 1], [0.16, RAMPS.poison[3], 1], [0.82, RAMPS.poison[4], 1]]) }] },
  },
  emitters: [...layers('nature'), ...carriers],
});
