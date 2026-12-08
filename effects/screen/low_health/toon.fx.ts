// screen/low_health, toon (fire, neutral; basic): red edges throbbing like a heartbeat, a full-view cue that plays
// until it is turned off (a loop with an intro and an outro).
// Three stepped bands (a dark outer step that fills every corner, a mid step, a lighter inner step) frame the view.
// Intro: the bands slam in from outside, fading in over three steps. Loop: a heartbeat, lub-dub, twice per loop: the
// bands snap in a little and settle, a lighter ring flares on the inner edge on each beat. Outro: the bands let go
// outward and fade in three steps. Fire adds orange flame tongues licking inward from the edge on each lub, and a few
// embers; neutral adds a thin ring popping out from the inner edge and clean four-point sparks.
// Played at the centre of the view, facing the camera.
//
// Sized for the render rig (camera 6 m from the effect, 40 degree vertical fov, a square view: half-height 2.19 m,
// corners 3.09 m). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Look = { edge: string; mid: string; inner: string; core: string; line: string; throb: string };
/** Fire ramp (taxonomy/element.yaml) for the bands; neutral keeps the red edge (a desaturated red tint) with a cool light accent. */
const LOOKS: Record<'fire' | 'neutral', Look> = {
  fire: { edge: '#3a0a08', mid: '#b01c0c', inner: '#ee5a14', core: '#fff2c8', line: '#ee5a14', throb: '#fff2c8' },
  neutral: { edge: '#4a0612', mid: '#c01a2c', inner: '#e04050', core: '#fafafc', line: '#ffc8c0', throb: '#e06068' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.3;
const PERIOD = 0.9;
const LOOP_LEN = 2 * PERIOD;
const LOOP_END = INTRO + LOOP_LEN;
const OUTRO = 0.5;
const END = LOOP_END + OUTRO;
/** Beats within one heartbeat (s from its start): lub, dub. */
const LUB = 0.1;
const DUB = 0.34;
const BEAT_TIMES = [LUB, DUB, PERIOD + LUB, PERIOD + DUB];

const stand = (yaw: number): [number, number, number] => [90, yaw, 0];
/** Samples the opaque middle of the disc mask so the whole mesh draws: only its geometry shapes it. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringMesh = (r0: number, r1: number) => ({
  textureSheet: FLAT,
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner: r0 / r1, outer: 1, segments: 96 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
  },
});
const disc = (order = 0) => ({ mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size'> & Partial<Emitter>): Emitter {
  return {
    phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  } as Emitter;
}
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};
const secs = (life: number, keys: [number, number][]): [number, number][] => keys.map(([t, v]) => [Math.min(1, t / life), v]);

/** Stepped bands [inner, outer radius] (m), darkest outward; the outer fills every corner (3.09 m) at its deepest beat. */
const BANDS: [id: string, r0: number, r1: number, peak: number][] = [
  ['inner', 1.95, 2.2, 0.7],
  ['mid', 2.2, 2.6, 0.85],
  ['edge', 2.6, 4.2, 0.92],
];
/** Heartbeat scale of a band over the loop (twice): snap in on the lub, a smaller snap on the dub, settle. */
const BAND_LIFE = LOOP_LEN + 0.04;
const beat = (t0: number, d: number): [number, number][] => [
  [t0 + LUB - 0.01, 1], [t0 + LUB + 0.04, 1 - d], [t0 + LUB + 0.14, 1 - d * 0.3],
  [t0 + DUB - 0.01, 1 - d * 0.3], [t0 + DUB + 0.04, 1 - d * 0.7], [t0 + DUB + 0.18, 1 - d * 0.2], [t0 + DUB + 0.3, 1],
  // rest: a one-step inward breathe so the gap between beats still moves
  [t0 + 0.7, 1], [t0 + 0.73, 1 - d * 0.5], [t0 + 0.86, 1 - d * 0.5], [t0 + 0.89, 1],
];
const beatCurve = (d: number): [number, number][] => secs(BAND_LIFE, [[0, 1], ...beat(0, d), ...beat(PERIOD, d), [BAND_LIFE, 1]]);
/** Flat steps of one band over one phase: [t, a-share] (a gradient holds at most 4 bands). */
const flat = (c: string, a: number): Gradient => bandsAt([[0, c, a]]);
const on = (c: string, a: number): Gradient => bandsAt([[0, c, a * 0.3], [0.3, c, a * 0.6], [0.65, c, a]]);
const off = (c: string, a: number): Gradient => bandsAt([[0, c, a], [0.35, c, a * 0.6], [0.7, c, a * 0.28]]);

const bands: Emitter[] = BANDS.flatMap(([id, r0, r1]): Emitter[] => {
  const base = { size: r1, rotation3d: stand(0), ...ringMesh(r0, r1) };
  const d = id === 'edge' ? 0.14 : 0.06;
  return [
    em({ id: `${id}_in`, phase: 'intro', lifetime: INTRO, ...base, sizeOverLifetime: [[0, 1.25], [0.88, 0.97], [1, 1]] }),
    em({ id, phase: 'loop', loop: true, lifetime: BAND_LIFE, ...base, sizeOverLifetime: beatCurve(d) }),
    em({ id: `${id}_off`, phase: 'outro', lifetime: OUTRO, ...base, sizeOverLifetime: [[0, 1], [0.12, 0.97], [1, 1.25]] }),
  ];
});

/** Throb: a lighter step on the inner edge flares on each beat (three fading steps, a scale pop). */
const throbs: Emitter[] = [
  em({
    id: 'throb', phase: 'loop', loop: true, lifetime: 0.26, size: 2.75, maxParticles: 4, rotation3d: stand(0), ...ringMesh(2.0 / 2.75, 1),
    bursts: BEAT_TIMES.map((time) => ({ time, count: 1 })), sizeOverLifetime: [[0, 1.12], [0.2, 0.96], [1, 1]],
  }),
];

/** Fire only: a thin warm near-white rim on the inner edge flares on each beat, the one brightest band. */
const rim: Emitter = em({
  id: 'rim', phase: 'loop', loop: true, lifetime: 0.26, size: 2.2, maxParticles: 4, rotation3d: stand(0), ...ringMesh(1.95 / 2.2, 1),
  bursts: BEAT_TIMES.map((time) => ({ time, count: 1 })), sizeOverLifetime: [[0, 1.1], [0.2, 0.97], [1, 1]],
});

const CARRIER = 0.05;
const at = (deg: number, r: number): [number, number, number] => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a), 0];
};

