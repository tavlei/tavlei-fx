// cast/invoke, toon (lightning, nature; basic tier): light falls from above onto the caster's raised hands while motes
// rise round them. Intro: a first drop of light shoots down out of the sky, the shaft strikes in thin, overshoots wide and
// steps back, and a banded core pops in at the hands with overshoot. Loop: a banded shaft of light stands from the top of the frame down
// onto the hands (lightning: a jagged bolt in two shapes that flicker; nature: a straight flat-banded column), bright
// drops run down it, motes rise round the hands (lightning: crackle stars; nature: spores), hard rings close in on the
// hands and the core (dark edge, mid rim, body, pale heart: the brightest value) pulses in
// three steps; nature also drops a few leaves down round the shaft and lightning crackles on the core's edge. Outro, in
// order: the shaft pinches shut in steps, the core swells in steps, then it pops into a star flash that overshoots, a
// ring rushing out and hot sparks thrown on all sides, the hand-off to the delivery effect. Basic tier: small, the element ramp greyed down a little. Numbers are
// art, tuned by eye on the factory renders; none is a target.
//
// The shaft is one stretched quad per band with its head at the hands and a slow downward drift that only sets the
// axis (length = size + speed * stretch), so it reaches up to the top of the frame; the core covers its foot. Drops of light
// and leaves come from unseen carriers that fly up the shaft and fire their sub emitters on death (bands.ts `carry`).
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'lightning' | 'nature';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
};
/** Basic tier: pull each colour a little toward the grey of its own value (lower saturation, same value order). */
const desat = (hex: string, k: number): string => {
  const c = [0, 1, 2].map((i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16));
  const y = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return `#${c.map((v) => Math.round(v + (y - v) * k).toString(16).padStart(2, '0')).join('')}`;
};
const muted = (p: Palette): Palette => p.map((c) => desat(c, 0.25)) as unknown as Palette;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for its element, zero alpha for the other. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.5;
/** The first drop lands at the hands at about this intro time; the shaft strikes in then. */
const STRIKE = 0.17;
const LOOP = 1.6;
const LOOP_END = INTRO + LOOP;
const END = LOOP_END + 0.6;
/** Core and shaft beat: five per loop period, so the seam does not show (and off the 12-frame sheet's step). */
const BEAT = 0.32;
/** Bolt flicker: A and B shapes swap every FLICK seconds (10 of each per period), off the sheet's frame step. */
const FLICK = 0.08;
/** Release: the shaft pinches out first, the core swells, then the pop at POP (outro time). */
const POP = 0.2;

/** Shaft: length from the hands up (its tip just inside the top of the frame), drift that sets its axis. */
const SHAFT_LEN = 1.95;
const DRIFT = 0.05;
/** Height the carriers fly to before the drops fall; a drop's stretched tail reaches up to the shaft's tip. */
const TOP = 1.25;
const CARRY_LIFE = 0.05;

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 3, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', ...o,
});
type Tex = 'disc' | 'star' | 'ring_hard' | 'streak' | { file: string };
const bill = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** `peak`: the largest size scale the band reaches, so the overshoot does not push its tip out of the frame. */
const shaftRender = (texture: Tex, width: number, peak = 1) =>
  ({ mode: 'stretched' as const, stretch: (SHAFT_LEN - width * peak) / DRIFT, texture, blend: 'alpha' as const, intensity: 1 });
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });
const LEAF = { file: 'textures/toon/leaf.png' };

