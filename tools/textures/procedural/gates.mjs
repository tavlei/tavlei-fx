// node tools/textures/procedural/gates.mjs [--check]
// Seamless animated refraction and lensing. Each quarter cell repeats at
// 16 frames. The through view in the mirror is a procedural skyline.
import { generator, smooth, noise, turbulence, clamp, bell } from './mask.mjs';
const mask = generator(import.meta.url);
const atlas = { cols: 4, rows: 4, side: 192, samples: 2 },
  tau = 2 * Math.PI;
const { sin, cos, atan2, hypot } = Math;
const glow = (v, s) => bell(v / s);
function ridges(x) {
  return 0.193 - 0.496 * turbulence(2.541 * x, 1.736);
}
mask(
  'gate_silver',
  'Silver mirror with a rippling horizon, distant hills and a low moon',
  (x, y, index) => {
    const a = (index * tau) / 16,
      u = x / 0.667,
      v = y / 0.907,
      r = hypot(u, v);
    if (r >= 1.031) return [0, 0];
    const w = 0.044 * sin(21 * r - 2 * a) * smooth(1, 0.473, r) + 0.036 * sin(11 * y - a + x * 3);
    const h = y + w,
      d = x + 0.6 * w;
    const hill = ridges(d + 0.087 * cos(a));
    const sky = clamp(0.91 + 0.67 * h - 0.32 * turbulence(d * 4.3, h * 3.52 + 0.118 * sin(a)));
    const moon = hypot(d + 0.194, h + 0.297);
    const land = 0.29 + 0.371 * h + 0.43 * turbulence(23 * d, h * 7);
    const cloud = glow(hill - h, 0.031);
    let value = h < hill ? sky + 0.791 * glow(moon, 0.134) : land;
    value +=
      0.21 * cloud + 0.15 * glow(r - 0.92, 0.046) + 0.17 * glow(h * 0.24 + d + 0.174 + 0.12 * cos(a), 0.034);
    return [smooth(1, 0.933, r) * 0.974, clamp(value)];
  },
  atlas,
);
mask(
  'gate_current',
  'Lensed streams curving toward a hollow throat',
  (x, y, i) => {
    const a = (tau * i) / 16,
      height = hypot(x, y),
      theta = atan2(y, x);
    if (height > 1.012 || height < 0.162) return [0, 0];
    const t = theta + 2.971 * height - a;
    const u = cos(t) * height,
      v = sin(t) * height;
    const f = turbulence(9.81 * u, 10.17 * v),
      grain = noise(27 * u, 28 * v);
    const r = height + 0.075 * (f - 0.5);
    const ring = glow(r - 0.704, 0.031) + 0.481 * glow(r - 0.471, 0.023) + 0.73 * glow(r - 0.754, 0.014);
    const spokes = (0.5 + 0.5 * sin(t * 11 + 0.91 * sin(t * 3))) ** 5;
    const arc = glow(r - 0.571, 0.244) * (0.12 + 1.196 * spokes);
    return [
      smooth(0.186, 0.314, r) * smooth(1, 0.791, r) * clamp((arc + ring) * (0.274 + 1.133 * f + 0.172 * grain)),
      0.31 + 0.563 * f + 0.224 * grain,
    ];
  },
  atlas,
);
mask('gate_gleam', 'Elliptical highlights on the right and lower silver edge', (x, y) => {
  const r = hypot(x / 0.648, y / 0.918),
    a = atan2(y, x);
  const weight = 0.52 + 0.48 * cos(a * 3 - 0.17);
  return [clamp(glow(r - 0.978, 0.024) + 0.43 * glow(r - 0.919, 0.041)) * weight, 0.68 + 0.313 * weight];
});
mask('gate_silt', 'Soft broken concentric strata near a surface pushed up from below', (x, y) => {
  const f = turbulence(6 * x, 7 * y),
    r = hypot(x, y) + 0.213 * (f - 0.5);
  const stone = noise(x * 21, y * 16);
  return [
    (0.56 + 0.37 * glow(r - 0.55, 0.084)) * smooth(0.97, 0.572, r),
    clamp(0.24 + 0.574 * f + 0.25 * stone - 0.38 * glow(r - 0.472, 0.037)),
  ];
});