// ---- Fire: flame tongues licking inward from the edge on each lub. [angle, radius of the base, length, rotation].
const TONGUES: [number, number, number][] = [
  [25, 2.15, 0.62], [70, 2.3, 0.5], [115, 2.3, 0.5], [160, 2.15, 0.62], [205, 2.2, 0.55], [250, 2.3, 0.5],
  [295, 2.3, 0.5], [340, 2.15, 0.6],
];
const FLAME: [number, number][] = [[0, 0.3], [0.15, 1.2], [0.3, 1], [0.6, 0.9], [1, 0.2]];
const tongues: Emitter[] = TONGUES.flatMap(([deg, r, len], i): Emitter[] => {
  // The streak mask has its head at +u (right): rotated so the head points at the view centre.
  const rot = (deg + 180) % 360;
  const flame = (id: string, k: number, order: number): Emitter => sub({
    id, lifetime: 0.34, size: len * k, rotation: rot, sizeOverLifetime: FLAME,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
  });
  return [
    em({
      id: `tongue${i}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry(at(deg, r), CARRIER), bursts: [LUB, PERIOD + LUB].map((time) => ({ time: +(time + 0.01 * (i % 3)).toFixed(3), count: 1 })),
      subEmitters: [{ trigger: 'death', emitter: `tongue${i}` }, { trigger: 'death', emitter: `tongue${i}_core` }], render: disc(),
    }),
    flame(`tongue${i}`, 1, 2),
    flame(`tongue${i}_core`, 0.55, 3),
  ];
});
const embers: Emitter[] = [
  ...[35, 150, 255, 330].map((deg, i) =>
    em({
      id: `ember${i}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry(at(deg, 2.0), CARRIER),
      bursts: BEAT_TIMES.map((time) => ({ time: +(time + 0.02 + 0.015 * i).toFixed(3), count: 1 })), subEmitters: [{ trigger: 'death', emitter: 'embers' }], render: disc(),
    })),
  sub({
    id: 'embers', lifetime: [0.16, 0.26], size: [0.08, 0.11], maxParticles: 20, speed: [0.5, 0.9], bursts: [{ time: 0, count: 1 }],
    shape: { type: 'sphere', radius: 0.02 }, sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0.3]], render: disc(4),
  }),
];