/** Stepped pulses (toon "on twos"): the core beats wide then narrow, the shaft the other way round. */
const corePulse: Curve = [[0, 0.86], [0.33, 0.86], [0.33, 1], [0.66, 1], [0.66, 1.16], [1, 1.16]];
const shaftPulse: Curve = [[0, 1.12], [0.33, 1.12], [0.33, 1], [0.66, 1], [0.66, 0.86], [1, 0.86]];
/** Intro strike of the shaft (width): thin, then a hard overshoot, then stepped down to full. */
const popIn: Curve = [[0, 0.25], [0.15, 0.25], [0.15, 0.7], [0.3, 0.7], [0.3, 1.45], [0.62, 1.45], [0.62, 1.15], [0.8, 1.15], [0.8, 1], [1, 1]];
/** Outro pinch of the shaft: stepped shut. */
const pinch: Curve = [[0, 1], [0.25, 1], [0.25, 0.6], [0.55, 0.6], [0.55, 0.3], [0.8, 0.3], [0.8, 0.12], [1, 0.12]];
/** Star flash: in at half size, a hard overshoot to 1.4x, then stepped down to full, smaller, out. */
const POP_CURVE: Curve = [[0, 0.5], [0.06, 0.5], [0.06, 1.4], [0.4, 1.4], [0.4, 1], [0.7, 1], [0.7, 0.55], [1, 0.55]];
const reps = (n: number, dt: number, t0 = 0) => Array.from({ length: n }, (_, i) => ({ time: t0 + i * dt, count: 1 }));

