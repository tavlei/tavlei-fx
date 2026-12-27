// Contact marks and air currents. Each frame is generated from a continuous
// domain. Use a circular phase so the last exhaust flows into the first.
// node tools/textures/procedural/momentum.mjs [--check]
import { generator, noise, turbulence, smooth, bell, clamp, sdBox } from './mask.mjs';
const mask = generator(import.meta.url);
const { cos, sin, hypot, atan2, abs, PI, min } = Math,
  tau = 2 * PI;
const strip = { side: 144, cols: 4, rows: 4 };
const g = (x, w) => bell(x / w);
mask('pace_tread', 'Interrupted grip pattern with offset heel, arch and two compressed edges', (x, y) => {
  const grit = turbulence(x * 18, y * 22),
    p = x + 0.057 * y;
  const back = sdBox(p - 0.07, y - 0.541, 0.258, 0.238, 0.097);
  const toe = sdBox(p, y + 0.267, 0.308 - 0.034 * y, 0.527, 0.213);
  const body = min(back, toe) + 0.091 * (grit - 0.519);
  const ribs = smooth(-0.17, 0.67, sin(34 * y + 3.682 * abs(x)));
  const gap = abs(y - 0.306);
  const value = clamp(0.257 + 1.023 * grit);
  return [
    (smooth(0.071, -0.048, body) * (0.53 + 0.42 * ribs) + 0.29 * g(body, 0.119)) * smooth(0.03, 0.173, gap),
    value,
  ];
});
mask('pace_scrape', 'Parallel skid channels with crumbling ridges and a broken central furrow', (x, y) => {
  const grain = turbulence(x * 4, y * 76);
  const z = y + 0.015 * sin(x * 9) + 0.037 * (noise(x * 7, y * 23) - 0.5);
  const gouge = g(z, 0.072) + 0.48 * g(z - 0.104, 0.013) + 0.68 * g(z + 0.12, 0.021);
  return [
    smooth(1, 0.59, abs(x)) * (gouge * (0.58 + 0.573 * grain) + 0.41 * g(z, 0.216) * smooth(0.426, 0.621, grain)),
    0.21 + 0.846 * grain,
  ];
});
mask('pace_slip', 'Long narrow sheet with turbulent pleats and a broken leading edge', (x, y) => {
  const u = turbulence(28 * x, 2 * y),
    v = noise(13 * x, y * 3.714);
  const z = x + 0.049 * sin(y * 4) + 0.156 * (v - 0.5);
  const envelope = smooth(1, 0.701, abs(y)) * smooth(0.97, 0.59, abs(x));
  const strokes = 0.38 * g(z, 0.641) + 0.83 * g(z, 0.086) + 0.39 * g(z + 0.353, 0.029) + 0.6 * g(z - 0.324, 0.042);
  return [envelope * strokes * (0.379 + u), clamp(0.51 + 0.709 * u)];
});
mask('pace_wake', 'Broken V-shaped foam wake, opening to the rear of the step', (x, y) => {
  const grain = turbulence(17 * x, 13 * y),
    n = noise(x * 53, y * 39);
  const hull = 0.441 * abs(x - 0.735) ** 0.891 + 0.179 * (grain - 0.5);
  const v = abs(y) - hull;
  const foam = g(v, 0.039) + 0.48 * g(v + 0.095, 0.036) + 0.21 * g(v + 0.213, 0.047);
  return [
    smooth(0.992, 0.691, abs(x)) * smooth(0.983, 0.778, abs(y)) * foam * (0.429 + n * 0.752),
    0.53 + 0.56 * grain,
  ];
});
mask(
  'pace_jet',
  'Exhaust filament with a turbulent edge, standing diamonds and a dark blue collar',
  (x, y, i) => {
    const a = (tau * i) / 16,
      v = (y + 1) * 0.5;
    const bend = noise(x * 4 + 0.32 * cos(a), y * 8 + 0.31 * sin(a)) - 0.5;
    const grain = turbulence(11 * x + cos(a), y * 7 + sin(a));
    const r = abs(x + (grain - 0.41) * v * 0.326 + 0.05 * bend);
    const radius = 0.239 * (1 - v ** 1.39) + 0.038 * sin(33 * v - 2 * a);
    const edge =
      smooth(1, 0.62, v) * smooth(0.018, 0.129, v) * smooth(radius + 0.134, radius - 0.068, r + 0.118 * bend);
    const node = (0.49 + 0.39 * cos(24 * v - a)) * 0.358;
    return [edge * clamp(1.159 - 0.791 * v + 0.304 * grain), clamp(0.742 + node - 0.62 * v + 0.314 * grain)];
  },
  strip,
);
mask(
  'pace_pressure',
  'Compressed crescent with inward curling vapour',
  (x, y, i) => {
    const a = (i / 16) * tau;
    const n = turbulence(7 * x + 0.493 * cos(a), 10 * y + 0.387 * sin(a));
    const angle = atan2(y, x);
    const r = hypot(x, y);
    const e = 0.699 - 0.118 * cos(angle * 2) + 0.113 * (n - 0.5);
    const edge = g(r - e, 0.061) + 0.449 * g(r - e + 0.113, 0.102) + 0.328 * g(r - e - 0.09, 0.012);
    return [edge * clamp(cos(angle) + 0.34) * (0.44 + 0.75 * n), 0.37 + 0.876 * n];
  },
  strip,
);
