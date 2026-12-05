// telegraph/line, toon, neutral (idle): a straight lane from the caster toward the target warns of a line attack. A
// thin bright streak shoots down the lane (anticipation) and the lane pops in behind it: a dark outline band, a slate
// body and a thin near-white centre line. A lighter fill charges down the lane in four hard ticks, a chevron at the far
// end kicking on each tick. When the hit resolves the lane flashes near-white, a spear-like thrust streak races down it
// past the end, and the lane squeezes shut to a thin line and fades; the outline goes last.
//
// The lane bands are stretched discs on a tiny drift back toward the caster: a stretched quad keeps its head on the
// particle and grows away from the drift (`size + speed * stretch`, semantics/render.ts), so every band starts on the
// caster and its length is set by the drift speed. The fill ticks are four such bands of growing length. The far-end
// chevron rides an unseen carrier that flies to the end of the lane (`carry`, spec/src/bands.ts).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Cool slate neutral (dark outline, mid body, near-white core), the same ramp as the shipped telegraph/circle. */
const NEUTRAL: Palette = ['#10141c', '#26364c', '#3f6a96', '#8fb4d8', '#e6f0fa'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TELEGRAPH = 1.6;
const IMPACT = 1.8;
const END = 2.3;
/** Lane length (m) from the caster, and the drift that sets the stretch. */
const L = 2.6;
const DRIFT = 0.01;
/** Band start time (s, in the telegraph phase) and the fill tick times. */
const LANE_IN = 0.08;
const TICKS = [0.3, 0.62, 0.94, 1.26];

/** A lane band `w` wide and `len` long: head on the caster, stretched along local +X. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const lane = (w: number, len: number): Pick<Emitter, 'size' | 'velocity' | 'render' | 'textureSheet'> => ({
  size: w,
  textureSheet: FLAT,
  velocity: [-DRIFT, 0, 0],
  render: { mode: 'stretched', stretch: (len - w) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1 },
});

function em(o: Pick<Emitter, 'id' | 'lifetime'> & Partial<Emitter>): Emitter {
  return {
    phase: 'telegraph', anchor: 'source', aim: true, loop: false, maxParticles: 2, speed: 0, size: 1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  } as Emitter;
}

/** Lane bands live from LANE_IN to the end; after the hit they squeeze to a thin line (width only). */
const LANE_LIFE = END - LANE_IN;
const at = (t: number) => (t - LANE_IN) / LANE_LIFE;
const LANE_SIZE: [number, number][] = [[0, 0.5], [0.03, 1.12], [0.06, 1], [at(TELEGRAPH), 1], [at(IMPACT), 0.55], [1, 0.12]];

const look = (p: Palette): Record<string, Gradient> => {
  const lanePart = (c: string, a: number) => bandsAt([[0, c, a], [at(IMPACT), c, a * 0.6], [at(2.05), c, a * 0.25]]);
  const fill = bandsAt([[0, p[3], 1]]);
  return {
    draw_back: bandsAt([[0, p[0], 0.9]]),
    draw: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    lane_back: lanePart(p[0], 0.9),
    lane: bandsAt([[0, p[2], 0.72], [at(IMPACT), p[2], 0.45], [at(2.05), p[1], 0.25]]),
    fill_1: fill,
    fill_2: fill,
    fill_3: fill,
    fill_4: fill,
    arrows: bandsAt([[0, p[4], 1], [0.55, p[3], 1], [0.85, p[3], 0.5]]),
    core: bandsAt([[0, p[4], 0.95], [at(TELEGRAPH), p[4], 1], [at(IMPACT), p[3], 0.6], [at(2.05), p[3], 0.25]]),
    dot_back: lanePart(p[0], 0.95),
    dot: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [at(IMPACT), p[2], 0.6], [at(2.05), p[2], 0.25]]),
    carrier: bandsAt([[0, p[0], 0]]),
    tip_back: bandsAt([[0, p[0], 0.95], [0.9, p[0], 0.4]]),
    tip: bandsAt([[0, p[3], 1], [0.9, p[2], 0.5]]),
    flash: bandsAt([[0, p[4], 1], [0.3, p[3], 0.8], [0.6, p[2], 0.4], [0.85, p[2], 0.12]]),
    thrust_back: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.5]]),
    thrust: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 0.6]]),
  };
};

const fillTick = (i: number): Emitter => {
  const t = TICKS[i]!;
  const life = TELEGRAPH - t + 0.02;
  // Each tick band pops a little wider, then settles.
  return em({
    id: `fill_${i + 1}`, lifetime: life, bursts: [{ time: t, count: 1 }],
    sizeOverLifetime: [[0, 1.35], [0.04 / life, 0.95], [0.08 / life, 1], [1, 1]],
    ...lane(0.4, 0.3 + ((L - 0.35) * (i + 1)) / 4),
  });
};

