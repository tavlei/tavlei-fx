// impact_surface/flesh, toon (physical): a shot hits something soft and wet. Impact: an irregular wet burst of overlapping
// blobs (dark-red rim, pink body, near-white heart) pops oversize for two frames and a thin red squash ring runs out over three
// frames. A crown of thick red drops is thrown straight up and a faster spray of smaller drops flies out low; the drops
// stretch into teardrops along their flight, fall, and each leaves a small dark-red dot where it lands. A wet splat stays
// on the surface: a round blob with a dark outline band, a pink wet shine, and seven tapered spatter streaks running out
// from it at uneven lengths. No puffs, no mist, no sparks. Dissipation: splat, streaks and dots darken a step and
// shrink away (full alpha, so they stay red on light) and are gone by the last frame. Organic, toon-banded, not gore. Own red ramp (physical has no red)
// and an explicit neutral element (cool slate ramp, mapped stop by stop); every band has its own luminance.
// Basic tier, elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry, type Vec3 } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Flesh ramp, dark to light: dried red, deep red, wet red, pink, near-white blush. */
const RED: Palette = ['#3e1014', '#7c1c24', '#b84048', '#e8a092', '#fbe8de'];
const p = RED;
/** Cool slate ramp for the explicit neutral element, dark to light (as death/electrocute): outline, body, rim, core. */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Neutral gradients: every colour of the authored ones swapped through `map` (band times and alphas kept). */
const recolour = (g: Gradient, map: Record<string, string>): Gradient => g.map((k) => ({ ...k, color: map[k.color] ?? k.color }));
/** Own ramp -> neutral, stop by stop. */
const toNeutral = (): Record<string, string> => Object.fromEntries(RED.map((c, i) => [c, NEUTRAL[i]!]));

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'ring_hard' | 'crescent' | 'streak';
const flat = (texture: Tex, order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const stretched = (texture: Tex, stretch: number, order = 0) => ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1, order });

/** End of the splat: it has stepped out by then. */
const SPLAT_END = 1.05;
/** What stays on the surface keeps full alpha (no grey-pink smudge on light): it darkens a step, then shrinks away. */
const stepOut = (c: string, dark: string = c) => bandsAt([[0, c, 1], [0.55, dark, 1]]);
/** The splat lands with a small overshoot, settles, and shrinks away at the end. */
const SPLAT_POP: [number, number][] = [[0, 0.4], [0.05, 1.12], [0.1, 1], [0.7, 1], [0.88, 0.6], [1, 0]];
/** Spatter streaks: [angle (degrees), length (m)], uneven on purpose. */
const STREAKS: [number, number][] = [[12, 1.25], [62, 0.8], [118, 1.1], [170, 0.75], [215, 1.3], [265, 0.85], [318, 1.05]];
const DRIFT = 0.05;
const W_OUT = 0.3;
const W_BODY = 0.2;
function spatter(i: number): Emitter[] {
  const [deg, len] = STREAKS[i]!;
  const d: Vec3 = [Math.cos((deg * Math.PI) / 180), 0, Math.sin((deg * Math.PI) / 180)];
  const v: Vec3 = [-d[0] * DRIFT, 0, -d[2] * DRIFT];
  // Head (round end) on the blob, tail tapering out along the streak; the drift only sets its axis.
  const band = (id: string, w: number, extra: number, grad: Gradient): Emitter => em({
    id, phase: 'impact', lifetime: SPLAT_END - 0.03, size: w, velocity: v, bursts: [{ time: 0.03, count: 1 }],
    colorOverLifetime: grad, sizeOverLifetime: SPLAT_POP, render: stretched('streak', (len + extra - w) / DRIFT, -1),
  });
  return [band(`spatter_out_${i}`, W_OUT, 0.08, stepOut(p[0])), band(`spatter_${i}`, W_BODY, 0, stepOut(p[2], p[1]))];
}
/** Drops die where they land (lifetimeLoss 1) and leave a dot there. */
const land = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 1 };
const dropColour = bandsAt([[0, p[3], 1], [0.1, p[2], 1], [0.55, p[1], 1]]);

/** Wet burst blobs: offsets (x, z in m) round the hit; uneven so the outline is lumpy, not an ellipse. */
const BURST: [number, number][] = [[0, 0], [0.42, 0.12], [-0.36, 0.22], [0.12, -0.4], [-0.22, -0.3], [0.5, -0.28]];
const SEED_LIFE = 0.04;
const BURST_POP: [number, number][] = [[0, 0.5], [0.3, 1.15], [1, 0.75]];
/** The heart is already big on the first frame. */
const HEART_POP: [number, number][] = [[0, 1], [0.35, 1.3], [1, 0.8]];

