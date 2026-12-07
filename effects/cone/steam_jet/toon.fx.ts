// cone/steam_jet, toon (water; damage tier): a pressurised white steam blast in a widening wedge that curls up at the
// end. Intro: the jet is already in flight at the first frame (seeded core and billows). Loop: a near-white jet core (the brightest
// value) blasts out of the nozzle inside a stream of white steam billows edged in a dark water-blue band; the billows
// grow as they rush forward, so the stream widens into a clear wedge. At the reach the steam slows and curls: lobed
// curl puffs bloom with a scale pop and roll up, each with a white crescent curl line on a dark backing, while a few
// water droplets spit out of the jet and fall. Outro: the jet cuts off, the last billows roll on and curl away. Bands are
// hard-stop (white, pale blue, saturated blue, dark outline), alpha with hard masks, so it holds on the light
// background. Forward is local +X (aimed at `to`). Numbers are art, tuned by eye on the factory renders; none is a
// target.
//
// Curls are fired at the reach by unseen carriers (`subEmitters` on death); the bands of a curl share its spawn point,
// size and rotation, so the outline shows round every lobe.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of water, dark to light. */
const WATER: Palette = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const INTRO = 0.2;
const LOOP_END = 2.7;
const END = 3.1;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Stream speed (m/s) and billow life: the straight stream reaches about FWD * LIFE. */
const FWD = 2.5;
const LIFE = 0.44;
/** Billows: small at the nozzle, wide at the reach, shrinking out at the very end. */
const GROW: Curve = [[0, 0.25], [0.12, 0.5], [0.75, 1.15], [0.9, 1.1], [1, 0]];
const CURL: Curve = [[0, 0.3], [0.1, 1.15], [0.2, 0.92], [0.3, 1.0], [0.7, 1.1], [0.85, 0.85], [1, 0]];

