// telegraph/line, toon, neutral (idle): a straight lane from the caster toward the target warns of a line attack. A
// thin bright streak shoots down the lane (anticipation) and the lane grows out behind it in two steps: a dark outline
// band, a dark slate body, a thin near-white centre line, and an arrowhead at the far end. A light fill charges
// down the lane in four hard ticks; each tick drops a dark chevron into the fill and kicks the arrowhead. When the hit
// resolves the lane flashes near-white, a spear-like thrust streak races down it past the end, and the lane pulls back
// to the caster in three steps, thinner and fainter each time; the caster dot goes last.
//
// The lane bands are stretched discs on a tiny drift back toward the caster: a stretched quad keeps its head on the
// particle and grows away from the drift (`size + speed * stretch`, semantics/render.ts), so every band starts on the
// caster and its length is set by the drift speed. Growing and pulling back are steps: one band per length. The
// arrowhead and the chevrons are procedural ring meshes of 3 segments (a triangle pointing +X), stood up toward the
// elevated rig camera, each placed by an unseen carrier (`carry`, spec/src/bands.ts); a chevron is a dark triangle
// with a fill-coloured triangle over its back.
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
/** Fill tick times (s, in the telegraph phase). */
const TICKS = [0.42, 0.7, 0.98, 1.26];
const STEP = 1 / 60;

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
const asSub = (e: Emitter): Emitter => ({ ...e, phase: undefined, sub: true, aim: undefined });

const CARRIER_LIFE = 0.05;
const carrierRender = { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };
/** An unseen carrier of `phase` that fires `subs` at `x` along the lane at `t` (s, in the phase). */
const carrier = (id: string, phase: 'telegraph' | 'impact' | 'dissipation', t: number, x: number, subs: string[]): Emitter =>
  em({
    id, phase, lifetime: CARRIER_LIFE, size: 0.01, bursts: [{ time: Math.max(0, t - CARRIER_LIFE), count: 1 }],
    velocity: carry([x, 0, 0], CARRIER_LIFE), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: carrierRender,
  });

/** Lane steps: [id, phase, start (s, in the phase), life (s), length (x L), width (x 1), alpha (x 1)]. It grows from the
 * caster in two steps behind the streak and holds; after the hit it pulls in toward the target end in three steps,
 * thinner and fainter each time (those steps start at the far part of the lane: a carrier sets their tail end). Each
 * step ends one frame after the next one starts, so no step shows two bands stacked. */
type Stage = [id: string, phase: 'telegraph' | 'impact' | 'dissipation', t: number, life: number, len: number, w: number, a: number];
const STAGES: Stage[] = [
  ['g1', 'telegraph', 0.03, 0.16 + STEP, 0.36, 0.9, 1],
  ['g2', 'telegraph', 0.19, 0.16 + STEP, 0.7, 1, 1],
  ['', 'telegraph', 0.35, IMPACT - 0.4, 1, 1, 1],
  ['s1', 'impact', 0.17, 0.18 + STEP, 0.7, 0.74, 0.8],
  ['s2', 'dissipation', 0.15, 0.15 + STEP, 0.44, 0.52, 0.55],
  ['s3', 'dissipation', 0.3, 0.2, 0.2, 0.34, 0.3],
];
const sid = (base: string, st: Stage) => (st[0] ? `${base}_${st[0]}` : base);
const LAYERS = [['lane_back', 0.66, 0.05], ['lane', 0.56, 0], ['core', 0.07, -0.2]] as const;
/** The three lane layers of one step: dark outline, dark slate body, near-white centre line. Growing steps start on
 * the caster; pulling-in steps are subs of a carrier at the step's tail. */
const stageEmitters = (st: Stage): Emitter[] => {
  const [, phase, t, life, len, w] = st;
  const pull = phase !== 'telegraph';
  const pop: [number, number][] = pull ? [[0, 1], [1, 1]] : [[0, 1.14], [Math.min(1, 0.05 / life), 1]];
  const out: Emitter[] = LAYERS.map(([b, bw, extra]) => {
    const e = em({ id: sid(b, st), phase, lifetime: life, bursts: [{ time: pull ? 0 : t, count: 1 }], sizeOverLifetime: pop, ...lane(bw * w, Math.max(0.1, len * L + extra)) });
    return pull ? asSub(e) : e;
  });
  if (pull) out.unshift(carrier(sid('pull_go', st), phase, t, (1 - len) * L, LAYERS.map(([b]) => sid(b, st))));
  return out;
};

