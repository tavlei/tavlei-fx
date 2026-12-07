// weapon_trail/smoke_trail, toon: a heavy weapon that sheds lobed smoke along its swing. Anticipation: a big banded
// star and a hot flame flare catch on the tip with a scale pop and a first puff coughs out. A hot outlined head flame
// rides the anchor under the tip star all through the swing, so the star never floats free of the trail. Each puff
// throws an offset lobe that swells late and leaves first (three streams of clearly different size and lobe turn). Travel: the tip rides the rig's arc from `from`
// to `to` with a smouldering star on it, and every few hundredths of a second it drops a puff where it passes (hidden
// carriers fire nested puffs on death: a dark rim, a muted body and a pale top lobe, one band each, so every puff is
// outlined and reads on the light background). A fresh puff is small and hot-tinted, billows up to full size while it
// cools into flat smoke bands, curls up and drifts back against the swing, then shrinks to nothing, so the oldest puffs
// at the start of the arc go first and the trail peels away tail first. A few embers (fire) / flecks spit off the tip.
// Impact: where the swing stops a fat cluster of puffs bursts out, the biggest smoke of the effect. Dissipation: the
// cluster rises and shrinks out last. Fire and a cool slate neutral from their ramps; smoke stays far less saturated
// than the tip. Basic tier. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Fire from taxonomy/element.yaml; neutral as a cool slate ramp (dark outline, mid body, thin near-white core). */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  neutral: ['#1e2430', '#3c4658', '#66768e', '#a8b6ca', '#eef2f8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** `k` of the way from `a` to `b` in sRGB. */
function mix(a: string, b: string, k = 0.5): string {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, '0')).join('');
}

const PHASES = [
  { name: 'anticipation' as const, start: 0, end: 0.1 },
  { name: 'travel' as const, start: 0.1, end: 0.55 },
  { name: 'impact' as const, start: 0.55, end: 0.62 },
  { name: 'dissipation' as const, start: 0.62, end: 1.2 },
];
const DURATION = 1.2;
const SWING_HEIGHT = 0.9;
const SWING = PHASES[1].end - PHASES[1].start;