const puff = (order?: number) => ({ mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => ({
  ...at, loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, ...o,
});
/** One looping stream layer: random spread (sphere speed) on a forward drift, so the stream fans into a cone. */
const stream = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => em({
  phase: 'loop', loop: true, rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 }, velocity: [FWD, 0, 0], ...o,
});

/** The loop streams also run through the intro (copies `<id>_i`), so the first frame is already a full jet. */
const withIntro = (list: Emitter[]): Emitter[] => [
  ...list.filter((e) => e.phase === 'loop').map((e) => ({ ...e, id: `${e.id}_i`, phase: 'intro' as const, loop: false })),
  ...list,
];

/** The stream layers also run through the outro (copies `<id>_o`), so the jet core is alive across the seam. */
const withOutro = (list: Emitter[], ids: string[]): Emitter[] => [
  ...list,
  ...list.filter((e) => ids.includes(e.id)).map((e) => ({ ...e, id: `${e.id}_o`, phase: 'outro' as const, loop: false })),
];

/** A curve's tail from life fraction `f` on, rescaled to a full life (a particle born `f` of the way through its life). */
const tailCurve = (c: Curve, f: number): Curve => {
  const v = (t: number) => {
    for (let i = 0; i + 1 < c.length; i++) {
      const [t0, v0] = c[i]!; const [t1, v1] = c[i + 1]!;
      if (t >= t0 && t <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
    return c[c.length - 1]![1];
  };
  return [[0, v(f)], ...c.filter(([t]) => t > f).map(([t, y]) => [(t - f) / (1 - f), y] as [number, number])];
};
/** A hard-band gradient's tail from `f` on (the band showing at `f` first). */
const tailGrad = (g: Gradient, f: number): Gradient => {
  let cur = g[0]!;
  for (const k of g) if (k.t <= f) cur = k;
  return [{ ...cur, t: 0 }, ...g.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
};
/** Seed: the stream already in flight at the first frame (no prewarm in FXIR). Unseen carriers fire at t=0 to spots
 * along the jet and drop billows there that are already `f` of the way through their life, at the matching size. */
const CL = 0.04;
const SEEDS: [f: number, y: number, z: number][] = [[0.3, 0.06, -0.08], [0.45, -0.1, 0.1], [0.6, 0.12, 0.05], [0.75, -0.06, -0.14], [0.88, 0.1, 0.12]];
const seeded = (list: Emitter[]): Emitter[] => {
  const byId = Object.fromEntries(list.map((e) => [e.id, e]));
  const out: Emitter[] = [];
  SEEDS.forEach(([f, y, z], k) => {
    const subs = ['outline', 'body'].map((id) => {
      const e = byId[id]!;
      const life = Array.isArray(e.lifetime) ? e.lifetime[1] : e.lifetime;
      return em({
        id: `${id}_seed${k}`, sub: true, maxParticles: 2, bursts: [{ time: 0, count: 1 }], lifetime: life * (1 - f),
        size: e.size, rotation: e.rotation, velocity: [FWD, 0, 0], sizeOverLifetime: tailCurve(e.sizeOverLifetime!, f),
        colorOverLifetime: tailGrad(e.colorOverLifetime, f), render: e.render,
      });
    });
    const x = FWD * LIFE * f - FWD * CL;
    out.push(em({
      id: `seed${k}`, phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: CL, size: 0.01,
      velocity: carry([x, y, z], CL), colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
      subEmitters: subs.map((e) => ({ trigger: 'death' as const, emitter: e.id })), render: puff(),
    }), ...subs);
  });
  // The jet core already in flight: needle streaks along the first part of the jet, so frame 1 has its core.
  const jet = byId['jet']!;
  const JET_V = 5.4;
  const JET_L = 0.19;
  ([[0.2, 0], [0.45, 0], [0.7, 0]] as [number, number][]).forEach(([f], k) => {
    const sub = em({
      id: `jet_seed${k}`, sub: true, maxParticles: 2, bursts: [{ time: 0, count: 1 }], lifetime: JET_L * (1 - f),
      size: jet.size, velocity: [JET_V, 0, 0], sizeOverLifetime: tailCurve(jet.sizeOverLifetime!, f),
      colorOverLifetime: tailGrad(jet.colorOverLifetime, f), render: jet.render,
    });
    out.push(em({
      id: `jseed${k}`, phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: CL, size: 0.01,
      velocity: carry([JET_V * JET_L * f - JET_V * CL, 0, 0], CL), colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
      subEmitters: [{ trigger: 'death' as const, emitter: sub.id }], render: puff(),
    }), sub);
  });
  // A curl already blooming at the reach.
  out.push(em({
    id: 'seed_curl', phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: CL, size: 0.01,
    velocity: carry([3.3 * 0.33, 0.05, 0], CL), colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
    subEmitters: ['curl_ol', 'curl', 'curl_arc_ol', 'curl_arc'].map((emitter) => ({ trigger: 'death' as const, emitter })), render: puff(),
  }));
  // Seed billows draw under the live stream: put them first.
  return [...out, ...list];
};

const build = (p: Palette): Emitter[] => seeded(withOutro(withIntro([
  // Curls at the reach: an unseen carrier flies out with the stream and, where it stops, a lobed curl puff (dark
  // outline under white body) blooms and rolls up, with a white crescent curl line over it.
  stream({
    id: 'curl_seed', maxParticles: 6, rate: 8, bursts: [{ time: 0, count: 1 }], lifetime: [0.3, 0.36], speed: [0.4, 0.9],
    size: 0.01, velocity: [3.3, 0, 0], colorOverLifetime: bandsAt([[0, '#ffffff', 0]]),
    subEmitters: ['curl_ol', 'curl', 'curl_arc_ol', 'curl_arc'].map((emitter) => ({ trigger: 'death' as const, emitter })),
    render: puff(),
  }),
  em({
    id: 'curl_ol', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.6, size: 0.8, rotation: 40,
    velocity: [0.35, 0.7, 0], sizeOverLifetime: CURL, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: puff(),
  }),
  em({
    id: 'curl', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.6, size: 0.68, rotation: 40,
    velocity: [0.35, 0.7, 0], sizeOverLifetime: CURL,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]), render: puff(),
  }),
  em({
    id: 'curl_arc_ol', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.38, size: 0.62, rotation: 200,
    velocity: [0.35, 0.8, 0], sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.7, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[1], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'curl_arc', sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: 0.38, size: 0.52, rotation: 200,
    velocity: [0.35, 0.8, 0], sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.7, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Stream: the dark outline billows, then the white body billows a size smaller.
  stream({
    id: 'outline', maxParticles: 40, rate: 56, bursts: [{ time: 0, count: 6 }], lifetime: [LIFE, LIFE + 0.03], speed: [0.5, 0.7],
    size: [0.52, 0.56], sizeOverLifetime: GROW, colorOverLifetime: bandsAt([[0, p[1], 1]]), render: puff(),
  }),
  stream({
    id: 'body', maxParticles: 40, rate: 56, bursts: [{ time: 0, count: 6 }], lifetime: [LIFE - 0.03, LIFE], speed: [0.45, 0.65],
    size: [0.46, 0.5], sizeOverLifetime: GROW,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.85, p[2], 1]]), render: puff(),
  }),
  // Jet core: fast near-white streaks blasting straight out of the nozzle (the pressure), over the stream.
  stream({
    id: 'jet', maxParticles: 16, rate: 60, bursts: [{ time: 0, count: 3 }], lifetime: [0.16, 0.19], speed: [0.05, 0.2],
    size: [0.15, 0.18], rotation: undefined, velocity: [5.4, 0, 0], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [0.7, 0.9], [1, 0]], colorOverLifetime: bandsAt([[0, p[4], 1]]),
    render: { mode: 'stretched', stretch: 0.06, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Droplets: a few water drops spit out of the jet and fall.
  stream({
    id: 'drops', maxParticles: 12, rate: 14, lifetime: [0.45, 0.55], speed: [0.8, 1.4], size: [0.07, 0.09], rotation: undefined,
    velocity: [2.4, 0.7, 0], gravity: 7, sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [0.8, 1], [1, 0]],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Outro: the jet cuts off; a last few cooling billows roll on forward and up.
  em({
    id: 'fade_ol', phase: 'outro', maxParticles: 3, bursts: [{ time: 0, count: 2 }], lifetime: [0.4, 0.46], speed: [0.3, 0.6],
    size: 0.66, rotation: 60, shape: { type: 'sphere', radius: 0.15 }, velocity: [1.8, 0.5, 0],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0]], colorOverLifetime: bandsAt([[0, p[1], 1]]), render: puff(),
  }),
  em({
    id: 'fade', phase: 'outro', maxParticles: 3, bursts: [{ time: 0, count: 2 }], lifetime: [0.36, 0.4], speed: [0.3, 0.6],
    size: 0.56, rotation: 60, shape: { type: 'sphere', radius: 0.15 }, velocity: [1.8, 0.5, 0],
    sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0]], colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: puff(),
  }),
]), ['curl_seed', 'outline', 'body', 'jet', 'drops']));

const grads = Object.fromEntries(build(WATER).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'cone/steam_jet',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: grads } },
  emitters: build(WATER),
});
