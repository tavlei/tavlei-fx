// movement/sprint, toon (earth, wind; basic): four running steps at the feet (attach to the unit; the body runs along
// +X, so everything it leaves flies back along -X in world space). Each step lands on alternate feet: a small
// near-white star pops at the toe (the brightest beat of the step), two short speed streaks shoot back off the foot, a
// little fan of lobed puffs (a darker back band under a lighter band) is kicked back and up, and a flat heel crescent
// is scuffed into the ground behind the foot. Flavour: earth flings two grit chips that hop and drop; wind whirls a flat
// swirl crescent round the foot. Steps fade in turn, the last step's puffs and scuff go last. Basic tier: small, low,
// low saturation; never over the body. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Each step is one invisible carrier (`carry`) that flies to the foot and fires all the step's parts there on death.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'earth' | 'wind';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const crescent = (radius: number, width: number, deg: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order,
});
const sprite = (texture: 'disc' | 'puff' | 'star', order?: number) => ({
  mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }),
});

/** Near-white cream: only the toe star reaches it. */
const HOT: Record<El, string> = { earth: '#fffbea', wind: '#fbfffe' };
const CL = 0.02; // carrier life (fires on the second step, so the first step shows on frame 1)
/** Steps: burst time, foot side (z), small per-step variation. */
const STEPS = [[0, 0.24], [0.2, -0.24], [0.4, 0.24], [0.6, -0.24]] as const;
const DUR = 1.2;
const POP: [number, number][] = [[0, 0.3], [0.12, 1.2], [0.25, 1], [0.7, 0.85], [1, 0]];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const m2 = mute(p[2], 0.35);
  const m3 = mute(p[3], 0.25);
  const back = mute(p[1], 0.2);
  const scuffLo = mute(p[1], 0.35);
  return STEPS.flatMap(([time, z], i) => {
    const s = (id: string) => `${id}${i}`;
    const parts = ['scuff', 'press_rim', 'press', 'kick_back', 'kick', 'fl_grit', 'fl_swirl_back', 'fl_swirl'].map(s);
    return [
      em({
        id: s('seed'), phase: 'release', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
        velocity: carry([0.15, 0.02, z], CL), subEmitters: parts.map((emitter) => ({ trigger: 'death' as const, emitter })),
        render: sprite('disc'),
      }),
      em({
        // Residue: the heel scuff, a flat crescent behind the foot opening forward; mid value, outlasts the puffs.
        id: s('scuff'), sub: true, lifetime: 0.44, size: 1, textureSheet: FLAT, rotation3d: [0, 180, 0],
        colorOverLifetime: bandsAt([[0, m3, 1], [0.15, m2, 1], [0.55, scuffLo, 1]]),
        sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.3, 1], [0.75, 1.08], [0.9, 0.7], [1, 0.25]], render: crescent(0.4, 0.11, 110, -1),
      }),
      ...([['press_rim', 0.7, 2], ['press', 0.56, 3]] as const).map(([id, size, order]) => em({
        // Core: the toe press, a near-white star with a scale pop inside a mid-value rim (reads on a light ground);
        // the brightest value of the step.
        id: s(id), sub: true, lifetime: 0.14, size, rotation: 15 + i * 25,
        colorOverLifetime: id === 'press' ? bandsAt([[0, HOT[el], 1], [0.5, p[4], 1]]) : bandsAt([[0, m2, 1], [0.5, back, 1]]),
        sizeOverLifetime: [[0, 0.4], [0.3, 1.3], [0.55, 1], [1, 0.45]], render: sprite('star', order),
      })),
      em({
        // Body: lobed puffs kicked back and up, a darker back band so they read on a light ground too.
        id: s('kick_back'), sub: true, lifetime: [0.42, 0.5], size: [0.44, 0.5], maxParticles: 4,
        bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.06 }, speed: [0.3, 0.6],
        velocity: [-2.8, 1.4, 0], gravity: 4, rotation: [0, 360],
        colorOverLifetime: bandsAt([[0, back, 1]]), sizeOverLifetime: POP,
        render: sprite('puff', 0),
      }),
      em({
        id: s('kick'), sub: true, lifetime: [0.36, 0.42], size: [0.32, 0.36], maxParticles: 4,
        bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.06 }, speed: [0.3, 0.6],
        velocity: [-2.8, 1.5, 0], gravity: 4, rotation: [0, 360],
        colorOverLifetime: bandsAt([[0, m3, 1], [0.35, m2, 1]]), sizeOverLifetime: POP,
        render: sprite('puff', 1),
      }),
      em({
        // A stretched streak trails behind its head: a second carrier starts the streaks one streak length behind the
        // foot, so their tails begin at the foot instead of poking ahead of it (sub emitters cannot chain).
        id: s('streak_seed'), phase: 'release', lifetime: CL, size: 0.01, bursts: [{ time, count: 1 }],
        velocity: carry([0.15 - 0.4, 0.06, z], CL),
        subEmitters: [{ trigger: 'death', emitter: s('streak') }], render: sprite('disc'),
      }),
      em({
        // The run: short speed streaks shooting back off the foot.
        id: s('streak'), sub: true, lifetime: [0.18, 0.24], size: [0.09, 0.11], maxParticles: 3,
        bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [-7, 0.6, 0],
        colorOverLifetime: bandsAt([[0, m3, 1], [0.4, m2, 1]]),
        sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.2]],
        render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
      }),
      em({
        // Earth: two grit chips hop back and drop.
        id: s('fl_grit'), sub: true, lifetime: [0.4, 0.48], size: [0.09, 0.11], maxParticles: 3,
        bursts: [{ time: 0, count: 3 }], speed: [0.5, 1], velocity: [-2.6, 3.2, 0], gravity: 14, rotation: [0, 360],
        collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
        colorOverLifetime: only(el, 'earth', bandsAt([[0, p[2], 1], [0.6, p[1], 1]])),
        sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]], render: sprite('disc', 0),
      }),
      ...([['fl_swirl_back', 0.14, back, 1], ['fl_swirl', 0.08, m3, 2]] as const).map(([id, w, c, order]) => em({
        // Wind: a flat swirl crescent whirls round the foot and opens out.
        id: s(id), sub: true, lifetime: 0.3, size: 1, textureSheet: FLAT, rotation3d: [0, 200 + i * 40, 0],
        colorOverLifetime: only(el, 'wind', id === 'fl_swirl'
          ? bandsAt([[0, c, 1], [0.4, m2, 1]])
          : bandsAt([[0, c, 1]])),
        sizeOverLifetime: [[0, 0.45], [0.2, 1.15], [0.45, 1], [0.75, 1.15], [0.9, 0.8], [1, 0.3]],
        render: crescent(0.42, w, 140, order),
      })),
    ];
  });
};

const ELS: El[] = ['earth', 'wind'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'movement/sprint',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 5,
  phases: [
    { name: 'release', start: 0, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('earth'),
  rigView: 'elevated',
});
