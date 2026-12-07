// weather/heat_haze, toon (fire; idle): heat shimmering up off hot ground across the whole view. Along the ground line
// a row of long, flat, lobed heat sheets lies in two see-through warm bands (a darker scorched red low, a pale amber
// above), breathing slowly; out of them wavy heat lines rise all across the width, each a thin amber-to-orange stroke
// that wobbles as it climbs and thins away; small crescent shimmer marks (cartoon heat "ripples") float
// up between them and fold away, and now and then a single ember rises, the only bright accent. Idle tier: muted, low
// alpha, so the scene shows through every layer and the haze never hides gameplay. Intro: the sheets fade up in steps
// and the first lines start to rise; loop: every slot repeats once per period (sheets live one period and are reborn in
// place), so the seam is clean; outro: no new lines, the sheets fade down in steps.
// Every part is placed by an invisible carrier that flies from the source to its spot on the ground line and fires the
// part there on death (`carry`). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Fire ramp of taxonomy/element.yaml, dark to light, muted for the idle tier. */
const F = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.3));

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.8;
const P = 4;
const LOOP_END = INTRO + P;
const OUT = 0.8;
const END = LOOP_END + OUT;
const CL = 0.04;
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** The ground line relative to the source (rig point y = 1, floor y = 0). */
const GY = -1;
/** Half width of the view at the source depth plus a margin, so the haze reaches both frame edges. */
const HW = 2.6;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const seed = (id: string, phase: 'intro' | 'loop' | 'outro', at: [number, number, number], times: number[], subs: string[]) => em({
  id, phase, loop: phase === 'loop', maxParticles: times.length + 1, lifetime: CL, size: 0.01,
  bursts: times.map((time) => ({ time, count: 1 })), velocity: carry(at, CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** Heat sheets: long lobed `puff`s stretched along x by an almost still drift (length = size + drift * stretch). */
const DRIFT = 0.002;
const sheetRender = (len: number, width: number, order: number) => ({
  velocity: [DRIFT, 0, 0] as [number, number, number],
  render: { mode: 'stretched' as const, stretch: (len - width) / DRIFT, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, order },
});
/** Sheet rows: [id, height above ground, length, width, colour, alpha, slot spacing]. */
const ROWS = [
  ['scorch', 0.06, 1.3, 0.22, F[1]!, 0.5, 0.9],
  ['heat_low', 0.2, 1.5, 0.36, F[2]!, 0.13, 1.0],
  ['heat_high', 0.48, 1.3, 0.3, F[2]!, 0.045, 1.15],
] as const;
const breath = (k: number): Curve => [[0, 1], [0.25 + 0.1 * k, 1.07], [0.6, 0.96], [1, 1]];

/** Line lanes across the width: x, depth z, and the phase offset (0..1) of its two launches per period. */
const LANES = Array.from({ length: 13 }, (_, i) => {
  const x = -HW + 0.15 + (i * (2 * HW - 0.3)) / 12;
  return { x, z: ((i * 7) % 5) * 0.25 - 0.6, off: (i * 0.383) % 1 };
});
const LINE_LIFE = 2.4;
const LINE_UP: [number, number, number] = [0, 0.62, 0];
const WOBBLE = { strength: 0.14, frequency: 2.2, scrollSpeed: 0.4, octaves: 1 as const };
const lineSize: Curve = [[0, 0], [0.12, 1], [0.85, 0.9], [1, 0]];

const build = (): Emitter[] => {
  const out: Emitter[] = [];
  // Sheets: one slot per position and row; the loop copy lives a period and is reborn in place, the intro copy fades up
  // in steps, the outro copy fades down in steps.
  for (const [id, h, len, width, color, a, gap] of ROWS) {
    const n = Math.ceil((2 * HW) / gap) + 1;
    const xs = Array.from({ length: n }, (_, i) => -HW + i * gap + (id === 'heat_high' ? gap / 2 : 0));
    const order = id === 'scorch' ? -1 : 0;
    xs.forEach((x, i) => {
      const at: [number, number, number] = [x, GY + h, -0.4 - (i % 2) * 0.3];
      out.push(seed(`${id}${i}_in_seed`, 'intro', at, [0], [`${id}_in`]));
      out.push(seed(`${id}${i}_seed`, 'loop', at, [0], [id]));
      out.push(seed(`${id}${i}_out_seed`, 'outro', at, [0], [`${id}_out`]));
    });
    const base = { sub: true, maxParticles: 2 * n + 2, bursts: [{ time: 0, count: 1 }], size: width, ...sheetRender(len, width, order) };
    out.push(
      em({ ...base, id: `${id}_in`, lifetime: INTRO + 0.02, sizeOverLifetime: [[0, 0.6], [0.5, 1], [1, 1]],
        colorOverLifetime: bandsAt([[0, color, a * 0.3], [0.35, color, a * 0.6], [0.7, color, a]]) }),
      em({ ...base, id, lifetime: P + 0.02, sizeOverLifetime: breath(ROWS.findIndex((r) => r[0] === id)),
        colorOverLifetime: bandsAt([[0, color, a]]) }),
      em({ ...base, id: `${id}_out`, lifetime: OUT, sizeOverLifetime: [[0, 1], [1, 0.7]],
        colorOverLifetime: bandsAt([[0, color, a], [0.3, color, a * 0.6], [0.6, color, a * 0.3]]) }),
    );
  }
  // Heat lines: from each lane two wavy strokes rise per period (and one in the intro), each with a shimmer mark.
  for (const [i, { x, z, off }] of LANES.entries()) {
    const at: [number, number, number] = [x, GY + 0.1, z];
    out.push(seed(`lane${i}_in_seed`, 'intro', at, [off * (INTRO - 0.1)], ['line', 'mark']));
    out.push(seed(`lane${i}_seed`, 'loop', at, [off * (P / 2), off * (P / 2) + P / 2], ['line', 'mark']));
  }
  // The trail is the particle colour (amber, then orange, then a fainter dark red as it thins) times a white `colorOverTrail`.
  out.push(em({
    id: 'line', sub: true, maxParticles: 40, bursts: [{ time: 0, count: 1 }], lifetime: LINE_LIFE, size: 0.075, velocity: LINE_UP,
    noise: WOBBLE, sizeOverLifetime: lineSize, colorOverLifetime: bandsAt([[0, F[3]!, 0.7], [0.3, F[2]!, 0.7], [0.72, F[1]!, 0.45]]),
    trail: { lifetime: 0.45, width: [[0, 1], [0.6, 0.85], [1, 0.45]], colorOverTrail: bandsAt([[0, '#ffffff', 1]]), minVertexDistance: 0.01 },
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }));
  // Shimmer marks: small crescents (a cartoon heat ripple) float up a little apart from each line, wobble and fold away.
  out.push(em({
    id: 'mark', sub: true, maxParticles: 40, bursts: [{ time: 0, count: 1 }], lifetime: [1.6, 2.0], size: [0.18, 0.24],
    shape: { type: 'sphere', radius: 0.35 }, velocity: [0, 0.32, 0], noise: { strength: 0.1, frequency: 1.5, scrollSpeed: 0.3, octaves: 1 },
    rotation: [-20, 20], colorOverLifetime: bandsAt([[0, F[3]!, 0.45], [0.5, F[2]!, 0.45]]),
    sizeOverLifetime: [[0, 0], [0.2, 1], [0.45, 0.75], [0.7, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  }));
  // Embers: rare, from a few spots, rising and wobbling, stepping from cream to orange to red as they shrink away.
  [[-1.7, -0.3], [-0.4, 0.1], [0.9, -0.5], [2.0, 0]].forEach(([x, z], i) => {
    const at: [number, number, number] = [x!, GY + 0.15, z!];
    out.push(seed(`ember${i}_seed`, 'loop', at, [0.4 + i * 0.9, 0.4 + i * 0.9 + P / 2], ['ember']));
  });
  out.push(em({
    id: 'ember', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: [1.5, 1.8], size: [0.07, 0.09],
    velocity: [0, 0.8, 0], noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: bandsAt([[0, F[4]!, 1], [0.35, F[3]!, 1], [0.7, F[2]!, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.7, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
  }));
  return out;
};

const EMITTERS = build();

export default defineEffect({
  id: 'weather/heat_haze',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries(EMITTERS.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters: EMITTERS,
});
