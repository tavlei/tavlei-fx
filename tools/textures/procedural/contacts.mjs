// Expanding contact masks with angular chips, ridges and a short initial disc.
// node tools/textures/procedural/contacts.mjs [--check]
import { generator, smooth, clamp } from './mask.mjs';
const mask = generator(import.meta.url);
const { sin: S, cos: C, abs: A, max: M, min } = Math;
function print(name, note, shape) {
  mask(
    'knock_' + name,
    note,
    (x, y, frame) => {
      const t = (frame + 0.72) / 16,
        p = 1 - (1 - t) ** 3;
      const [w, h, turn] = shape(
        0,
        t,
        p,
        () => 0,
        () => 0,
      );
      const X = (x * C(turn) - y * S(turn)) / w,
        Y = (-x * S(turn) - y * C(turn)) / h;
      const a = Math.atan2(Y, X),
        r = Math.hypot(X, Y);
      const W = (k) => ((C(k * a) + 1) * 0.5) ** 3,
        F = (k) => smooth(-0.16, 0.2, C(k * a));
      const [, , , lift, b, m] = shape(a, t, p, W, F);
      const q = m === 8 ? 0.85 - 0.732 * t ** 0.87 : 0.109 + p * 0.71;
      const path = (0.708 + lift) * q;
      const band = (d, thick) => smooth(thick + 0.018, thick - 0.009, A(d));
      const main = b * (1.23 - 0.934 * t);
      const split = smooth(0.493, 0.87, t),
        miss = S(13 * a + t * 6) + 0.66 * S(9 * a - 7 * t);
      let ink = band(r - path, main);
      if (m === 0) ink = M(ink, band(r - path * 0.68, main * 0.29) * smooth(0.24, 0.64, C(6 * a)));
      if (m === 1) ink = M(ink, band(r - (path - 0.163 * p), main * 0.312));
      if (m === 2) ink = M(ink, band(r - 0.463 * q, main * 0.534), band(r - 0.276 * q, main * 0.403));
      if (m === 3)
        ink = M(ink * smooth(-0.11, 0.34, C(3 * a - 2 * t)), band(r - path - 0.14 * S(a * 8), main * 0.31));
      if (m === 4) ink *= smooth(-0.21, 0.19, C(2 * a + 5 * t));
      if (m === 5)
        ink = M(ink, band(r - q * 0.373, main * 0.44), band(r - path - 0.133 * p, main * 0.669) * F(12));
      if (m === 6)
        ink = M(
          ink * smooth(-0.4, 0.06, X),
          band(Y - X * 0.138, 0.032 * (1 - t) + 0.014) * smooth(0.93, 0.35, A(X)) * smooth(t - 0.77, t - 0.35, X),
        );
      if (m === 7) ink = M(ink, band(r - 0.659 * path, 0.043) * smooth(-0.3, 0.1, C(a * 5 + t * 14)));
      if (m === 8) ink = M(ink, band(r - path * 1.371, main * 0.291) * smooth(-0.31, 0.26, S(a * 4)));
      const stamp = smooth(0.443, 0.103, t) * smooth(0.229 + p * 0.281, 0.174 + p * 0.267, r);
      const chips = band(r - path - 0.107, 0.029 * (1.163 - t)) * smooth(1.074, 1.397, miss) * smooth(0, 0.27, t);
      const alpha =
        M(stamp, chips, ink * clamp(1.3 - split * (1.442 + miss))) *
        smooth(0.975, 0.932, M(A(x), A(y))) *
        smooth(1, 0.748, t);
      return [alpha, 0.68 + 0.32 * smooth(-main, main, r - path)];
    },
    { side: 128, cols: 4, rows: 4, samples: 1, timing: 'lifetime' },
  );
}
print(
  'hammer_echo',
  'A heavy horizontal blow squeezes the shock front flat and sends four chips skidding outward.',
  (a, t, p, W, F) => [0.84, 0.48, 0.05, 0.22 * W(4), 0.074, 1],
);
print(
  'glass_needle',
  'A six-sided fracture sheds a pair of long glass needles along the strike.',
  (a, t, p, W, F) => [0.92, 0.69, 0.326, 0.17 * W(6) + 0.07 * W(12), 0.036, 0],
);
print('ice_crush', 'Two snowflake fractures interlock and throw six splinters off the rim.', (a, t, p, W, F) => [
  0.75,
  0.75,
  0.49 * t,
  0.29 * W(6) + 0.114 * W(18),
  0.051,
  2,
]);
print('spark_jack', 'A crooked electric fork burns away in three short branching bolts.', (a, t, p, W, F) => [
  0.914,
  0.878,
  1.52,
  0.286 * W(3) + 0.089 * S(21 * a + 27 * t) + 0.047 * W(9),
  0.064,
  3,
]);
print('tusk_snap', 'Opposed tooth marks pinch shut around a short, gritty spray.', (a, t, p, W, F) => [
  0.814,
  0.586 + 0.24 * t,
  0.11,
  0.224 * W(2) + 0.115 * W(14),
  0.096,
  4,
]);
print(
  'amber_sting',
  'A small stinger punches through a glowing cell and leaves a fine strand of venom.',
  (a, t, p, W, F) => [0.879, 0.743, -0.29, 0.073 * W(6) + 0.279 * W(1), 0.081, 5],
);
print('cinder_claw', 'A rake of three marks pulls a spray of hot coals up and to the right.', (a, t, p, W, F) => [
  0.779,
  0.78,
  0.906,
  0.247 * W(1) + 0.237 * W(3),
  0.069,
  6,
]);
print(
  'lily_burst',
  'A small rosette blooms at contact, then casts five pollen trails upward.',
  (a, t, p, W, F) => [0.736, 0.767, 1.37 - 0.28 * t, 0.353 * W(5), 0.131, 7],
);
print('meteor_dent', 'A tilted molten dent bleeds grains of slag in a wide arc.', (a, t, p, W, F) => [
  0.927,
  0.426,
  -0.446,
  0.091 * W(9) + 0.091 * S(8 * a + 4 * t),
  0.111,
  0,
]);
print(
  'well_invert',
  'A dark whirl folds into itself, separated from the bright rim by a narrow gap.',
  (a, t, p, W, F) => [0.801, 0.773, 4.7 * t, 0.23 * W(3) + 0.045 * W(6), 0.091, 8],
);
print('solar_scar', 'A long four-point glint eclipses a halo and showers the hit with gold.', (a, t, p, W, F) => [
  0.79,
  0.913,
  0.012,
  0.385 * W(4) + 0.103 * W(8),
  0.077,
  2,
]);
print(
  'steam_pop',
  'A compressed bubble bursts into a broad scalloped wake with a second crest.',
  (a, t, p, W, F) => [0.771, 0.747, -0.67 * t, 0.094 * W(7) + 0.045 * W(14), 0.153, 1],
);
print('gyro_bash', 'A rotating notched wheel stops abruptly and sheds four bright pins.', (a, t, p, W, F) => [
  0.805,
  0.818,
  1.177 * p,
  0.171 * F(8),
  0.094,
  5,
]);
print(
  'brass_gong',
  'A struck gong sends three vibrating circular fronts through the same point.',
  (a, t, p, W, F) => [0.857, 0.735, 0, 0.062 * S(a * 19 + 32 * t) + 0.046 * W(2), 0.044, 2],
);
print(
  'vine_lash',
  'A coiled thorn snaps back along a diagonal, tearing free sharp green splinters.',
  (a, t, p, W, F) => [0.893, 0.549, 0.583, 0.211 * W(2) + 0.149 * W(11), 0.076, 3],
);
print('ink_spill', 'A loose smudge splits into sharp black tails and suspended purple beads.', (a, t, p, W, F) => [
  0.76,
  0.78,
  0.141,
  0.167 * W(7) + 0.115 * W(11) + 0.092 * S(3 * a + t),
  0.171,
  7,
]);
print(
  'twin_blade',
  'Two twisting crescents kick a fine stream of dust in opposite directions.',
  (a, t, p, W, F) => [0.786, 0.794, -2.891 * t, 0.214 * W(2) + 0.085 * S(2 * a), 0.093, 4],
);
print('ruby_spall', 'A ruby plate bursts into narrow facets as a diamond-shaped crack opens.', (a, t, p, W, F) => [
  0.844,
  0.746,
  0.31,
  0.226 * W(4) + 0.171 * W(12),
  0.054,
  5,
]);
print(
  'pressure_valve',
  'Four square ports open around a luminous core with two horizontal exhaust jets.',
  (a, t, p, W, F) => [0.82, 0.761, 0.785, 0.159 * F(4), 0.124, 4],
);
print(
  'hail_point',
  'Radial frost striations bloom in a cold ripple and scatter flecks of ice.',
  (a, t, p, W, F) => [0.811, 0.814, 1.078, 0.095 * W(8) + 0.143 * W(24), 0.083, 5],
);
print(
  'acid_spit',
  'A close splash opens to a lopsided foam ring with droplets that sag as they cool.',
  (a, t, p, W, F) => [0.85, 0.711, -0.25, 0.172 * W(4) + 0.136 * W(9) + 0.093 * W(1), 0.117, 1],
);
print(
  'hour_crack',
  'An hourglass silhouette breaks at its waist and winds a violet hand backwards.',
  (a, t, p, W, F) => [0.755, 0.874, 1.516 - 0.376 * p, 0.348 * W(2) + 0.091 * W(12), 0.093, 8],
);
print(
  'gold_tooth',
  'A blunt cog tooth stamps a serrated impression and releases short brass burrs.',
  (a, t, p, W, F) => [0.875, 0.674, 0.285, 0.108 * F(13) + 0.173 * W(1), 0.13, 0],
);
print('comet_tail', 'A long oblique entry wound collapses into a fan of parting fire trails.', (a, t, p, W, F) => [
  0.938,
  0.661,
  0.584,
  0.363 * W(1) + 0.09 * W(5),
  0.089,
  6,
]);
