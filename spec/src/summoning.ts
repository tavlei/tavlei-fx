// Summoning, transformation and portal studies. Original miniature meshes
// share one material strip each. Units are metres, model fronts face +Z.
import type { Emitter, PhaseName, Gradient, Vec3 } from './fxir';
import { part, at, sprite, paint, flat, radial, gradient, tau } from './layers';
import { inscription } from './channel';
export const apothecary = {
  elixir: 'mint_glass',
  cork: 'mint_glass',
  heartstone: 'ruby_glass',
  water_lily: 'petal_coat',
  wind_chime: 'mint_glass',
  ward_stone: 'rain_glass',
} as const;
export const battlewear = {
  briar: 'thorn_bark',
  slag: 'cliff_coat',
  riven_plate: 'cliff_coat',
  pressure_vent: 'kiln_coat',
  war_horns: 'kiln_coat',
  greenbottle: 'thorn_bark',
} as const;
export const beacons = {
  standard: 'cliff_coat',
  gate_key: 'mint_glass',
  astrolith: 'rain_glass',
  signal: 'kiln_coat',
  waystone: 'violet_coat',
  sextant: 'cliff_coat',
} as const;
export const currents = {
  paper_skiff: 'mint_glass',
  surf: 'rain_glass',
  frost_clump: 'rain_glass',
  thorn_tip: 'thorn_bark',
  sonic_hoop: 'rain_glass',
  sludge_drop: 'mint_glass',
} as const;
export const springs = {
  copper_pot: 'kettle_coat',
  marble_spring: 'rain_glass',
  tufa: 'cliff_coat',
  chimney: 'kiln_coat',
  bladderweed: 'moss_coat',
  dripstone: 'rain_glass',
  fuzz_head: 'moss_coat',
  hour_vessel: 'rain_glass',
  toadstool: 'bracket_coat',
  sanctum: 'petal_coat',
} as const;
export const hamlets = {
  windmill: 'harbor_brick',
  linen_sails: 'harbor_brick',
  river_house: 'harbor_brick',
  beacon_spire: 'harbor_brick',
  belfry: 'harbor_brick',
  forge_shop: 'harbor_brick',
  paddle_drum: 'harbor_copper',
  copper_dome: 'harbor_copper',
  star_tube: 'harbor_copper',
  peal: 'harbor_copper',
  tilt_hammer: 'harbor_copper',
  old_well: 'harbor_copper',
  well_pail: 'harbor_copper',
  gatehouse: 'harbor_slate',
  portcullis: 'harbor_slate',
  hour_tower: 'harbor_slate',
  clock_hand: 'harbor_slate',
} as const;
export const midway = {
  cloud_basket: 'harbor_brick',
  paper_light: 'harbor_brick',
  night_train: 'harbor_brick',
  connecting_rod: 'harbor_brick',
  merry_band: 'harbor_brick',
  wooden_ponies: 'harbor_brick',
  swing_arch: 'harbor_brick',
  swing_hull: 'harbor_brick',
  striped_tent: 'harbor_brick',
  cloud_cutter: 'harbor_copper',
  great_wheel: 'harbor_copper',
  cliff_isle: 'harbor_copper',
  planet_machine: 'harbor_copper',
  brass_orbits: 'harbor_copper',
  pipe_keys: 'harbor_copper',
  fair_frame: 'harbor_slate',
  gondola_cradle: 'harbor_slate',
  cable_posts: 'harbor_slate',
} as const;
export const bestiary = {
  snowy_owl: 'snow_fur',
  plume_right: 'snow_fur',
  plume_left: 'snow_fur',
  hare: 'snow_fur',
  frost_hound: 'snow_fur',
  dusk_bat: 'royal_felt',
  bat_right: 'royal_felt',
  bat_left: 'royal_felt',
  hart: 'seal_fur',
  comet_ram: 'seal_fur',
  sun_lion: 'seal_fur',
  hedge_scout: 'seal_fur',
  sea_turtle: 'dawn_scale',
  sea_horse: 'dawn_scale',
  koi_spirit: 'harbor_brick',
  bandit_kit: 'cliff_coat',
  honey_keeper: 'moss_coat',
} as const;
export const dungeon = {
  iron_teeth: 'cliff_coat',
  grinder: 'cliff_coat',
  shredder: 'cliff_coat',
  flail: 'cliff_coat',
  coil_pair: 'cliff_coat',
  stinger_dart: 'cliff_coat',
  trap_slab: 'kiln_coat',
  mill_track: 'kiln_coat',
  ratchet: 'kiln_coat',
  sliding_press: 'kiln_coat',
  stone_arch: 'kiln_coat',
  spiked_drum: 'kiln_coat',
  dart_head: 'kiln_coat',
  open_valve: 'kiln_coat',
  fire_nozzle: 'kiln_coat',
  horseshoe: 'kiln_coat',
  lodestone: 'kiln_coat',
  frost_pillar: 'harbor_slate',
  laser_cross: 'harbor_brick',
  chomper: 'harbor_brick',
} as const;
export const gateways = {
  frame_torii: 'harbor_brick',
  frame_fir: 'harbor_slate',
  frame_forge: 'kiln_coat',
  frame_dune: 'harbor_copper',
  frame_lighthouse: 'harbor_copper',
  frame_abyss: 'dawn_scale',
  frame_orchard: 'dawn_scale',
  frame_citadel: 'harbor_slate',
  frame_swarm: 'kiln_coat',
  frame_orbits: 'royal_felt',
  frame_storm: 'harbor_slate',
  frame_fold: 'royal_felt',
} as const;
export const artillery = {
  shot_seraph: 'cliff_coat',
  shot_harpoon: 'rain_glass',
  shot_hive: 'seal_fur',
  shot_needle: 'rain_glass',
  shot_hatchet: 'cliff_coat',
  shot_gavel: 'harbor_copper',
  shot_wheel: 'ruby_glass',
  shot_bolas: 'rain_glass',
  shot_drill: 'harbor_copper',
  shot_pigeon: 'snow_fur',
  shot_conch: 'dawn_scale',
  shot_seed: 'moss_coat',
  shot_coin: 'harbor_copper',
  shot_baton: 'violet_coat',
  shot_bottle: 'ruby_glass',
  shot_bell: 'rain_glass',
} as const;
export const docklands = {
  reeving: 'harbor_brick',
  dock_jib: 'harbor_copper',
  quay_load: 'harbor_brick',
  lock_piers: 'harbor_slate',
  bridge_leaf: 'harbor_brick',
  signal_shed: 'harbor_brick',
  rail_arm: 'harbor_brick',
  saw_hut: 'harbor_brick',
  cutting_disc: 'cliff_coat',
  lift_frame: 'kiln_coat',
  pit_cage: 'harbor_slate',
  tide_pump: 'harbor_copper',
  pump_beam: 'harbor_copper',
  dye_work: 'harbor_brick',
  dipping_rack: 'dawn_scale',
  bakery_corner: 'harbor_brick',
  pretzel_sign: 'harbor_brick',
  cliff_post: 'harbor_slate',
  radio_dish: 'harbor_slate',
  greenhouse: 'harbor_copper',
  sprout_vane: 'harbor_copper',
  foundry_tank: 'kiln_coat',
  kiln_ladle: 'kiln_coat',
  spring_tower: 'harbor_slate',
  ferry_dock: 'harbor_copper',
  river_ferry: 'harbor_brick',
  dock_arch: 'harbor_brick',
  flyer: 'harbor_brick',
  nose_rotor: 'harbor_brick',
} as const;
export const keepsakes = {
  loot_watch: 'cliff_coat',
  loot_crown: 'ruby_glass',
  loot_lantern: 'harbor_copper',
  loot_compass: 'ruby_glass',
  loot_die: 'ruby_glass',
  loot_satchel: 'seal_fur',
  loot_purse: 'violet_coat',
  loot_sail: 'rain_glass',
  loot_honey: 'moss_coat',
  loot_lens: 'cliff_coat',
  loot_books: 'harbor_brick',
  loot_tome: 'royal_felt',
  loot_fiddle: 'seal_fur',
  loot_mandolin: 'harbor_brick',
  loot_seaplate: 'dawn_scale',
  loot_acorn: 'moss_coat',
  loot_leaf_cup: 'rain_glass',
  loot_dice_box: 'ruby_glass',
  loot_ticket: 'royal_felt',
  loot_feather: 'dawn_scale',
  loot_horseshoe: 'cliff_coat',
  loot_boot: 'seal_fur',
  loot_helmet: 'cliff_coat',
  loot_hour: 'rain_glass',
} as const;
export const upheaval = {
  rise_iceberg: 'rain_glass',
  rise_gauntlet: 'cliff_coat',
  rise_toad_lips: 'moss_coat',
  rise_fault: 'kiln_coat',
  rise_spire: 'harbor_copper',
  rise_lotus_seed: 'dawn_scale',
  rise_bell_mouth: 'harbor_copper',
  rise_honey: 'seal_fur',
  rise_shell: 'rain_glass',
  rise_cenotaph: 'violet_coat',
  rise_relic_blades: 'harbor_brick',
  rise_standing: 'cliff_coat',
  rise_squid: 'violet_coat',
  rise_hood: 'moss_coat',
  rise_pincers: 'ruby_glass',
  rise_reef: 'petal_coat',
  rise_gnomon: 'harbor_slate',
  rise_antlers: 'mint_glass',
  rise_cauldron: 'moss_coat',
  rise_mushroom: 'ruby_glass',
  rise_ribs: 'seal_fur',
  rise_fort: 'harbor_brick',
  rise_fountainhead: 'harbor_copper',
  rise_bore: 'cliff_coat',
} as const;
export const eddies = {
  eddy_corkscrew: 'harbor_copper',
  eddy_starfish: 'rain_glass',
  eddy_torus_knot: 'royal_felt',
  eddy_razor: 'cliff_coat',
  eddy_ribbon_cage: 'harbor_copper',
  eddy_anemone: 'violet_coat',
  eddy_dune: 'kiln_coat',
  eddy_event_horizon: 'violet_coat',
  eddy_wingbeats: 'harbor_slate',
  eddy_blossom: 'petal_coat',
  eddy_twin_coil: 'mint_glass',
  eddy_clockface: 'harbor_brick',
  eddy_cinders: 'kiln_coat',
  eddy_ion_shell: 'dawn_scale',
  eddy_fish_school: 'rain_glass',
  eddy_hail: 'rain_glass',
  eddy_spool: 'royal_felt',
  eddy_maypole: 'dawn_scale',
  eddy_thornwheel: 'moss_coat',
  eddy_singularity: 'violet_coat',
  eddy_chains: 'harbor_slate',
  eddy_hourglass: 'seal_fur',
  eddy_jellyfish: 'dawn_scale',
  eddy_spokes: 'harbor_copper',
} as const;
export const coats = {
  ...eddies,
  ...upheaval,
  ...keepsakes,
  ...docklands,
  ...artillery,
  ...gateways,
  ...dungeon,
  ...bestiary,
  ...midway,
  ...hamlets,
  ...springs,
  ...currents,
  ...beacons,
  ...battlewear,
  ...apothecary,
  emberkit: 'amber_coat',
  mole: 'burrow_coat',
  chick: 'moss_coat',
  puddle_sprite: 'moss_coat',
  lantern_bug: 'moss_coat',
  eggshell: 'moss_coat',
  eggtop: 'moss_coat',
  wanderer: 'violet_coat',
  sentinel: 'cliff_coat',
  gauntlet: 'cliff_coat',
  sentry_base: 'cliff_coat',
  sentry_eye: 'cliff_coat',
  looking_glass: 'cliff_coat',
} as const;
type Form = keyof typeof coats;

