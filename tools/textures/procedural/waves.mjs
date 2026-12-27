// node tools/textures/procedural/waves.mjs [--check]
// Contact discontinuities, an annular combustion front and an eroding sand vortex.
import { generator, bell, length, smooth, turbulence, noise, hash, clamp } from './mask.mjs';
const mask = generator(import.meta.url);
const { sin, cos, atan2, abs, PI, min, max, pow } = Math,
  tau = 2 * PI;
const g = (d, s) => bell(d / s);
const wave = (t) => 0.5 + 0.5 * sin(t);
const a16 = { side: 128, cols: 4, rows: 4, samples: 2 };
mask(
  'pressure_lip',
  'Compressed air with an illuminated front and cooler wake',
  (x, y) => {
    const r = length(x, y),
      a = atan2(y, x);
    const n = turbulence(11 * x, 11 * y),
      edge = r - 0.84 + 0.036 * (n - 0.49);
    const line = g(edge, 0.011),
      back = g(edge + 0.065, 0.027),
      arc = g(edge, 0.044);
    const haze = smooth(0.07, -0.027, edge) * smooth(-0.39, -0.13, edge) * (0.13 + 0.31 * n);
    const ripple = 0.4 * wave(8 * a + 10 * n) * g(edge + 0.19, 0.084);
    return [
      min(1, line + 0.54 * arc + 0.46 * back + haze + ripple) * smooth(0.97, 0.91, r),
      0.36 + 0.51 * line + 0.25 * arc + 0.18 * n - 0.18 * back,
    ];
  },
  { side: 384 },
);
mask(
  'pressure_scour',
  'Dust and dislodged grains with an eroded leading edge',
  (x, y) => {
    const r = length(x, y);
    const f = turbulence(17 * x, 17 * y),
      n = turbulence(x * 7 + f, y * 7 + f);
    const edge = r - 0.706 + 0.32 * (n - 0.49) + 0.08 * (f - 0.5);
    const grit = hash(Math.floor(180 * x), Math.floor(180 * y), 663);
    return [
      g(edge, 0.054 + 0.104 * f) * (0.25 + 0.61 * f + 0.3 * n + 0.19 * grit) * smooth(0.965, 0.89, r),
      0.37 + 0.32 * f + 0.26 * grit + 0.24 * g(edge - 0.055, 0.039),
    ];
  },
  { side: 384 },
);
mask(
  'shear_pan',
  'Sixteen looping frames of granular shearing around a sinking centre',
  (x, y, k) => {
    const t = (k * tau) / 16,
      r = length(x, y),
      theta = atan2(y, x);
    const t1 = theta - 2.4 * r + t,
      t2 = theta - 4.7 * r - t;
    const f = turbulence(cos(t1) * r * 4, sin(t1) * r * 4),
      s = turbulence(cos(t2) * r * 11, sin(t2) * r * 11, 35);
    const crest = pow(wave(6 * theta + 20 * r + 2.4 * f + t), 2);
    const sand = 0.46 + 0.3 * f + 0.21 * s + 0.25 * crest;
    return [
      smooth(0.94, 0.69, r + (s - 0.54) * 0.16) * (0.8 + 0.2 * f),
      smooth(0.04, 0.62, r) * sand + 0.16 * g(r - 0.19, 0.063),
    ];
  },
  a16,
);
mask('pressure_pick', 'Laminar radial streaks and a jagged splintered head along +U', (x, y) => {
  const u = 0.5 + x * 0.5,
    v = noise(x * 11, y * 27),
    arc = abs(y + (v - 0.5) * 0.15);
  const head = smooth(0.99, 0.63, x + 0.16 * v) * smooth(-1, -0.79, x);
  const f = turbulence(4 * x, 18 * y);
  return [
    head * (g(arc, 0.087) * 0.7 + g(arc, 0.43 * u + 0.09) * (0.48 + 0.37 * v) + f * g(arc, 0.7) * 0.4),
    0.41 + 0.63 * g(arc, 0.14) + 0.37 * f,
  ];
});
mask(
  'pressure_wall',
  'Ribbed sheet of plasma with cyclic turbulence for a cylinder',
  (x, y, k) => {
    const t = (k * tau) / 16,
      h = (1 - y) * 0.5,
      theta = (x + 1) * PI;
    const u = sin(theta),
      v = cos(theta);
    const n = turbulence(8 * u + sin(t) + h, 8 * v - h * 5 + cos(t)),
      fine = turbulence(u * 15 + sin(t), v * 13 + 11 * h + cos(t));
    const rib = pow(wave(14 * theta + 0.29 * sin(t - h * 5) + 2.31 * n), 4);
    const edge = 0.41 + 0.26 * n + 0.24 * rib + 0.11 * fine;
    const alpha = smooth(edge, edge - 0.2, h) * (0.31 + 0.68 * rib + 0.33 * n) * (0.42 + 0.67 * fine);
    const hot = clamp(0.25 + 0.47 * (1 - h) + 0.35 * rib + 0.24 * n - 0.08 * fine);
    return [alpha, hot];
  },
  { ...a16, side: 192 },
);
mask(
  'pressure_thorn',
  'A woody climbing shoot with hooked side thorns and striated bark',
  (x, y) => {
    const h = 0.5 * (1 - y),
      t = h * 4.34;
    const axis = 0.16 * sin(t) - 0.118 * sin(t * 3 + 0.55);
    const u = x - axis,
      w = 0.155 * (1 - h) ** 0.61;
    const v = turbulence(46 * u, 5 * h, 13);
    let d = abs(u) - w - 0.039 * (v - 0.5);
    let spine = 0;
    for (let j = 0; j < 8; j++) {
      const base = 0.067 + 0.1 * j,
        sign = j % 2 ? 1 : -1;
      const z = (h - base) / 0.125;
      if (z < 0 || z > 1) continue;
      const hook = 0.42 * (1 - base * 0.59) * z ** 1.5;
      const dy = abs(u * sign - hook) - 0.117 * (1 - z);
      if (dy < d) {
        spine = 1;
        d = dy;
      }
    }
    return [
      smooth(0.022, -0.006, d) * smooth(0.981, 0.917, h),
      0.21 + 0.25 * v + 0.32 * g(u - w * 0.38, 0.055) + 0.24 * h + 0.27 * spine,
    ];
  },
  { side: 256 },
);
mask('pressure_core', 'Jet along the length of a descending pulse with a bright leading edge', (x, y) => {
  const u = (x + 1) * 0.5,
    v = abs(y + 0.05 * sin(x * 8));
  const n = turbulence(3 * x, 8 * y);
  const tip = smooth(0.967, 0.68, x) * smooth(-0.988, -0.44, x);
  return [
    tip * (0.53 * g(v, 0.096) + 0.61 * g(v, 0.37 + 0.22 * n) + 0.27 * g(v, 0.72) * n),
    0.28 + 0.63 * g(v, 0.093) + n * 0.38,
  ];
});