const CARRIER_LIFE = 0.05;
const TIP_LIFE = TELEGRAPH - LANE_IN - CARRIER_LIFE + 0.1;
/** Tip size over its life: a kick on every fill tick. */
const TIP_SIZE: [number, number][] = [[0, 0.3], [0.04, 1.1], [0.08, 1]];
for (const t of TICKS) {
  const u = (t - LANE_IN - CARRIER_LIFE) / TIP_LIFE;
  TIP_SIZE.push([u - 0.005, 1], [u + 0.02, 1.35], [u + 0.06, 1]);
}
TIP_SIZE.push([0.93, 1], [1, 0.6]);

const emitters: Emitter[] = [
  // Anticipation: a bright streak shoots down the lane from the caster.
  em({ id: 'draw_back', lifetime: 0.16, size: 0.2, velocity: [L / 0.14, 0, 0], render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  em({ id: 'draw', lifetime: 0.16, size: 0.12, velocity: [L / 0.14, 0, 0], render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  // The lane: dark outline, slate body, then the fill ticks and a thin near-white centre line on top.
  em({ id: 'lane_back', lifetime: LANE_LIFE, bursts: [{ time: LANE_IN, count: 1 }], sizeOverLifetime: LANE_SIZE, ...lane(0.66, L + 0.05) }),
  em({ id: 'lane', lifetime: LANE_LIFE, bursts: [{ time: LANE_IN, count: 1 }], sizeOverLifetime: LANE_SIZE, ...lane(0.56, L) }),
  fillTick(0), fillTick(1), fillTick(2), fillTick(3),
  // Direction: small chevrons march down the lane toward the target.
  em({
    id: 'arrows', lifetime: 0.7, size: 0.4, maxParticles: 8, rotation: -90,
    bursts: [0.12, 0.34, 0.56, 0.78].map((time) => ({ time, count: 1 })),
    velocity: [(L - 0.5) / 0.7, 0, 0], sizeOverLifetime: [[0, 0.4], [0.1, 1.15], [0.18, 1], [0.8, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({ id: 'core', lifetime: LANE_LIFE, bursts: [{ time: LANE_IN, count: 1 }], sizeOverLifetime: LANE_SIZE, ...lane(0.07, L - 0.2) }),
  // The caster point.
  em({ id: 'dot_back', lifetime: LANE_LIFE, bursts: [{ time: LANE_IN, count: 1 }], size: 0.42, sizeOverLifetime: [[0, 0.4], [0.03, 1.15], [0.06, 1], [1, 1]], render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } }),
  em({ id: 'dot', lifetime: LANE_LIFE, bursts: [{ time: LANE_IN, count: 1 }], size: 0.3, sizeOverLifetime: [[0, 0.4], [0.03, 1.15], [0.06, 1], [1, 1]], render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } }),
  // The far-end chevron: an unseen carrier flies to the end of the lane and leaves a ")" that kicks on every tick.
  em({
    id: 'carrier', lifetime: CARRIER_LIFE, size: 0.01, bursts: [{ time: LANE_IN, count: 1 }], velocity: carry([L - 0.12, 0, 0], CARRIER_LIFE),
    subEmitters: [{ trigger: 'death', emitter: 'tip_back' }, { trigger: 'death', emitter: 'tip' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  { ...em({ id: 'tip_back', lifetime: TIP_LIFE, size: 0.62, rotation: -90, sizeOverLifetime: TIP_SIZE, render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 } }), phase: undefined, sub: true, aim: undefined },
  { ...em({ id: 'tip', lifetime: TIP_LIFE, size: 0.5, rotation: -90, sizeOverLifetime: TIP_SIZE, render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 } }), phase: undefined, sub: true, aim: undefined },
  // Impact: the lane flashes near-white and a thrust streak races down it past the end.
  em({ id: 'flash', phase: 'impact', lifetime: 0.3, sizeOverLifetime: [[0, 1.1], [0.15, 1], [1, 0.7]], ...lane(0.5, L - 0.05) }),
  em({ id: 'thrust_back', phase: 'impact', lifetime: 0.4, size: 0.36, bursts: [{ time: 0.02, count: 1 }], velocity: [8, 0, 0], sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.3]], render: { mode: 'stretched', stretch: 0.13, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  em({ id: 'thrust', phase: 'impact', lifetime: 0.4, size: 0.24, bursts: [{ time: 0.02, count: 1 }], velocity: [8, 0, 0], sizeOverLifetime: [[0, 1], [0.6, 0.8], [1, 0.3]], render: { mode: 'stretched', stretch: 0.13, texture: 'disc', blend: 'alpha', intensity: 1 } }),
];

const BASE = look(NEUTRAL);

export default defineEffect({
  id: 'telegraph/line',
  style: 'toon',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: TELEGRAPH },
    { name: 'impact', start: TELEGRAPH, end: IMPACT },
    { name: 'dissipation', start: IMPACT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: BASE } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
