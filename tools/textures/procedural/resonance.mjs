// The wave is sampled in a disc. The emitter supplies radial growth in
// metres while the inner foam and crests change shape across sixteen tiles.
// node tools/textures/procedural/resonance.mjs [--check]
import { generator, clamp, bell, smooth, noise } from './mask.mjs';
const { abs, cos: C, sin: S, PI, hypot, atan2, round, max } = Math;
const mask = generator(import.meta.url);
const fold = (a, n) => a - ((2 * PI) / n) * round((n * a) / (2 * PI));
const step = (x, v) => smooth(x - 0.113, x + 0.113, v);
function wave(name, note, draw) {
  mask(
    'nova_' + name,
    note,
    (x, y, k) => {
      const d = hypot(x, y);
      if (d > 0.967) return 0;
      const t = k / 15,
        theta = atan2(y, x);
      const r = d + 0.018 * S(11 * theta + 4 * t) * t;
      const a = theta + 0.096 * S(8 * r - 5 * t) * t;
      const ring = (v, w = 0.019) => bell((r - v) / w);
      const f = (v) => ring(v, 0.019) + 0.49 * ring(v - 0.046, 0.047);
      const orbit = (n, off, R, shift = 0) => {
        const b = fold(a - shift, n);
        return bell((hypot(r * C(b) - off, r * S(b)) - R) / 0.022);
      };
      const bone = (n, lo, hi, w, slant = 0) =>
        bell((fold(a + (slant * r) / n, n) * max(r, 0.148)) / w) *
        smooth(lo - 0.039, lo, r) *
        smooth(hi + 0.056, hi, r);
      const pow = (n, m) => Math.pow(0.5 + 0.5 * C(n * a), m);
      const shape = draw(r, a, t, ring, f, orbit, bone, pow);
      const rough = noise(21 * x + 3 * t, 17 * y - 4 * t) + 0.29 * noise(67 * x, 76 * y);
      const pulse = bell((r - 0.183 - 0.674 * t) / 0.118);
      const crest = bell((r - 0.129 - 0.762 * Math.sqrt(t)) / 0.032);
      const halo = 0.372 * bell((r - 0.598) / 0.326) * rough * (1 - t);
      const breakup = 1 - t * t * (0.93 - 0.79 * smooth(0.19, 0.77, rough));
      return [
        clamp(shape * breakup * (0.77 + 0.42 * rough) + halo + 0.608 * crest) * smooth(0.967, 0.902, d),
        clamp(0.298 + 0.489 * shape + 0.177 * rough + 0.376 * pulse + 0.436 * crest),
      ];
    },
    { cols: 4, rows: 4, side: 144, samples: 1, timing: 'lifetime' },
  );
}
wave(
  'feather_crown',
  'Nine feather tips stretch outward as a bright, scalloped crest.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.57 + 0.32 * pow(9, 0.46)) + 0.76 * bone(9, 0.27, 0.83, 0.07) + 0.34 * f(0.43 + 0.118 * C(18 * a)),
);
wave(
  'tidal_eye',
  'A pair of spinning wave crests close on a widening eye.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.657 + 0.161 * S(2 * a + 4 * r)) +
    f(0.535 + 0.184 * S(2 * a + 4 * r)) +
    0.67 * f(0.819 + 0.092 * C(7 * a - 4 * r)),
);
wave(
  'sunflower_field',
  'A tight honeycomb of seeds opens into sixteen light-tipped petals.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.74 + 0.171 * C(16 * a)) +
    0.577 * bone(16, 0.401, 0.79, 0.12) +
    0.753 * cir(0.419) * (0.8 + 0.45 * C(35 * a + 4 * r)) +
    0.63 * cir(0.29),
);
wave(
  'gravity_wells',
  'Four orbiting wells drag the outer membrane into intersecting arcs.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.656 + 0.148 * C(4 * a)) +
    f(0.41 - 0.139 * C(4 * a)) +
    0.94 * orbit(4, 0.647, 0.254) +
    0.67 * orbit(4, 0.647, 0.138),
);
wave(
  'kiln_splash',
  'Thick droplets jump from an irregular molten crust.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.593 + 0.133 * S(9 * a + 0.7 * S(18 * a)) + 0.075 * C(13 * a)) +
    0.866 * orbit(13, 0.81, 0.061) +
    0.83 * bone(9, 0.281, 0.525, 0.103),
);
wave(
  'frost_dial',
  'A cold faceted rim fires six barbed crystal arms and a secondary dial.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.619 / C(fold(a, 6))) +
    0.85 * bone(6, 0.162, 0.952, 0.064) +
    0.883 * f(0.469 + 0.183 * C(6 * a)) +
    0.7 * bone(18, 0.745, 0.855, 0.035),
);
wave(
  'clock_skip',
  'Quarter turns advance across a segmented ring as time stutters.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    (f(0.837) + f(0.695) + 0.7 * cir(0.471)) * step(0.4, C(4 * a + 2 * t)) +
    0.94 * bone(36, 0.632, 0.796, 0.026) +
    bone(4, 0.17, 0.824, 0.066),
);
wave(
  'broken_tiles',
  'Four overlapping broken squares kick brown dust out of the joints.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.63 / max(abs(C(a)), abs(S(a)))) +
    f(0.453 / max(abs(C(a + 0.7854)), abs(S(a + 0.7854)))) +
    0.66 * bone(8, 0.23, 0.804, 0.045),
);
wave(
  'iron_maw',
  'A circular saw throws eight metal teeth outward from an iron hoop.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.728 + fold(a, 8) * 0.454) + cir(0.529) + orbit(8, 0.631, 0.052) + 0.91 * bone(8, 0.378, 0.552, 0.039),
);
wave(
  'bell_echo',
  'Three rippled echoes overtake one another in a twelve-beat pulse.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.837 + 0.047 * C(12 * a + 9 * t)) +
    0.85 * f(0.639 + 0.089 * C(12 * a - 5 * t)) +
    0.732 * f(0.389 + 0.049 * C(12 * a + 3 * t)),
);
wave(
  'cinder_wheel',
  'Six spiralling blades throw embers from the spokes of a burning wheel.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.613 + 0.276 * S(6 * a + 4 * r)) + 0.72 * cir(0.798) + 0.81 * bone(6, 0.23, 0.826, 0.093, 4),
);
wave(
  'meteor_glass',
  'Paired triangles collide in a six-sided crown of violet glass.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.46 / C(fold(a, 3))) +
    0.85 * f(0.46 / C(fold(a + PI, 3))) +
    0.65 * orbit(6, 0.714, 0.138) +
    0.62 * cir(0.277),
);
wave(
  'moon_sickle',
  'Three closing crescents cast outward-facing violet hooks.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    orbit(3, 0.528, 0.388) +
    0.91 * orbit(3, 0.551, 0.303, 0.194) +
    0.72 * orbit(3, 0.49, 0.201) +
    0.63 * cir(0.316),
);
wave(
  'plague_cells',
  'Fat spore cells bud outward in a double row of vesicles.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    orbit(11, 0.65, 0.199) +
    0.73 * orbit(11, 0.65, 0.104) +
    0.85 * orbit(7, 0.333, 0.168, 0.3) +
    0.71 * cir(0.686),
);
wave(
  'blood_sun',
  'A jagged crimson disk sheds twenty drops along long radial cracks.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.64 + 0.1 * C(10 * a) + 0.042 * C(21 * a)) +
    0.858 * bone(10, 0.229, 0.883, 0.078) +
    orbit(20, 0.87, 0.04) +
    0.63 * f(0.392 + 0.042 * S(17 * a)),
);
wave(
  'lotus_eclipse',
  'An eight-petal solar flower opens around a narrow intact halo.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    orbit(8, 0.49, 0.387) + 0.728 * orbit(8, 0.324, 0.32, 0.391) + 0.788 * cir(0.197) + 0.83 * cir(0.891),
);
wave(
  'resin_fissure',
  'Broken plates of amber heave as six seams move across the ground.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.666 + 0.143 * C(6 * a + 2 * S(5 * a))) +
    bone(6, 0.18, 0.925, 0.074, 3) +
    0.621 * f(0.425 + 0.092 * C(6 * a)),
);
wave(
  'fan_blades',
  'Five curling sail tips shed two smaller waves each.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.713 + fold(a + 1.1 * r, 5) * 0.317) +
    f(0.531 + fold(a + 1.1 * r, 5) * 0.261) +
    0.73 * bone(5, 0.215, 0.854, 0.087, 5.5),
);
wave(
  'bolt_surge',
  'Forked blue shocks divide a cut electric ring.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.686 + 0.113 * S(14 * a) + 0.079 * S(28 * a)) +
    0.72 * bone(14, 0.234, 0.852, 0.039, 2.6) +
    0.77 * f(0.49 + 0.076 * C(28 * a - 0.7)),
);
wave(
  'turbine_lock',
  'Rotary gate vanes lock a square hub into an interrupted belt.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    (cir(0.878) + cir(0.781)) * step(0.174, C(8 * a)) +
    0.946 * bone(8, 0.435, 0.82, 0.13, 4) +
    f(0.427 / max(abs(S(a)), abs(C(a)))),
);
wave(
  'wild_rose',
  'Five rose petals open over an inner star of new leaves.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.657 + 0.223 * C(5 * a)) +
    0.94 * f(0.462 - 0.18 * C(5 * a + 1.7 * r)) +
    0.75 * orbit(5, 0.453, 0.17) +
    0.83 * orbit(10, 0.817, 0.05),
);
wave(
  'kaleidoscope',
  'An alternating lattice of magenta and violet arcs rolls into a bright outer seam.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.695 + 0.179 * C(12 * a)) +
    0.75 * f(0.557 - 0.118 * C(12 * a)) +
    0.83 * orbit(6, 0.396, 0.23) +
    0.72 * cir(0.89),
);
wave(
  'brine_foam',
  'A foam border breaks into chains of air pockets behind a retreating front.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    f(0.757 + 0.093 * S(9 * a)) +
    0.846 * orbit(15, 0.687, 0.122) +
    0.76 * orbit(12, 0.511, 0.128, 0.211) +
    0.61 * orbit(8, 0.319, 0.092),
);
wave(
  'toxic_spokes',
  'Seven pointed acid splashes leave a perforated waist behind a broken rim.',
  (r, a, t, cir, f, orbit, bone, pow) =>
    bone(7, 0.172, 0.891, 0.065, 1.2) +
    f(0.577 + 0.296 * pow(7, 2.9)) +
    orbit(7, 0.468, 0.137, 0.45) +
    0.68 * orbit(14, 0.831, 0.044),
);