/** A triangle pointing local +X (ring mesh of 3 segments: tip at 1, back edge at -0.5), stood up toward the elevated
 * camera. Size 1 = a triangle of radius 1. */
const tri = {
  textureSheet: FLAT,
  rotation3d: [55, 0, 0] as [number, number, number],
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: 0, outer: 1, segments: 3 },
    texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  },
};

/** Fill: four bands of growing length, one per tick, each a little wider on its tick. */
const fillLen = (i: number) => 0.3 + ((L - 0.35) * (i + 1)) / 4;
const fillTick = (i: number): Emitter => {
  const t = TICKS[i]!;
  const life = TELEGRAPH - t + 0.02;
  return em({
    id: `fill_${i + 1}`, lifetime: life, bursts: [{ time: t, count: 1 }],
    sizeOverLifetime: [[0, 1.35], [0.04 / life, 0.95], [0.08 / life, 1], [1, 1]],
    ...lane(0.4, fillLen(i)),
  });
};
/** Chevron `i`: a dark ">" dropped into the fill on tick `i`, evenly spaced between the caster dot and the arrowhead. Two short stretched
 * arms with their heads on the chevron's point, drifting forward-up and forward-down so they trail back-down and
 * back-up (in the stretched batch with the lane: no extra draw call). */
const ARM = { w: 0.075, len: 0.24 };
const chevron = (i: number): Emitter[] => {
  const t = TICKS[i]!;
  const life = TELEGRAPH - t + 0.02;
  const d = DRIFT / Math.SQRT2;
  const arm = (id: string, vy: number): Emitter =>
    asSub(em({
      id, lifetime: life, size: ARM.w, velocity: [d, vy * d, 0], textureSheet: FLAT,
      sizeOverLifetime: [[0, 0.3], [0.05 / life, 1.4], [0.1 / life, 1], [1, 1]],
      render: { mode: 'stretched', stretch: (ARM.len - ARM.w) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1 },
    }));
  return [
    carrier(`chev_go_${i + 1}`, 'telegraph', t, 0.45 + i * 0.52, [`chev_up_${i + 1}`, `chev_dn_${i + 1}`]),
    arm(`chev_up_${i + 1}`, -1),
    arm(`chev_dn_${i + 1}`, 1),
  ];
};

/** The arrowhead rides a carrier to the far end once the lane is out; it kicks on every fill tick, flashes on the hit
 * and stays last, shrinking with the pulled-in lane. */
const TIP_AT = 0.32;
const TIP_LIFE = END - 0.02 - TIP_AT;
const tl = (t: number) => (t - TIP_AT) / TIP_LIFE;
const TIP_SIZE: [number, number][] = [[0, 0.3], [tl(TIP_AT + 0.04), 1.15], [tl(TIP_AT + 0.08), 1]];
for (const t of TICKS) TIP_SIZE.push([tl(t) - 0.002, 1], [tl(t + 0.02), 1.25], [tl(t + 0.06), 1]);
TIP_SIZE.push([tl(TELEGRAPH), 1], [tl(TELEGRAPH + 0.03), 1.2], [tl(IMPACT), 0.95], [tl(IMPACT + 0.15), 0.72], [tl(IMPACT + 0.3), 0.5], [1, 0.3]);
const DOT_LIFE = IMPACT + 0.1 - 0.03;
const du = (t: number) => (t - 0.03) / DOT_LIFE;

