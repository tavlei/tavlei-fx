// summon/swarm, toon (nature, poison; damage): a cloud of insects gathers from all sides and takes a shape.
// Anticipation: a shadow grows on the ground while insects (dark dashes and bright dashes, stretched by their speed)
// stream in from every side to a point above it and pile into a lobed buzzing ball that grows in steps, wobbling on
// twos. Impact: the ball bursts with a near-white star flash and a hard ring, a ground ring snaps out, and the summoned
// thing pops out of the swarm with overshoot: a lobed body (dark outline, saturated body, pale heart) with two crescent
// wings that flutter on twos. Dissipation: the leftover insects scatter outward, element motes drift off (nature: leaf
// crescents, poison: bubbles), the thing shrinks away in steps. Damage tier: saturated, clear silhouette. Side rig view.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The swarm point sits above the ground through invisible carriers (`carry`); a sub emitter is born where its carrier
// dies, so the ball, the thing and every insect stream share that point.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; flavor: 'leaf' | 'bubble' };
/** taxonomy/element.yaml ramps, dark to light. */
const LOOKS: Record<string, Look> = {
  nature: { p: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'], flavor: 'leaf' },
  poison: { p: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'], flavor: 'bubble' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => bandsAt([[0, c, 0]]);
/** The last band fades to nothing at the end of life (no pop-off). */
const fadeOut = (g: Gradient): Gradient => [...g.slice(0, -1), { ...g[g.length - 1]!, a: 0 }];

const ANT = 0.8;
const IMP = 0.2;
const DUR = 2.0;
/** Swarm point height (m) and carrier life. */
const GY = 1.0;
const CL = 0.04;
const FPS2 = 1 / 12;

/** The ball grows in steps over the anticipation and wobbles on twos (one key pair per 1/12 s). */
const BALL_LIFE = ANT - 0.05 + 0.01;
const ballGrow: Curve = (() => {
  const n = Math.floor(BALL_LIFE / FPS2);
  const c: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const t = Math.min(1, (k * FPS2) / BALL_LIFE);
    const v = (0.12 + 0.88 * t ** 1.4) * (k % 2 ? 0.93 : 1.05);
    if (k > 0) c.push([Math.max(t - 0.001, c[c.length - 1]![0] + 0.0005), c[c.length - 1]![1]]);
    c.push([t, v]);
  }
  return c;
})();
/** The thing pops in with overshoot, holds, then shrinks away in steps. */
const THING_LIFE = DUR - ANT - 0.08;
const thingPop: Curve = [[0, 0.5], [0.04, 1.28], [0.09, 0.9], [0.14, 1.04], [0.18, 1], [0.5, 1], [0.56, 0.78], [0.66, 0.56], [0.76, 0.34], [0.86, 0.16], [1, 0.05]];
/** Wings stay hidden until the vertical burst ring has grown past them (no circle-with-slash), then pop in and
 * flutter on twos while the thing holds. */
const WING_IN = 0.3 / THING_LIFE;
const flutter: Curve = (() => {
  const c: [number, number][] = [[0, 0], [WING_IN - 0.001, 0], [WING_IN, 0.4], [WING_IN + 0.04, 1.0]];
  const step = FPS2 / THING_LIFE;
  let t = WING_IN + 0.08;
  let k = 0;
  while (t + step < 0.56) {
    c.push([t, k % 2 ? 0.82 : 1.05], [t + step - 0.001, k % 2 ? 0.82 : 1.05]);
    t += step;
    k++;
  }
  c.push([0.56, 0.7], [0.66, 0.45], [0.76, 0.25], [0.86, 0.1], [1, 0]);
  return c;
})();

/** Rings live to just after the last sheet frame but one: they expand, settle, then fade over frames 9-11 (never cut). */
const BR_LIFE = 1.0;
const BR_SIZE: Curve = [[0, 0.3], [0.13, 0.85], [0.65, 1.25], [1, 1.3]];
const GR_LIFE = 1.05;
const GR_SIZE: Curve = [[0, 0.2], [0.14, 0.8], [0.71, 1.2], [1, 1.25]];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', ...o,
});
const sprite = (texture: 'disc' | 'star' | 'crescent' | 'ring_hard' | 'puff' | 'flash' | 'streak', order: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const flat = (texture: 'disc' | 'ring_hard', order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const dash = (order: number) => ({ mode: 'stretched' as const, stretch: 0.04, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order });
const deathOf = (...ids: string[]) => ids.map((emitter) => ({ trigger: 'death' as const, emitter }));
const sub = { sub: true } as const;
/** Insect streams: bursts every 0.06 s over the gathering. */
const STREAM = Array.from({ length: 11 }, (_, i) => ({ time: Math.round(i * 0.06 * 1000) / 1000, count: 5 }));

const build = ({ p, flavor }: Look): Emitter[] => {
  const ol = p[1];
  const carrier = (id: string, phase: 'anticipation' | 'impact' | 'dissipation', subs: string[]) => em({
    id, phase, lifetime: CL, size: 0.01, velocity: carry([0, GY, 0], CL), colorOverLifetime: hidden(p[2]),
    subEmitters: deathOf(...subs), render: sprite('disc', 0),
  });
  const insects = (id: string, c: Gradient, size: number, order: number) => em({
    id, ...sub, maxParticles: 70, bursts: STREAM, lifetime: [0.3, 0.36], size: [size * 0.8, size],
    speed: [-3.8, -3.2], shape: { type: 'sphere', radius: 1.15 }, noise: { strength: 0.5, frequency: 2.5, scrollSpeed: 1, octaves: 1 },
    colorOverLifetime: c, sizeOverLifetime: [[0, 0], [0.15, 1.1], [0.3, 1], [0.85, 1], [1, 0.3]], render: dash(order),
  });
  const ball = (id: string, size: number, c: Gradient, order: number, rotation = 0) => em({
    id, ...sub, lifetime: BALL_LIFE, size, rotation, colorOverLifetime: c, sizeOverLifetime: ballGrow, render: sprite('puff', order),
  });
  const thing = (id: string, size: number, c: Gradient, order: number, rotation = 0) => em({
    id, ...sub, lifetime: THING_LIFE, size, rotation, colorOverLifetime: fadeOut(c), sizeOverLifetime: thingPop, render: sprite('puff', order),
  });
  /** A wing: a streak (round head out and up, tail at the body), outline behind, placed beside the body by its own
   * carrier. `side` -1 = left, 1 = right. */
  const WING_DEG = 32;
  const wingDir = (side: number): [number, number] => {
    const a = (side > 0 ? WING_DEG : 180 - WING_DEG) * (Math.PI / 180);
    return [Math.cos(a), Math.sin(a)];
  };
  const wingCarrier = (side: number) => {
    const [dx, dy] = wingDir(side);
    return em({
      id: `wing_${side > 0 ? 'r' : 'l'}_lift`, phase: 'impact', lifetime: CL, size: 0.01, velocity: carry([dx * 0.5, GY + dy * 0.5, 0], CL),
      colorOverLifetime: hidden(p[2]), subEmitters: deathOf(`wing_${side > 0 ? 'r' : 'l'}_ol`, `wing_${side > 0 ? 'r' : 'l'}`), render: sprite('disc', 0),
    });
  };
  const wing = (side: number, suf: '' | '_ol', c: Gradient) => em({
    id: `wing_${side > 0 ? 'r' : 'l'}${suf}`, ...sub, lifetime: THING_LIFE, size: suf ? 1.3 : 1.14,
    rotation: side > 0 ? WING_DEG : 180 - WING_DEG, colorOverLifetime: fadeOut(c), sizeOverLifetime: flutter, render: sprite('streak', suf ? 1 : 2),
  });
  return [
    // ---- Ground: a shadow grows under the swarm, a ring snaps out when the thing appears.
    em({ id: 'shadow', phase: 'anticipation', lifetime: DUR - 0.05, size: 1.5, colorOverLifetime: fadeOut(bandsAt([[0, ol, 0.35], [0.2, ol, 0.5], [0.4, ol, 0.65], [0.7, ol, 0.45]])),
      sizeOverLifetime: [[0, 0.15], [0.2, 0.45], [0.4, 0.85], [0.45, 1.15], [0.5, 1], [0.7, 0.9], [1, 0.3]], render: flat('disc', -1) }),
    em({ id: 'ground_ring', phase: 'impact', lifetime: GR_LIFE, size: 3.4,
      colorOverLifetime: fadeOut(bandsAt([[0, p[4], 1], [0.11, p[3], 1], [0.25, p[2], 0.9], [0.43, p[2], 0.7]])),
      sizeOverLifetime: GR_SIZE, render: flat('ring_hard', -1) }),
    // A dark outline band behind each ring keeps it readable on light backgrounds.
    em({ id: 'ground_ring_ol', phase: 'impact', lifetime: GR_LIFE, size: 3.75, colorOverLifetime: fadeOut(bandsAt([[0, ol, 1], [0.43, ol, 0.85]])),
      sizeOverLifetime: GR_SIZE, render: flat('ring_hard', -2) }),
    // ---- Anticipation: insects stream in from every side and pile into a buzzing ball.
    carrier('lift', 'anticipation', ['bugs_dark', 'ball_ol', 'ball', 'ball_core', 'bugs']),
    insects('bugs_dark', bandsAt([[0, p[0], 1], [0.5, ol, 1]]), 0.075, 2),
    ball('ball_ol', 0.95, bandsAt([[0, ol, 1]]), 3),
    ball('ball', 0.8, bandsAt([[0, p[2], 1]]), 4),
    ball('ball_core', 0.4, bandsAt([[0, p[3], 1], [0.7, p[4], 1]]), 5, 40),
    insects('bugs', bandsAt([[0, p[2], 1], [0.4, p[3], 1]]), 0.065, 6),
    // ---- Impact: the ball bursts, the thing pops out: wings behind a lobed body.
    wingCarrier(-1), wingCarrier(1),
    wing(-1, '_ol', bandsAt([[0, ol, 1]])), wing(1, '_ol', bandsAt([[0, ol, 1]])),
    wing(-1, '', bandsAt([[0, p[4], 1], [WING_IN + 0.06, p[3], 1], [0.5, p[2], 1]])), wing(1, '', bandsAt([[0, p[4], 1], [WING_IN + 0.06, p[3], 1], [0.5, p[2], 1]])),
    carrier('pop', 'impact', ['thing_ol', 'thing', 'thing_core', 'burst_ring_ol', 'burst_ring', 'flash_back', 'flash']),
    thing('thing_ol', 1.25, bandsAt([[0, ol, 1]]), 3),
    thing('thing', 1.06, bandsAt([[0, p[4], 1], [0.05, p[3], 1], [0.1, p[2], 1]]), 4),
    thing('thing_core', 0.5, bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.55, p[3], 1]]), 5, 40),
    // Rings expand, settle and fade over frames 9-11; the flash pops, then shrinks over a second frame (pop, then settle).
    em({ id: 'burst_ring_ol', ...sub, lifetime: BR_LIFE, size: 2.65, colorOverLifetime: fadeOut(bandsAt([[0, ol, 1], [0.29, ol, 0.85]])),
      sizeOverLifetime: BR_SIZE, render: sprite('ring_hard', 6) }),
    em({ id: 'burst_ring', ...sub, lifetime: BR_LIFE, size: 2.4, colorOverLifetime: fadeOut(bandsAt([[0, p[4], 1], [0.13, p[3], 1], [0.29, p[2], 0.85]])),
      sizeOverLifetime: BR_SIZE, render: sprite('ring_hard', 7) }),
    em({ id: 'flash_back', ...sub, lifetime: 0.32, size: 2.2, rotation: 10, colorOverLifetime: fadeOut(bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[2], 0.8]])),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [0.55, 0.75], [1, 0.35]], render: sprite('flash', 7) }),
    em({ id: 'flash', ...sub, lifetime: 0.3, size: 1.6, rotation: 10, colorOverLifetime: fadeOut(bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.75, p[3], 0.85]])),
      sizeOverLifetime: [[0, 0.5], [0.25, 1.1], [0.55, 0.75], [1, 0.35]], render: sprite('flash', 7) }),
    // ---- Dissipation: the leftover insects scatter, motes drift off.
    carrier('scatter_lift', 'dissipation', ['scatter_dark', 'scatter', 'motes_leaf', 'motes_bubble']),
    ...([['scatter_dark', bandsAt([[0, p[0], 1], [0.5, ol, 1]]), 0.075, 2], ['scatter', bandsAt([[0, p[3], 1], [0.4, p[2], 1]]), 0.065, 6]] as const).map(([id, c, size, order]) => em({
      id, ...sub, maxParticles: 24, bursts: [{ time: 0, count: 10 }, { time: 0.12, count: 8 }], lifetime: [0.4, 0.55], size: [size * 0.8, size],
      speed: [1.5, 2.2], shape: { type: 'sphere', radius: 0.35 }, noise: { strength: 0.6, frequency: 2.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: c, sizeOverLifetime: [[0, 1], [0.6, 0.9], [1, 0]], render: dash(order),
    })),
    em({
      id: 'motes_leaf', ...sub, maxParticles: 10, bursts: [{ time: 0.05, count: 7 }], lifetime: [0.6, 0.85], size: [0.2, 0.26],
      speed: [0.6, 1.1], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0.9, 0], gravity: 1.2, rotation: [0, 360],
      colorOverLifetime: flavor === 'leaf' ? bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, ol, 0.8]]) : hidden(p[2]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.4, 1], [1, 0]], render: sprite('crescent', 6),
    }),
    em({
      id: 'motes_bubble', ...sub, maxParticles: 10, bursts: [{ time: 0.05, count: 7 }], lifetime: [0.55, 0.8], size: [0.16, 0.24],
      speed: [0.5, 0.9], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 1.0, 0],
      colorOverLifetime: flavor === 'bubble' ? bandsAt([[0, p[3], 1], [0.7, p[4], 1]]) : hidden(p[3]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.75, 1.05], [0.85, 1.35], [0.93, 0.5], [1, 0]], render: sprite('ring_hard', 6),
    }),
  ];
};

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'summon/swarm',
  style: 'toon',
  taxonomy: { role: 'summon', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANT },
    { name: 'impact', start: ANT, end: ANT + IMP },
    { name: 'dissipation', start: ANT + IMP, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.nature!),
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 20, seconds: 0.2 }] },
});
