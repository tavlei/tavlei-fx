// environment_loop/glyphs, toon (idle): glowing runic marks float and turn slowly in the air, lighting what is near.
// Two abstract rune kinds, each built from concentric flat masks (a dark outline shell, a mid body band and a light
// core, the brightest value): a hook rune (a thick hook with a smaller hook turned against it inside, round a four-point spark) and
// a spoke rune (an uneven six-spoke mark round a hollow hub). Each rune pops in past full size, drifts up slowly while
// it turns in small held steps (cel turning "on twos": FXIR has no spin, so a rune is a run of short held copies, each
// a few degrees on; hooks turn one way, spokes the other), then swells a touch and shrinks out. A soft additive halo
// sits behind each rune (the blurry idle glow), small star motes drift up between them and a light breathes.
// Seamless loop: one loop phase of P s. Every rune slot is born at a fixed time and place each period and each of its
// held stages is fired by its own hidden carrier at that stage's time mod P, so a rune crossing the period end is also
// there at t = 0 at the age it would have; the motes are a steady stream with a t = 0 prewarm. Idle tier: small, muted
// ramps. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'fire' | 'ice';

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c) => mute(c, 0.25)) as unknown as Palette;
/** taxonomy/element.yaml ramps, dark to light, muted for the idle tier. */
const RAMPS: Record<El, Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  ice: muted(['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff']),
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);
const HIDDEN = flat('#000000', 0);

/** Loop period (s). */
const P = 8;
/** A rune lives K held stages of S s each; each stage is turned STEP degrees on from the one before. */
const K = 12;
const S = 0.3;
const LIFE = K * S;
const STEP = 7;
/** A held stage overlaps the next by less than one step, so no frame shows a gap. */
const OVERLAP = 0.01;
/** Rise speed (m/s) and the mean height the runes start at. */
const VY = 0.12;
const H = 0.6;
const CL = 0.05; // carrier life: two steps of travel

/** Rune size over its whole life: pops past full size, settles, holds, swells a touch and shrinks out. */
const RUNE: Curve = [[0, 0], [0.035, 1.3], [0.07, 0.9], [0.1, 1.04], [0.13, 1], [0.84, 1], [0.9, 1.1], [1, 0]];
const at = (c: Curve, f: number): number => {
  if (f <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [t1, v1] = c[i]!, [t0, v0] = c[i - 1]!;
    if (f <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (f - t0)) / (t1 - t0);
  }
  return c[c.length - 1]![1];
};
/** The slice of the rune curve a stage shows, remapped to the stage's own 0..1 (it lives S + OVERLAP). */
const slice = (k: number): Curve => {
  const f0 = (k * S) / LIFE;
  const f1 = Math.min(1, (k * S + S + OVERLAP) / LIFE);
  const keys: Curve = [[0, at(RUNE, f0)]];
  for (const [t, v] of RUNE) if (t > f0 && t < f1) keys.push([(t - f0) / (f1 - f0), v]);
  keys.push([1, at(RUNE, f1)]);
  return keys;
};

type Tex = 'disc' | 'ring_hard' | 'star' | 'crescent' | 'flash' | 'soft_circle';
/** One concentric part of a rune: mask, size (m), colour band (ramp index, or 'halo'), turn offset (deg). */
type Part = { key: string; tex: Tex; size: number; band: number | 'halo'; rot?: number };
/** A rune slot: born at time `t` (s into the period) at `x`, `H + y`, `z` (m from the source). */
type Slot = { t: number; x: number; y: number; z: number };
type Kind = { id: string; dir: 1 | -1; base: number; slots: Slot[]; parts: Part[] };

