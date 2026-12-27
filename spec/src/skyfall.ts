// Metal and stone bodies in ordinary FXIR. The point of contact is the local
// origin for planted weapons and the bottom of the anvil. Stones are centred.
import type { Emitter, Gradient, Vec3 } from './fxir';
import { reachSteps } from './bands';
import { part, at, stable, sprite, gradient, flat, fade, streak, sphere } from './layers';

type Model =
  | 'smith_anvil'
  | 'watch_blade'
  | 'fletched_arrow'
  | 'basalt'
  | 'sleet'
  | 'shell'
  | 'spur'
  | 'codex'
  | 'folio'
  | 'crozier'
  | 'backpack'
  | 'grapnel'
  | 'canopy'
  | 'skimmer'
  | 'hub';

export function prop(model: Model, order = 1, intensity = 1.14): Emitter['render'] {
  const paper = model === 'codex' || model === 'folio';
  const stone = model === 'basalt' || model === 'sleet';
  return {
    mode: 'mesh',
    mesh: { file: 'meshes/' + model + '.mesh.json' },
    cull: 'back',
    order,
    blend: 'alpha',
    intensity,
    texture: sprite(paper ? 'scribe_folio' : stone ? 'forge_stone' : 'forge_grain'),
  };
}

/** Discrete integration first applies gravity, then velocity. Match the last live
 * step to the contact position, including for non-integral lifetimes. */
export function descent(start: Vec3, end: Vec3, flight: number, g: number): Vec3 {
  if (!Number.isFinite(flight + g) || flight <= 1 / 60) throw Error('Invalid falling time');
  const n = reachSteps(flight);
  const t = n / 60;
  return [
    stable((end[0] - start[0]) / t),
    stable((end[1] - start[1]) / t + (g * (n + 1)) / 120),
    stable((end[2] - start[2]) / t),
  ];
}
const steel = gradient([0, '#fbffff', 1], [0.78, '#dce5ef', 1], [0.96, '#c6ccdb', 0.48], [1, '#abb0bf', 0]);

type Falling = {
  id: string;
  model: Model;
  top: Vec3;
  foot: Vec3;
  size: number;
  turn: Vec3;
  lead: number;
  delay: number;
  flight: number;
  gravity?: number;
  hang?: number;
  glow?: Gradient;
  shade?: Gradient;
};
/** Both copies have the same 50 ms placement delay. The moving copy gives
 * way to a stationary copy at the impact. Small offsets stagger a volley. */
export function plunge(o: Falling): Emitter[] {
  const gravity = o.gravity ?? 8.7,
    velocity = descent(o.top, o.foot, o.flight, gravity);
  const launch = stable(o.lead + o.delay - o.flight);
  if (launch < 0 || o.delay < 0) throw Error('A falling body cannot start before the telegraph');
  const phase = launch < o.lead ? 'telegraph' : 'impact',
    time = stable(phase === 'telegraph' ? launch : launch - o.lead);
  const render = prop(o.model);
  const start = at(
    o.top,
    part({
      id: o.id,
      phase,
      lifetime: o.flight,
      velocity,
      gravity,
      size: o.size,
      rotation3d: o.turn,
      color: gradient([0, '#d5e3f3', 0], [0.12, '#f6faff', 1], [1, '#eff2fc', 1]),
      render,
    }),
    time,
  );
  const rest = o.hang
    ? at(
        o.foot,
        part({
          id: o.id + '_rest',
          phase: 'impact',
          size: o.size,
          lifetime: o.hang,
          rotation3d: o.turn,
          color: o.shade ?? steel,
          render,
        }),
        o.delay,
      )
    : [];
  const tail = o.glow
    ? at(
        o.top,
        part({
          id: o.id + '_trail',
          phase,
          lifetime: o.flight,
          size: o.size * 0.19,
          velocity,
          gravity,
          color: o.glow,
          render: streak(0.14, 0, 1.37, sprite('pressure_core')),
        }),
        time,
      )
    : [];
  return [...start, ...tail, ...rest];
}

export function shadeBelow(size: number, lead: number): Emitter {
  return part({
    id: 'shadow',
    phase: 'telegraph',
    size,
    lifetime: lead + 0.15,
    sizeOverLifetime: [
      [0, 0.25],
      [0.71, 0.83],
      [1, 1],
    ],
    color: gradient([0, '#282319', 0.32], [0.68, '#151515', 0.91], [1, '#101013', 0]),
    render: flat('soft_circle', -4),
  });
}
export function chaff(
  id: string,
  foot: Vec3,
  delay: number,
  tint: Gradient = fade('#fff5de', '#b17247'),
): Emitter[] {
  return at(
    foot,
    part({
      id,
      phase: 'impact',
      size: [0.018, 0.041],
      count: 8,
      shape: sphere(0.051),
      velocity: [0, 1.08, 0],
      speed: [0.35, 0.84],
      gravity: 4.72,
      lifetime: [0.31, 0.59],
      color: tint,
      render: streak(0.07, 2, 1.31),
    }),
    delay,
  );
}