const emitters: Emitter[] = [
  // Splat: outline band, wet red blob, and a pink shine on it; under the flying drops, it holds to the end.
  em({ id: 'splat_out', phase: 'impact', lifetime: SPLAT_END - 0.02, size: 1.25, bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: stepOut(p[0]), sizeOverLifetime: SPLAT_POP, render: flat('disc', -1) }),
  ...STREAKS.flatMap((_, i) => spatter(i)),
  em({ id: 'splat', phase: 'impact', lifetime: SPLAT_END - 0.02, size: 1.05, bursts: [{ time: 0.02, count: 1 }], colorOverLifetime: stepOut(p[2], p[1]), sizeOverLifetime: SPLAT_POP, render: flat('disc', -1) }),
  em({
    id: 'shine', phase: 'impact', lifetime: SPLAT_END - 0.02, size: 0.55, rotation: 200, bursts: [{ time: 0.02, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.55, p[2], 1]]), sizeOverLifetime: SPLAT_POP, render: flat('crescent', -1),
  }),
  // Dots where the drops land: small dark-red marks that step out with the splat.
  em({
    id: 'dots', sub: true, phase: undefined, space: 'world', maxParticles: 30, lifetime: [0.45, 0.6], size: [0.16, 0.24],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.15, p[1], 1], [0.6, p[0], 1]]),
    sizeOverLifetime: [[0, 0.4], [0.1, 1.1], [0.2, 1], [0.7, 1], [1, 0]], render: flat('disc', -1),
  }),
  // Squash ring: a thin red ring that runs out over three frames, fading in steps.
  em({
    id: 'squash_ring', phase: 'impact', lifetime: 0.27, size: 2.2,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.75, p[0], 1]]), sizeOverLifetime: [[0, 0.25], [0.4, 0.75], [1, 1]],
    render: flat('ring_hard', -1),
  }),
  // Crown: thick drops thrown up in a tight column; teardrops along their flight, landing round the splat.
  em({
    id: 'crown', phase: 'impact', lifetime: 1.0, size: [0.2, 0.27], speed: [0.8, 1.4], maxParticles: 12,
    bursts: [{ time: 0.01, count: 10 }], shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 4.6, 0], gravity: 12,
    collision: land, colorOverLifetime: dropColour, sizeOverLifetime: [[0, 1.25], [0.15, 1], [1, 0.85]],
    render: stretched('disc', 0.09), subEmitters: [{ trigger: 'death', emitter: 'dots' }],
  }),
  // Spray: smaller drops flung out low and wide, landing first.
  em({
    id: 'spray', phase: 'impact', lifetime: 1.0, size: [0.13, 0.17], speed: [2.1, 2.9], maxParticles: 16,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.4, 0], gravity: 12,
    collision: land, colorOverLifetime: dropColour, sizeOverLifetime: [[0, 1.2], [0.15, 1], [1, 0.85]],
    render: stretched('disc', 0.08), subEmitters: [{ trigger: 'death', emitter: 'dots' }],
  }),
  // Wet burst: unseen carriers drop overlapping blobs at uneven offsets, so the burst has a lumpy, irregular edge;
  // each blob has a dark-red rim, a pink body and a near-white wet heart, and pops oversize for two frames.
  ...BURST.map(([x, z], i) => em({
    id: `burst_seed_${i}`, phase: 'impact', lifetime: SEED_LIFE, size: 0.05, space: 'world', velocity: carry([x, 0.02, z], SEED_LIFE),
    colorOverLifetime: bandsAt([[0, p[0], 0]]), render: flat('disc', 1),
    subEmitters: [{ trigger: 'death', emitter: 'burst_rim' }, { trigger: 'death', emitter: 'burst' }],
  })),
  em({ id: 'burst_rim', sub: true, phase: undefined, space: 'world', maxParticles: 6, lifetime: 0.14, size: 1.0, colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]), sizeOverLifetime: BURST_POP, render: flat('disc', 1) }),
  em({ id: 'burst', sub: true, phase: undefined, space: 'world', maxParticles: 6, lifetime: 0.13, size: 0.8, colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]), sizeOverLifetime: BURST_POP, render: flat('disc', 1) }),
  // Heart of the burst at the hit itself from the first frame: rim, body and a near-white wet core.
  em({ id: 'heart_rim', phase: 'impact', lifetime: 0.13, size: 1.4, colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[0], 1]]), sizeOverLifetime: HEART_POP, render: flat('disc', 1) }),
  em({ id: 'heart', phase: 'impact', lifetime: 0.12, size: 1.15, colorOverLifetime: bandsAt([[0, p[3], 1], [0.55, p[2], 1]]), sizeOverLifetime: HEART_POP, render: flat('disc', 1) }),
  em({ id: 'heart_core', phase: 'impact', lifetime: 0.1, size: 0.7, rotation: 30, colorOverLifetime: bandsAt([[0, p[4], 1]]), sizeOverLifetime: HEART_POP, render: flat('crescent', 1) }),
];

export default defineEffect({
  id: 'impact_surface/flesh',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.1,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: {
    physical: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) },
    neutral: { gradients: Object.fromEntries(emitters.map((e) => [e.id, recolour(e.colorOverLifetime, toNeutral())])) },
  },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.012, frequency: 22, seconds: 0.07 }] },
  rigView: 'elevated',
});