const HALO: Part = { key: 'halo', tex: 'soft_circle', size: 0.62, band: 'halo' };
// Inside a kind, outline shells come first, then bodies, then cores (one batch per mask, in order of first use).
const KINDS: Kind[] = [
  {
    // Hook rune: a thick hook with a smaller hook turned against it inside, round a small four-point spark.
    id: 'hook', dir: 1, base: 20,
    slots: [{ t: 0.3, x: -0.3, y: 0.05, z: 0.1 }, { t: 3.0, x: 0.3, y: -0.15, z: -0.15 }, { t: 5.6, x: 0.02, y: 0.25, z: 0.05 }],
    parts: [
      HALO,
      { key: 'ol', tex: 'crescent', size: 0.38, band: 1 },
      { key: 'ol2', tex: 'crescent', size: 0.27, band: 1, rot: 150 },
      { key: 'body', tex: 'crescent', size: 0.32, band: 3 },
      { key: 'body2', tex: 'crescent', size: 0.22, band: 3, rot: 150 },
      { key: 'core_ol', tex: 'star', size: 0.15, band: 1, rot: 20 },
      { key: 'core', tex: 'star', size: 0.11, band: 4, rot: 20 },
    ],
  },
  {
    // Spoke rune: an uneven six-spoke mark round a hollow hub.
    id: 'spoke', dir: -1, base: 75,
    slots: [{ t: 1.6, x: 0.25, y: 0.15, z: 0.12 }, { t: 4.3, x: -0.28, y: -0.2, z: -0.1 }, { t: 6.9, x: 0.08, y: -0.05, z: 0.2 }],
    parts: [
      HALO,
      { key: 'ol', tex: 'flash', size: 0.43, band: 1 },
      { key: 'body', tex: 'flash', size: 0.35, band: 3 },
      { key: 'hub_ol', tex: 'ring_hard', size: 0.17, band: 1 },
      { key: 'hub', tex: 'ring_hard', size: 0.135, band: 4 },
    ],
  },
];

const partColour = (p: Palette, band: Part['band']): Gradient => (band === 'halo' ? flat(p[2], 0.035) : flat(p[band]));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', ...o,
});
const carrierRender = { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };
/** Carrier travel time: it fires its death sub emitters two steps after its burst. */
const TRAVEL = 2 / 60;
const wrap = (t: number) => ((t % P) + P) % P;

/**
 * All emitters of one rune kind. Each slot is a rune born at a fixed time and place every period; stage k of every slot
 * is fired by its own hidden carrier (sub emitters are one level deep, so no chains), burst at the stage's time mod P.
 * A rune that crosses the end of the period therefore also exists at t = 0, at the age it would have: the loop has
 * no seam and frame 1 already shows runes of all ages. The held parts of stage k are shared by every slot of a kind.
 */
function rune(kind: Kind, p: Palette): Emitter[] {
  const out: Emitter[] = [];
  kind.slots.forEach((slot, i) => {
    for (let k = 0; k < K; k++) {
      out.push(em({
        id: `${kind.id}_s${i}_c${k}`, phase: 'loop', loop: true, lifetime: CL, size: 0.01,
        bursts: [{ time: wrap(slot.t + k * S - TRAVEL), count: 1 }],
        velocity: carry([slot.x, H + slot.y + VY * k * S, slot.z], CL), colorOverLifetime: HIDDEN, render: carrierRender,
        subEmitters: kind.parts.map((part) => ({ trigger: 'death' as const, emitter: `${kind.id}${k}_${part.key}` })),
      }));
    }
  });
  for (let k = 0; k < K; k++) {
    for (const part of kind.parts) {
      out.push(em({
        id: `${kind.id}${k}_${part.key}`, sub: true, lifetime: S + OVERLAP, size: part.size, maxParticles: 2 * kind.slots.length,
        rotation: kind.base + (part.rot ?? 0) + kind.dir * STEP * k, velocity: [0, VY, 0],
        colorOverLifetime: partColour(p, part.band), sizeOverLifetime: slice(k),
        render: part.band === 'halo'
          ? { mode: 'billboard', texture: part.tex, blend: 'additive', intensity: 1, order: -1 }
          : { mode: 'billboard', texture: part.tex, blend: 'alpha', intensity: 1 },
      }));
    }
  }
  return out;
}