const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'projectile', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'star' | 'puff' | 'streak';
const sprite = (texture: Tex, order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

/** Colour roles per element: smoke is the ramp pulled toward a light ash, so it stays duller than the tip. */
const roles = (p: Palette, ash: string) => ({
  rim: mix(p[0], ash, 0.25),
  body: mix(p[1], ash, 0.55),
  top: mix(p[3], ash, 0.68),
  hotRim: p[1],
  hotBody: p[2],
  hotTop: p[3],
  core: p[4],
  hi: p[3],
  mid: p[2],
  dark: p[0],
});
type Roles = ReturnType<typeof roles>;
type Look = (c: Roles) => Gradient;
const LOOKS: Record<string, Look> = {};
const looked = (e: Emitter, look: Look): Emitter => {
  LOOKS[e.id] = look;
  return e;
};

/** A puff swells (billow), holds, then shrinks to nothing in its last third: no pop, no fade to grey. */
const BILLOW: Curve = [[0, 0.6], [0.1, 0.95], [0.45, 1.25], [0.7, 1.15], [1, 0]];
/** A lobe starts tiny, swells late and leaves before its body: the break-up beat. */
const LOBE: Curve = [[0, 0.15], [0.3, 0.7], [0.55, 1.15], [0.8, 0.9], [1, 0]];
const BURST: Curve = [[0, 0.3], [0.1, 1.1], [0.4, 1.35], [0.72, 1.2], [1, 0]];
/** Nested puff bands `[part, size scale, extra rise, order, look]`: rim one band darker and bigger, the top lobe smaller
 * and rising a touch faster so it sits in the upper half of the body. The first ~15% of life is hot-tinted. */
const PARTS: [string, number, number, number, Look][] = [
  ['rim', 1.16, 0, 0, (c) => bandsAt([[0, c.hotRim, 1], [0.16, c.rim, 1], [0.7, c.rim, 0.85]])],
  ['body', 1, 0, 1, (c) => bandsAt([[0, c.hotBody, 1], [0.16, c.body, 1], [0.7, c.body, 0.9]])],
  ['top', 0.42, 0.3, 2, (c) => bandsAt([[0, c.hotTop, 1], [0.12, c.top, 1], [0.7, c.top, 0.9]])],
];
/** Nested puffs fired on a carrier's death; `drift` is the curl: up and back against the swing (-X). Each puff also
 * throws one offset lobe (its own rim + body, same fixed offset so the outline stays matched) that swells after the
 * main body and shrinks first: the puff breaks into lumps instead of staying one round blob. */
function puffs(kind: string, o: { life: number; size: number; drift: Vec3; rot: number; curve: Curve; max: number; lobe: Vec3; lobeK: number }): Emitter[] {
  const main = PARTS.map(([part, k, up, order, look]) => looked(em({
    id: `${kind}_${part}`, sub: true, space: 'world', maxParticles: o.max, lifetime: o.life, size: o.size * k,
    velocity: [o.drift[0], o.drift[1] * (1 + up), o.drift[2]], rotation: o.rot, sizeOverLifetime: o.curve,
    render: sprite('puff', order),
  }), look));
  const lv: Vec3 = [o.drift[0] + o.lobe[0], o.drift[1] + o.lobe[1], o.drift[2] + o.lobe[2]];
  const lobe = PARTS.slice(0, 2).map(([part, k, , order, look]) => looked(em({
    id: `${kind}_lobe_${part}`, sub: true, space: 'world', maxParticles: o.max, lifetime: o.life * 0.85, size: o.size * o.lobeK * k,
    velocity: lv, rotation: o.rot + 40, sizeOverLifetime: LOBE, render: sprite('puff', order),
  }), look));
  return [...main, ...lobe];
}
/** A hidden carrier shed at the tip: it moves a little (random spread) and fires its puffs where it dies. */
function carrier(id: string, o: Partial<Emitter>, subs: Emitter[]): Emitter {
  return looked(em({
    id, space: 'world', lifetime: 0.04, size: 0.01, shape: { type: 'sphere', radius: 0.06 }, speed: [0.6, 1.6],
    subEmitters: subs.map((s) => ({ trigger: 'death' as const, emitter: s.id })), render: sprite('disc'), ...o,
  }), () => hidden);
}

// Three puff streams fed by the swing, different sizes, lifetimes and lobe turns, so the trail is a loose lumpy rope.
const big = puffs('puff_a', { life: 0.66, size: 0.6, drift: [-0.25, 0.42, 0], rot: 0, curve: BILLOW, max: 24, lobe: [0.35, 0.45, 0], lobeK: 0.62 });
const mid = puffs('puff_b', { life: 0.5, size: 0.36, drift: [-0.4, 0.26, 0], rot: 55, curve: [[0, 0.5], [0.2, 1.1], [0.5, 1.2], [1, 0]], max: 24, lobe: [-0.3, -0.25, 0], lobeK: 0.75 });
const small = puffs('puff_c', { life: 0.4, size: 0.22, drift: [-0.1, 0.62, 0], rot: 110, curve: BILLOW, max: 20, lobe: [0.25, -0.35, 0], lobeK: 0.8 });
const burst = puffs('burst', { life: 0.62, size: 0.62, drift: [0.15, 0.55, 0], rot: 30, curve: BURST, max: 8, lobe: [0.4, 0.35, 0], lobeK: 0.6 });

/** The smouldering tip: a three-band star re-born every frame so it rides the anchor. */
const tip = (id: string, size: number, order: number, look: Look) =>
  looked(em({ id, phase: 'travel', loop: true, lifetime: 0.04, size, rate: 30, maxParticles: 2, rotation: 45, render: sprite('star', order) }), look);

/** The head flame: hot banded puffs re-born every frame at the anchor, so the flame always sits on the star. */
const head = (id: string, phase: 'anticipation' | 'travel', size: number, order: number, look: Look, pop?: Curve) =>
  looked(em({
    id, phase, loop: phase === 'travel', lifetime: phase === 'travel' ? 0.04 : 0.1, size, rate: phase === 'travel' ? 30 : 0,
    maxParticles: 2, rotation: 20, sizeOverLifetime: pop, render: sprite('puff', order),
    ...(phase === 'travel' ? { bursts: [] } : {}),
  }), look);
const POP: Curve = [[0, 0.35], [0.5, 1.2], [1, 1]];

const emitters: Emitter[] = [
  // Anticipation: a star catches on the tip with a scale pop; one cough puff.
  head('flare_rim', 'anticipation', 0.62, 1, (c) => bandsAt([[0, c.hotRim, 1]]), POP),
  head('flare', 'anticipation', 0.52, 2, (c) => bandsAt([[0, c.hotBody, 1]]), POP),
  looked(em({ id: 'catch_back', phase: 'anticipation', lifetime: 0.1, size: 0.72, sizeOverLifetime: [[0, 0.2], [0.5, 1.25], [1, 1]], render: sprite('star', 3) }), (c) => bandsAt([[0, c.dark, 1]])),
  looked(em({ id: 'catch', phase: 'anticipation', lifetime: 0.1, size: 0.56, sizeOverLifetime: [[0, 0.2], [0.5, 1.25], [1, 1]], render: sprite('star', 4) }), (c) => bandsAt([[0, c.core, 1], [0.4, c.hi, 1]])),
  carrier('cough', { phase: 'anticipation', bursts: [{ time: 0, count: 1 }, { time: 0.06, count: 1 }], maxParticles: 2 }, mid),
  // Travel: carriers shed puffs along the swing.
  carrier('shed_a', { phase: 'travel', loop: true, rate: 22, maxParticles: 3 }, big),
  carrier('shed_b', { phase: 'travel', loop: true, rate: 18, maxParticles: 3 }, mid),
  carrier('shed_c', { phase: 'travel', loop: true, rate: 16, maxParticles: 3, speed: [1.2, 2.2] }, small),
  // Impact: a fat cluster of puffs where the swing stops.
  carrier('burst_seed', { phase: 'impact', bursts: [{ time: 0, count: 5 }], maxParticles: 5, shape: { type: 'sphere', radius: 0.1 }, speed: [3, 6] }, burst),
  ...big, ...mid, ...small, ...burst,
  // Embers / flecks spat off the tip, falling a little and shrinking out.
  looked(em({
    id: 'embers', phase: 'travel', loop: true, lifetime: [0.3, 0.45], size: [0.08, 0.12], speed: [0.8, 1.6], rate: 22, maxParticles: 16, bursts: [],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [-0.6, 0.9, 0], gravity: 3, rotation: [0, 45],
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.5, 1], [1, 0]], render: sprite('star', 3),
  }), (c) => bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.7, c.mid, 1]])),
  // The flame wake: hot outlined puffs dropped in world space at the tip every 1/60 s (no spread, so rim and body
  // share a spot), shrinking as they cool: a continuous flame neck from the head star back into the smoke.
  ...(['rim', 'body'] as const).map((part, i) => looked(em({
    id: `wake_${part}`, phase: 'travel', loop: true, space: 'world', lifetime: 0.14, size: i ? 0.34 : 0.42, rate: 60, maxParticles: 12,
    bursts: [], rotation: 35, sizeOverLifetime: [[0, 1], [0.5, 0.8], [1, 0.15]], render: sprite('puff', 1 + i),
  }), (c) => bandsAt([[0, i ? c.hotBody : c.hotRim, 1], [0.6, i ? c.hotRim : c.rim, 1]]))),
  head('head_rim', 'travel', 0.5, 1, (c) => bandsAt([[0, c.hotRim, 1]])),
  head('head', 'travel', 0.42, 2, (c) => bandsAt([[0, c.hotBody, 1]])),
  tip('tip_back', 0.46, 3, (c) => bandsAt([[0, c.dark, 1]])),
  tip('tip', 0.36, 4, (c) => bandsAt([[0, c.hi, 1]])),
  tip('tip_hot', 0.18, 5, (c) => bandsAt([[0, c.core, 1]])),
  // Impact flash where the weapon stops, under the burst smoke's top lobes.
  looked(em({ id: 'stop_back', phase: 'impact', lifetime: 0.12, size: 0.7, rotation: 20, sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0]], render: sprite('star', 3) }), (c) => bandsAt([[0, c.dark, 1]])),
  looked(em({ id: 'stop', phase: 'impact', lifetime: 0.11, size: 0.54, rotation: 20, sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0]], render: sprite('star', 4) }), (c) => bandsAt([[0, c.core, 1], [0.45, c.hi, 1]])),
];

const ASH: Record<string, string> = { fire: '#8a827c', neutral: '#8c98aa' };
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const c = roles(p, ASH[k]!);
  return [k, Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(c)]))];
}));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'weapon_trail/smoke_trail',
  style: 'toon',
  taxonomy: { role: 'weapon_trail', attach: ['weapon'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: PHASES,
  motion: { kind: 'arc', height: SWING_HEIGHT },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