const look = (p: Palette): Record<string, Gradient> => {
  const fill = bandsAt([[0, p[3], 1]]);
  const none = bandsAt([[0, p[0], 0]]);
  const out: Record<string, Gradient> = {
    draw_back: bandsAt([[0, p[0], 0.9]]),
    draw: bandsAt([[0, p[4], 1], [0.6, p[3], 1]]),
    fill_1: fill, fill_2: fill, fill_3: fill, fill_4: fill,
    dot_back: bandsAt([[0, p[0], 0.95], [du(IMPACT), p[0], 0.5]]),
    dot: bandsAt([[0, p[4], 1], [0.04, p[3], 1], [du(IMPACT), p[2], 0.5]]),
    carrier: none,
    tip_back: bandsAt([[0, p[0], 0.95], [tl(IMPACT + 0.15), p[0], 0.55]]),
    tip: bandsAt([[0, p[3], 1], [tl(TELEGRAPH), p[4], 1], [tl(TELEGRAPH + 0.12), p[3], 0.9], [tl(IMPACT + 0.15), p[2], 0.6]]),
    flash: bandsAt([[0, p[4], 1], [0.4, p[3], 0.8], [0.75, p[2], 0.4]]),
    thrust_back: bandsAt([[0, p[0], 0.9], [0.6, p[0], 0.5]]),
    thrust: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 0.6]]),
  };
  for (const st of STAGES) {
    const a = st[6];
    out[sid('lane_back', st)] = bandsAt([[0, p[0], 0.92 * a]]);
    // The unfilled body is dark slate, so the light fill reads as charge, not as a progress bar on a mid track.
    out[sid('lane', st)] = bandsAt([[0, p[1], 0.92 * a]]);
    out[sid('core', st)] = bandsAt([[0, st[1] === 'telegraph' ? p[4] : p[3], 0.9 * a]]);
    if (st[1] !== 'telegraph') out[sid('pull_go', st)] = none;
  }
  TICKS.forEach((_, i) => {
    out[`chev_go_${i + 1}`] = none;
    out[`chev_up_${i + 1}`] = bandsAt([[0, p[1], 1]]);
    out[`chev_dn_${i + 1}`] = bandsAt([[0, p[1], 1]]);
  });
  return out;
};

const stages = STAGES.flatMap(stageEmitters);
const dotSize: [number, number][] = [[0, 0.4], [0.03, 1.15], [0.06, 1], [du(IMPACT), 1], [du(IMPACT + 0.02), 0.6], [1, 0.45]];
const emitters: Emitter[] = [
  // Anticipation: a bright streak shoots down the lane from the caster.
  em({ id: 'draw_back', lifetime: 0.16, size: 0.2, velocity: [L / 0.14, 0, 0], render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  em({ id: 'draw', lifetime: 0.16, size: 0.12, velocity: [L / 0.14, 0, 0], render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1 } }),
  // The lane, step by step: outline and body of every step first, then the fill, the centre lines and the chevrons.
  ...stages.filter((e) => !e.id.startsWith('core')),
  fillTick(0), fillTick(1), fillTick(2), fillTick(3),
  ...stages.filter((e) => e.id.startsWith('core')),
  ...TICKS.flatMap((_, i) => chevron(i)),
  // The caster point; it shrinks and fades as the lane pulls away from it.
  em({ id: 'dot_back', lifetime: DOT_LIFE, bursts: [{ time: 0.03, count: 1 }], size: 0.42, sizeOverLifetime: dotSize, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } }),
  em({ id: 'dot', lifetime: DOT_LIFE, bursts: [{ time: 0.03, count: 1 }], size: 0.3, sizeOverLifetime: dotSize, render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 } }),
  // The arrowhead: an unseen carrier flies to the end of the lane and leaves a dark triangle under a light one.
  carrier('carrier', 'telegraph', TIP_AT, L - 0.3, ['tip_back', 'tip']),
  asSub(em({ id: 'tip_back', lifetime: TIP_LIFE, size: 0.5, sizeOverLifetime: TIP_SIZE, ...tri })),
  asSub(em({ id: 'tip', lifetime: TIP_LIFE, size: 0.38, sizeOverLifetime: TIP_SIZE, ...tri })),
  // Impact: the lane flashes near-white inside its dark rim (the rim keeps it readable on light ground) and a thrust streak races down it past the end.
  em({ id: 'flash', phase: 'impact', lifetime: 0.19, sizeOverLifetime: [[0, 1.1], [0.2, 1], [1, 0.8]], ...lane(0.38, L - 0.05) }),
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