// ---- motes: a steady stream with a t = 0 prewarm (hidden carriers place motes of each age where they would be) ----
const MOTE_LIFE = 2.4;
const MOTE_V = 0.32;
const moteCurve: Curve = [[0, 0.3], [0.1, 1.2], [0.2, 1], [0.8, 0.9], [1, 0]];
const moteColour = (p: Palette): Gradient => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]);
function motes(p: Palette): Emitter[] {
  const base = em({
    id: 'motes', phase: 'loop', loop: true, rate: 3, bursts: [], maxParticles: 16, lifetime: [MOTE_LIFE - 0.3, MOTE_LIFE + 0.3],
    size: [0.045, 0.06], shape: { type: 'sphere', radius: 0.5 }, velocity: [0, MOTE_V, 0], rotation: [0, 360],
    noise: { strength: 0.12, frequency: 1, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: moteColour(p), sizeOverLifetime: moteCurve,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  });
  const out: Emitter[] = [];
  const groups = 4;
  for (let g = 0; g < groups; g++) {
    const f = (g + 0.5) / groups;
    const a = f * MOTE_LIFE;
    const id = `motes_pre${g}`;
    out.push(em({
      id, phase: 'loop', lifetime: CL, size: 0.01, velocity: carry([0, MOTE_V * a + 0.6, 0], CL), colorOverLifetime: HIDDEN,
      render: carrierRender, subEmitters: [{ trigger: 'death', emitter: `${id}_p` }],
    }));
    const c = at(moteCurve, f);
    out.push({
      ...base, id: `${id}_p`, sub: true, phase: undefined, loop: false, rate: 0, maxParticles: 4,
      bursts: [{ time: 0, count: 2 }], lifetime: [MOTE_LIFE * (1 - f) - 0.2, MOTE_LIFE * (1 - f) + 0.2],
      size: [0.045 * c, 0.06 * c], shape: { type: 'sphere', radius: 0.5 },
      colorOverLifetime: bandsAt(f < 0.35 ? [[0, p[4], 1], [(0.35 - f) / (1 - f), p[3], 1], [(0.7 - f) / (1 - f), p[2], 1]]
        : f < 0.7 ? [[0, p[3], 1], [(0.7 - f) / (1 - f), p[2], 1]] : [[0, p[2], 1]]),
      sizeOverLifetime: [[0, 1], [Math.max(0.01, (0.8 - f) / (1 - f)), 0.9 / c], [1, 0]],
    });
  }
  // The stream starts at 0.6 m (a carrier lifts it), like the prewarmed ones.
  return [...out, em({
    id: 'motes_lift', phase: 'loop', loop: true, rate: 3, bursts: [], maxParticles: 4, lifetime: CL, size: 0.01,
    velocity: carry([0, 0.6, 0], CL), colorOverLifetime: HIDDEN, render: carrierRender,
    subEmitters: [{ trigger: 'death', emitter: 'motes' }],
  }), { ...base, sub: true, phase: undefined, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }] }];
}

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  return [
    ...motes(p),
    ...KINDS.flatMap((k) => rune(k, p)),
  ];
};

const FIRE = build('fire');
const ICE = build('ice');
const grads = (list: Emitter[]): Record<string, Gradient> => Object.fromEntries(list.map((e) => [e.id, e.colorOverLifetime]));

/** Light breathing over one period: slow and uneven, the same value at both ends. */
const breath: [number, number][] = [
  [0, 0.9], [0.12, 1.05], [0.25, 0.85], [0.37, 1.0], [0.5, 0.8], [0.62, 1.05], [0.75, 0.9], [0.87, 1.0], [1, 0.9],
];

export default defineEffect({
  id: 'environment_loop/glyphs',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) }, ice: { gradients: grads(ICE) } },
  emitters: FIRE,
  lights: [{ id: 'glow', anchor: 'source', phase: 'loop', color: 'element', intensity: breath, range: 2 }],
});