export function figure(name: Form, order = 1, intensity = 1.115, coat?: (typeof coats)[Form]): Emitter['render'] {
  return {
    ...paint(sprite(coat ?? coats[name]), order, intensity),
    mode: 'mesh',
    mesh: { file: 'meshes/' + name + '.mesh.json' },
    cull: 'back',
  };
}
export function solidify(pigment = '#fff6e9', fadeIn = 0.112, fadeOut = 0.863): Gradient {
  if (!(fadeIn > 0 && fadeIn < fadeOut && fadeOut < 1)) throw Error('Invalid hold interval');
  return gradient([0, pigment, 0], [fadeIn, pigment, 1], [fadeOut, pigment, 1], [1, pigment, 0]);
}
export const vanishCoat = (pigment = '#fff6e9', start = 0.724): Gradient =>
  gradient([0, pigment, 1], [start, pigment, 1], [1, pigment, 0]);

type FigureOptions = {
  phase?: PhaseName;
  anchor?: Emitter['anchor'];
  gravity?: number;
  velocity?: Vec3;
  spin?: Vec3;
  gain?: number;
  hue?: Gradient;
  order?: number;
  coat?: (typeof coats)[Form];
  curve?: Emitter['sizeOverLifetime'];
  aim?: boolean;
};
export function stage(
  id: string,
  model: Form,
  position: Vec3,
  time: number,
  life: number,
  scale: number,
  options: FigureOptions = {},
): Emitter[] {
  return at(
    position,
    part({
      id,
      phase: options.phase ?? 'anticipation',
      anchor: options.anchor ?? 'source',
      aim: options.aim ?? false,
      lifetime: life,
      size: scale,
      rotation3d: options.spin ?? [0, -11, 0],
      color: options.hue ?? solidify(),
      ...(options.curve ? { sizeOverLifetime: options.curve } : {}),
      ...(options.velocity ? { velocity: options.velocity } : {}),
      ...(options.gravity === undefined ? {} : { gravity: options.gravity }),
      render: figure(model, options.order, options.gain, options.coat),
    }),
    time,
  );
}
export function dais(diameter: number, life: number, tint: Gradient, kind = 'scribe_circle', time = 0): Emitter[] {
  return [
    part({
      id: 'shade',
      phase: 'anticipation',
      lifetime: life,
      size: diameter * 0.839,
      time,
      color: vanishCoat('#332635', 0.8),
      render: flat('soft_circle', -4),
    }),
    part({
      id: 'support',
      phase: 'anticipation',
      lifetime: life,
      size: diameter,
      time,
      color: tint,
      sizeOverLifetime: [
        [0, 0.167],
        [0.164, 1],
        [0.795, 0.937],
        [1, 0.841],
      ],
      render: flat(sprite(kind), -2, 1.368),
    }),
  ];
}

/** Follow a tapered helical path from the outer edge toward the centre. */
export function vortexTrail(
  id: string,
  phase: PhaseName,
  turn: number,
  wide: number,
  finish: number,
  twist: number,
  height: number,
  draw: number,
  life: number,
  color: Gradient,
  opts: { y?: number; width?: number; steps?: number; time?: number; order?: number } = {},
): Emitter[] {
  const steps = opts.steps ?? 15;
  const points = Array.from({ length: steps + 1 }, (_, j) => {
    const u = j / steps;
    return radial((turn + twist * u) * tau, wide + (finish - wide) * u, (opts.y ?? 0) + height * u);
  });
  return inscription(id, points, opts.width ?? 0.072, draw, life, color, {
    phase,
    time: opts.time,
    order: opts.order,
    taper: 0.478,
    texture: sprite('pace_slip'),
  });
}
