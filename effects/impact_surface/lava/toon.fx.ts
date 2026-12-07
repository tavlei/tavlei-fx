// impact_surface/lava, toon (fire): a shot hits a pool of lava. Impact: a small four-point star (dark red back, orange
// body, cream core) pops for two frames and a molten splat opens on the surface: a glowing orange disc on a dark crust
// disc. Heavy molten globs are flung up in arcs, fall back under strong gravity, land with a thud and sit as cooling
// drops (cream -> orange -> red -> dark crust) that shrink away; a short low crown of thick drops kicks up round the
// hole. Dark crust chips with a hot edge fly out and bounce. Linger: the crust closes in over the splat (the hot disc
// shrinks inside it, cooling to red), a few embers rise slowly and a hiss of dark slate smoke (darker outline shell
// under a lighter body) puffs up and shrinks away. Dissipation: the crust shrinks away last. Thick and slow-settling, not
// a water splash or a mud plop. Basic tier, elevated rig view. Numbers are art, tuned by eye on the factory renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of fire, dark to light. */
const FIRE: Palette = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'];
/** Element-free parts: cooled crust (dark, mid), slate smoke (outline, body). */
const REST = { crust: '#2c1612', crustMid: '#5a2c1c', smokeOut: '#262c38', smoke: '#5a6274' };

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#000000', 0]]);

type Tex = 'disc' | 'star' | 'puff';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const blob = (stretch: number, order?: number) => ({ mode: 'stretched' as const, stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}

function build(p: Palette): Emitter[] {
  const smokeSub = { sub: true, space: 'world' as const, maxParticles: 8, lifetime: [0.55, 0.7] as [number, number], velocity: [0, 0.8, 0] as [number, number, number], rotation: -20,
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.55, 1.1], [1, 0]] as [number, number][] };
  return [
    // Splat: a dark crust disc with a molten disc on it; the crust closes in (the molten disc shrinks and cools).
    em({ id: 'crust', phase: 'impact', lifetime: 1.1, size: 1.25,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.08, REST.crust, 1], [0.72, REST.crust, 0.8]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.12, 1], [0.65, 0.95], [1, 0]], render: flat('disc', -1) }),
    em({ id: 'molten', phase: 'impact', lifetime: 0.95, size: 1.0,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.35, p[2], 1], [0.65, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.12], [0.12, 1], [0.45, 0.75], [1, 0]], render: flat('disc', -1) }),
    // Smoke: unseen carriers rise off the splat and leave an outlined slate puff pair each (the hiss).
    em({ id: 'smoke_seed', phase: 'impact', lifetime: [0.1, 0.22], size: 0.02, speed: [0, 0.5], maxParticles: 6,
      bursts: [{ time: 0.06, count: 2 }, { time: 0.2, count: 2 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world',
      velocity: [0, 2.2, 0], colorOverLifetime: HIDDEN, render: sprite('disc'),
      subEmitters: [{ trigger: 'death', emitter: 'smoke_back' }, { trigger: 'death', emitter: 'smoke' }] }),
    em({ id: 'smoke_back', ...smokeSub, size: [0.5, 0.58], colorOverLifetime: bandsAt([[0, REST.smokeOut, 1], [0.6, REST.smokeOut, 0.85]]), render: sprite('puff') }),
    em({ id: 'smoke', ...smokeSub, size: [0.38, 0.44], colorOverLifetime: bandsAt([[0, REST.smoke, 1], [0.6, REST.smoke, 0.85]]), render: sprite('puff') }),
    // Crust chips: dark angular bits with a hot edge, thrown out low; they bounce.
    em({ id: 'chips', phase: 'impact', lifetime: [0.5, 0.7], size: [0.12, 0.17], speed: [1.8, 2.8], maxParticles: 8,
      bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 2.4, 0], gravity: 10, rotation: [0, 360],
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.15, p[1], 1], [0.4, REST.crustMid, 1]]), sizeOverLifetime: [[0, 1.2], [0.15, 1], [0.85, 1], [1, 0]], render: sprite('star') }),
    // Crown: a short low ring of thick drops kicked up round the hole; heavy, they fall back fast.
    em({ id: 'crown', phase: 'impact', lifetime: [0.28, 0.36], size: [0.13, 0.16], speed: [1.2, 1.6], maxParticles: 10,
      bursts: [{ time: 0.01, count: 9 }], shape: { type: 'circle', radius: 0.25 }, space: 'world', velocity: [0, 2.6, 0], gravity: 16,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]), sizeOverLifetime: [[0, 0.6], [0.2, 1.1], [0.7, 1], [1, 0]], render: blob(0.06) }),
    // Globs: heavy molten drops flung up in arcs; they land, sit and cool to crust, then shrink away.
    em({ id: 'globs', phase: 'impact', lifetime: [0.75, 0.9], size: [0.15, 0.2], speed: [1.6, 2.6], maxParticles: 10,
      bursts: [{ time: 0, count: 7 }, { time: 0.04, count: 2 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 5.4, 0], gravity: 24,
      collision: { plane: 'ground', bounce: 0.05, dampen: 0.95, lifetimeLoss: 0 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.15, p[3], 1], [0.4, p[2], 1], [0.65, p[1], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.1, 1.15], [0.2, 1], [0.75, 0.95], [1, 0]], render: blob(0.035, 1) }),
    // Embers: a few small sparks drift up off the splat and cool.
    em({ id: 'embers', phase: 'linger', lifetime: [0.45, 0.65], size: [0.06, 0.09], speed: [0.2, 0.5], maxParticles: 8,
      bursts: [{ time: 0, count: 3 }, { time: 0.14, count: 3 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 1.2, 0],
      noise: { strength: 0.6, frequency: 1.5, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]), sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0]], render: sprite('disc', 1) }),
    // Flash: a four-point star in three bands, two frames, over everything.
    em({ id: 'flash_back', phase: 'impact', lifetime: 0.12, size: 1.5, rotation: 30, colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.35]], render: sprite('star', 2) }),
    em({ id: 'flash', phase: 'impact', lifetime: 0.11, size: 1.2, rotation: 30, colorOverLifetime: bandsAt([[0, p[3], 1], [0.6, p[2], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.35]], render: sprite('star', 2) }),
    em({ id: 'flash_core', phase: 'impact', lifetime: 0.09, size: 0.7, rotation: 30, colorOverLifetime: bandsAt([[0, p[4], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 0.35]], render: sprite('star', 2) }),
  ];
}

const emitters = build(FIRE);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/lava',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.2,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.7 },
    { name: 'dissipation', start: 0.7, end: 1.2 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: grads(FIRE) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 26, seconds: 0.08 }] },
  rigView: 'elevated',
});