// ---- Neutral: a thin ring pops out from the inner edge on each beat, with clean four-point sparks at the corners.
const rings: Emitter[] = [
  em({
    id: 'ring', phase: 'loop', loop: true, lifetime: 0.28, size: 2.6, maxParticles: 4, rotation3d: stand(0), ...ringMesh(2.42 / 2.6, 1),
    bursts: BEAT_TIMES.map((time) => ({ time, count: 1 })), sizeOverLifetime: [[0, 0.72], [0.35, 0.9], [1, 1.12]],
  }),
];
const ringLine: Emitter = em({
  id: 'ring_line', phase: 'loop', loop: true, lifetime: 0.28, size: 2.7, maxParticles: 4, rotation3d: stand(0), ...ringMesh(2.3, 2.7),
  bursts: BEAT_TIMES.map((time) => ({ time, count: 1 })), sizeOverLifetime: [[0, 0.72], [0.35, 0.9], [1, 1.12]],
});
const SPARKS: [number, number][] = [[45, 2.5], [135, 2.5], [225, 2.5], [315, 2.5], [90, 2.0], [270, 2.0]];
const sparks: Emitter[] = [
  ...SPARKS.map(([deg, r], i) =>
    em({
      id: `spark${i}_go`, phase: 'loop', loop: true, lifetime: CARRIER, size: 0.01, velocity: carry(at(deg, r), CARRIER),
      bursts: [LUB, PERIOD + LUB].map((time) => ({ time: +(time + 0.02 * (i % 3)).toFixed(3), count: 1 })), subEmitters: [{ trigger: 'death', emitter: 'sparks' }], render: disc(),
    })),
  sub({
    id: 'sparks', lifetime: 0.34, size: [0.28, 0.36], maxParticles: 12, rotation: 0,
    sizeOverLifetime: [[0, 0.2], [0.25, 1.25], [0.5, 1], [1, 0.2]], render: { ...disc(5), texture: 'star' },
  }),
];

const emitters: Emitter[] = [...bands, ...throbs, rim, ...tongues, ...embers, ringLine, ...rings, ...sparks];

const look = (el: 'fire' | 'neutral'): Record<string, Gradient> => {
  const p = LOOKS[el];
  const none = bandsAt([[0, p.edge, 0]]);
  const out: Record<string, Gradient> = {};
  const colors: Record<string, string> = { inner: p.inner, mid: p.mid, edge: p.edge };
  for (const [id, , , peak] of BANDS) {
    out[id] = flat(colors[id]!, peak);
    out[`${id}_in`] = on(colors[id]!, peak);
    out[`${id}_off`] = off(colors[id]!, peak);
  }
  for (const e of emitters) {
    if (out[e.id]) continue;
    const isFire = /^(tongue|ember)/.test(e.id);
    const isNeutral = /^(ring|spark)/.test(e.id);
    if (e.id === 'throb') {
      out[e.id] = el === 'fire' ? none : bandsAt([[0, p.throb, 0.26], [0.3, p.throb, 0.16], [0.6, p.throb, 0.07]]);
      continue;
    }
    if (e.id === 'rim') {
      out[e.id] = el === 'fire' ? bandsAt([[0, p.throb, 0.95], [0.5, p.throb, 0.7]]) : none;
      continue;
    }
    const mine = e.id.endsWith('_go') ? false : el === 'fire' ? isFire : isNeutral;
    if (!mine) {
      out[e.id] = none;
      continue;
    }
    if (e.id.startsWith('tongue') && e.id.endsWith('_core')) out[e.id] = bandsAt([[0, p.core, 1], [0.7, p.core, 0.8]]);
    else if (e.id.startsWith('tongue')) out[e.id] = bandsAt([[0, p.line, 0.95]]);
    else if (e.id === 'embers') out[e.id] = bandsAt([[0, p.core, 1]]);
    else if (e.id === 'ring_line') out[e.id] = bandsAt([[0, p.edge, 1], [0.6, p.edge, 0.8], [0.85, p.edge, 0.4]]);
    else if (e.id.startsWith('ring')) out[e.id] = bandsAt([[0, p.line, 1], [0.5, p.line, 0.8], [0.8, p.line, 0.4]]);
    else if (e.id === 'sparks') out[e.id] = bandsAt([[0, p.core, 1], [0.6, p.line, 0.9], [0.85, p.line, 0.4]]);
  }
  return out;
};

const ELEMENTS = { fire: look('fire'), neutral: look('neutral') };
const BASE = ELEMENTS.fire;

export default defineEffect({
  id: 'screen/low_health',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: ELEMENTS.fire }, neutral: { gradients: ELEMENTS.neutral } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