const build = (el: El): Emitter[] => {
  const p = muted(RAMPS[el]);
  const L = el === 'lightning';
  const out: Emitter[] = [];

  // Shaft, lightning: the jagged bolt (dark outline, body, pale core) in two shapes that swap every FLICK seconds.
  const BOLT_W = 0.78;
  const boltBands = [['out', p[1], 1], ['body', p[2], 1], ['core', p[3], 1]] as const;
  for (const shape of ['a', 'b'] as const) {
    for (const [layer, c, a] of boltBands) {
      const g = only(el, 'lightning', bandsAt([[0, c, a]]));
      // B strikes a little wider than A, so each re-strike reads as a new bolt.
      const base = { size: shape === 'a' ? BOLT_W : BOLT_W * 1.18, velocity: [0, -DRIFT, 0] as [number, number, number], render: shaftRender(boltTex(shape, layer), BOLT_W), colorOverLifetime: g };
      out.push(
        em({ id: `bolt_${shape}_${layer}`, phase: 'loop', loop: true, lifetime: FLICK + 0.012, bursts: reps(10, 2 * FLICK, shape === 'a' ? 0 : FLICK), maxParticles: 2, ...base }),
      );
      if (shape === 'a') {
        out.push(
          em({ id: `in_bolt_${layer}`, phase: 'intro', lifetime: INTRO - STRIKE + 0.02, bursts: [{ time: STRIKE, count: 1 }], sizeOverLifetime: popIn, ...base, render: shaftRender(boltTex(shape, layer), BOLT_W, 1.45) }),
          em({ id: `out_bolt_${layer}`, phase: 'outro', lifetime: 0.18, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: pinch, ...base }),
        );
      }
    }
  }

  // Shaft, nature: a straight column in three flat bands (mid-dark rim, green body, pale line), see-through rim.
  const colBands = [['col_back', 0.46, p[1], 1], ['col', 0.34, p[2], 1], ['col_hot', 0.14, p[3], 1]] as const;
  for (const [id, w, c, a] of colBands) {
    const g = only(el, 'nature', bandsAt([[0, c, a]]));
    const base = { size: w, velocity: [0, -DRIFT, 0] as [number, number, number], render: shaftRender('disc', w), colorOverLifetime: g };
    out.push(
      em({ id, phase: 'loop', loop: true, lifetime: BEAT + 0.012, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: shaftPulse, ...base }),
      em({ id: `in_${id}`, phase: 'intro', lifetime: INTRO - STRIKE + 0.02, bursts: [{ time: STRIKE, count: 1 }], sizeOverLifetime: popIn, ...base, render: shaftRender('disc', w, 1.45) }),
      em({ id: `out_${id}`, phase: 'outro', lifetime: 0.18, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: pinch, ...base }),
    );
  }

  // Drops of light run down the shaft onto the hands: carriers fly up the axis and drop a bright streak each.
  const FALL = 9;
  const dropLife = TOP / FALL;
  const carrier = (id: string, phase: 'intro' | 'loop', subs: string[], o: Partial<Emitter>) => em({
    id, phase, loop: phase === 'loop', lifetime: CARRY_LIFE, size: 0.01, velocity: carry([0, TOP, 0], CARRY_LIFE),
    colorOverLifetime: bandsAt([[0, p[2], 0]]), render: bill('disc'),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), maxParticles: 4, ...o,
  });
  out.push(
    carrier('drop_carrier', 'loop', ['drop'], { rate: 6.25, bursts: [{ time: 0, count: 1 }] }),
    carrier('in_carrier', 'intro', ['in_drop'], { bursts: [{ time: 0, count: 1 }] }),
    em({
      id: 'drop', sub: true, lifetime: dropLife, size: 0.26, velocity: [0, -FALL, 0], bursts: [{ time: 0, count: 1 }], maxParticles: 6,
      sizeOverLifetime: [[0, 0.7], [0.2, 0.7], [0.2, 1], [1, 1]],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[4], 1]]),
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The first drop is bigger: it opens the shaft.
    em({
      id: 'in_drop', sub: true, lifetime: dropLife, size: 0.3, velocity: [0, -FALL, 0], bursts: [{ time: 0, count: 1 }], maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
  );

  // Nature: leaves drift down round the shaft, tumbling (carrier at the top drops two at a time).
  const LEAF_FALL = 2.4;
  out.push(
    carrier('leaf_carrier', 'loop', ['leaf_fall'], { rate: 2.5, bursts: [{ time: 0, count: 1 }] }),
    em({
      id: 'leaf_fall', sub: true, lifetime: [0.78, 0.86], size: [0.2, 0.24], velocity: [0, -LEAF_FALL, 0], rotation: [0, 360],
      bursts: [{ time: 0, count: 2 }], maxParticles: 8, shape: { type: 'sphere', radius: 0.42 },
      sizeOverLifetime: [[0, 0], [0.1, 1.2], [0.2, 1.2], [0.2, 1], [0.45, 1], [0.45, 0.6], [0.6, 0.6], [0.6, 1], [0.85, 1], [0.85, 0.5], [1, 0.5]],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.45, p[2], 1]])), render: bill(LEAF),
    }),
  );

  // Motes rise round the hands: crackle stars (lightning) or spores (nature); pop in, rise, step down and out.
  const moteSize: Curve = [[0, 0], [0.1, 1.3], [0.2, 1.3], [0.2, 1], [0.75, 1], [0.75, 0.55], [1, 0.55]];
  out.push(
    em({
      id: 'motes', phase: 'loop', loop: true, lifetime: [0.6, 0.7], size: [0.16, 0.21], rate: 16, maxParticles: 14,
      velocity: [0, 1.3, 0], shape: { type: 'sphere', radius: 0.75 }, rotation: [0, 90], sizeOverLifetime: moteSize,
      colorOverLifetime: only(el, 'lightning', bandsAt([[0, p[2], 1], [0.5, p[1], 1]])), render: bill('star'),
    }),
    em({
      id: 'spores', phase: 'loop', loop: true, lifetime: [0.6, 0.7], size: [0.1, 0.14], rate: 16, maxParticles: 14,
      velocity: [0, 1.1, 0], shape: { type: 'sphere', radius: 0.75 }, sizeOverLifetime: moteSize,
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[2], 1], [0.5, p[1], 1]])), render: bill('disc'),
    }),
  );

  // Gathering: hard rings step inward onto the hands; one born per beat, each lives two beats, so two are always in
  // flight (continuous, no blinking) and the inner one stays outside the core.
  out.push(
    em({
      id: 'gather', phase: 'loop', loop: true, lifetime: 2 * BEAT + 0.012, size: 1.9, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }],
      maxParticles: 4,
      sizeOverLifetime: [[0, 1], [0.25, 1], [0.25, 0.86], [0.5, 0.86], [0.5, 0.72], [0.75, 0.72], [0.75, 0.6], [1, 0.6]],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[2], 1]]), render: bill('ring_hard'),
    }),
  );

  // Core: four flat bands at the hands (dark edge, mid rim, body, pale heart), over the shaft's foot, pulsing in steps.
  const cores = [['core_back', 0.86, p[0]], ['core_rim', 0.76, p[1]], ['core', 0.64, p[2]], ['core_hot', 0.34, p[4]]] as const;
  for (const [id, size, c] of cores) {
    const g = bandsAt([[0, c, 1]]);
    out.push(
      em({ id, phase: 'loop', loop: true, lifetime: BEAT + 0.012, size, rate: 1 / BEAT, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: corePulse, colorOverLifetime: g, render: bill('disc', 1) }),
      em({ id: `in_${id}`, phase: 'intro', lifetime: INTRO - 0.15 + 0.02, size, bursts: [{ time: 0.15, count: 1 }], sizeOverLifetime: [[0, 0], [0.15, 0], [0.15, 0.6], [0.35, 0.6], [0.35, 1.4], [0.7, 1.4], [0.7, 0.86], [1, 0.86]], colorOverLifetime: g, render: bill('disc', 1) }),
      em({ id: `out_${id}`, phase: 'outro', lifetime: POP / 0.6, size, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 1], [0.2, 1], [0.2, 1.22], [0.4, 1.22], [0.4, 1.42], [0.6, 1.42], [0.6, 0.8], [0.8, 0.8], [0.8, 0.4], [1, 0.4]], colorOverLifetime: g, render: bill('disc', 1) }),
    );
  }

  // Edge flavour: lightning crackle stars flicker on the core's rim; nature: small leaves sprout off it.
  out.push(
    em({
      id: 'crackle', phase: 'loop', loop: true, lifetime: 0.1, size: [0.18, 0.24], rate: 16, maxParticles: 4, rotation: [0, 90],
      shape: { type: 'sphere', radius: 0.4 }, sizeOverLifetime: [[0, 0.5], [0.3, 0.5], [0.3, 1.15], [1, 1.15]],
      colorOverLifetime: only(el, 'lightning', bandsAt([[0, p[3], 1], [0.5, p[2], 1]])), render: bill('star', 1),
    }),
    em({
      id: 'sprout', phase: 'loop', loop: true, lifetime: 0.3, size: [0.18, 0.22], rate: 8, maxParticles: 4, rotation: [0, 360],
      speed: 0.6, shape: { type: 'sphere', radius: 0.3 }, sizeOverLifetime: [[0, 0], [0.2, 1.2], [0.4, 1.2], [0.4, 1], [0.8, 1], [0.8, 0.5], [1, 0.5]],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.5, p[2], 1]])), render: bill(LEAF, 1),
    }),
  );

  // Outro: the core pops into a star flash and a ring rushing out (the release hand-off).
  out.push(
    em({
      id: 'pop_ring', phase: 'outro', lifetime: 0.34, size: 1.9, bursts: [{ time: POP, count: 1 }],
      sizeOverLifetime: [[0, 0.4], [0.2, 0.95], [0.6, 1.15], [1, 1.3]],
      // steps out before the end: mid band, darker band, then a dim last band, then cut
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.65, p[0], 0.7]]), render: bill('ring_hard', 1),
    }),
    // Release sparks: hot streaks thrown out on all sides, stepping down the ramp.
    em({
      id: 'sparks', phase: 'outro', lifetime: [0.26, 0.34], size: [0.2, 0.24], speed: [2.6, 3.4], maxParticles: 12,
      bursts: [{ time: POP, count: 10 }], shape: { type: 'sphere', radius: 0.2 }, gravity: 2,
      sizeOverLifetime: [[0, 1.2], [0.4, 1.2], [0.4, 1], [0.75, 1], [0.75, 0.6], [1, 0.6]],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]]),
      render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1, order: 3 },
    }),
    // Star flash: overshoots past full size for its first frames (the scale pop), then steps down and out.
    em({
      id: 'pop_back', phase: 'outro', lifetime: 0.4, size: 1.5, rotation: 0, bursts: [{ time: POP, count: 1 }],
      sizeOverLifetime: POP_CURVE, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: bill('star', 2),
    }),
    em({
      id: 'pop', phase: 'outro', lifetime: 0.38, size: 1.2, rotation: 0, bursts: [{ time: POP, count: 1 }],
      sizeOverLifetime: POP_CURVE, colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
      render: bill('star', 2),
    }),
  );
  return out;
};

const ELS: El[] = ['lightning', 'nature'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'cast/invoke',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('lightning'),
});
