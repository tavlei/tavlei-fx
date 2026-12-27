// Animated polar light and iridescent liquid, web silk and small airborne
// shapes. Every looping atlas is periodic in time, with no duplicated frame.
// node tools/textures/procedural/highlands.mjs [--check]
import { generator, smooth, bell, clamp, turbulence, noise, segment } from './mask.mjs';
const mask = generator(import.meta.url);
const { atan2, hypot, max, min, abs, sin, cos, exp, PI } = Math,
  tau = PI * 2;
const glow = (v, w) => bell(v / w);
const live = { cols: 4, rows: 4, side: 216, samples: 2 };
mask(
  'sky_aurora',
  'Soft curtains of polar light, with a travelling lower rim and many long folds',
  (x, y, i) => {
    const t = (tau * i) / 16;
    const u = x + 0.113 * y + 0.079 * sin(7.43 * x + t);
    const base =
      0.118 + 0.126 * sin(6.173 * u + 0.746 * sin(t)) + 0.093 * cos(12.034 * u - t) + 0.041 * sin(23 * u + 2 * t);
    const d = base - y;
    if (d < -0.074) return [0, 0];
    const n = 0.164 + 0.416 * noise(37 * u + sin(t), 0.63 * cos(t)) + 0.661 * noise(9 * u, 18 + 0.631 * sin(t));
    const p = powLight(u * 97 + 0.72 * sin(3 * t));
    const density = (0.286 + 0.709 * n + 0.128 * p) * (0.846 + 0.154 * cos(u * 15 - 3 * t));
    const high = density * (0.852 * glow(d, 0.43) + 0.344 * glow(d, 0.163)) + glow(d, 0.034) * 0.713;
    const window = smooth(0.994, 0.716, abs(x)) * smooth(0.994, 0.651, abs(y));
    return [
      clamp(high) * smooth(-0.057, 0.013, d) * window,
      clamp(0.903 - 0.926 * d + 0.19 * density + 0.091 * p),
    ];
  },
  {
    ...live,
    palette: (z) => [
      0.14 + 0.28 * z + 0.377 * glow(z - 0.4, 0.25),
      0.223 + 0.817 * z * z,
      0.59 + 0.211 * z + 0.217 * glow(z - 0.667, 0.212),
    ],
  },
);
function powLight(a) {
  return (0.5 + 0.5 * sin(a)) ** 7;
}
mask(
  'sky_fuel',
  'A slow oil slick with a moving film of petrol colours',
  (x, y, i) => {
    const t = (i * tau) / 16,
      r = hypot(x, y);
    const f = turbulence(3.618 * x + 0.18 * cos(t), 2.976 * y + 0.154 * sin(t));
    const edge = 0.774 + 0.212 * (turbulence(4 * x, 4 * y) - 0.475) + 0.069 * sin(4 * atan2(y, x));
    const wave = 0.341 * r + 0.617 * f + 0.046 * cos(8.127 * x - 1.728 * y + t);
    return [smooth(0.012, -0.06, r - edge) * 0.951, clamp(wave)];
  },
  {
    ...live,
    palette: (l) =>
      [1.071, 1.357, 1.659].map(
        (s, k) =>
          0.097 +
          0.036 * k +
          (0.176 + 0.824 * powLight(13.322 * l)) * (0.351 + 0.25 * cos(31.47 * l * s + 0.417 * k)),
      ),
  },
);
mask(
  'sky_silk',
  'A radial web with sagging concentric strands and one open notch',
  (x, y) => {
    const n = 17,
      r = hypot(x, y),
      a = atan2(y, x),
      u = (n * a) / tau + 0.5;
    const index = Math.floor(u),
      v = u - index - 0.5;
    const end = 0.863 + 0.065 * cos(index * 4.778);
    const spoke = glow(r * sin((v * tau) / n), 0.0098) * smooth(end + 0.084, end, r);
    const d = (r + 0.074 * (0.25 - v * v) + 0.018 * cos(2 * a + r * 3)) / 0.117;
    const width = 0.061 + 0.056 * smooth(0.231, 0.864, r);
    const lace = glow(d - Math.round(d), width) * smooth(0.914, 0.667, r);
    const cut = smooth(0.032, 0.087, r) * smooth(0.098, 0.126, abs(a + 1.889) + 0.156 * (0.36 - r));
    return [clamp((spoke + lace) * cut), 0.565 + 0.434 * (0.5 + 0.5 * cos(13 * a + r * 17.913))];
  },
  { side: 448 },
);
mask('sky_down', 'A single wind-borne seed with fine radiating barbs', (x, y) => {
  const u = x + 0.114,
    v = y + 0.31,
    r = hypot(u, v),
    a = atan2(v, u);
  const stalk = segment(x, y, -0.089, -0.179, 0.171, 0.699);
  const rays = glow(sin(a * 11) * r, 0.019) * smooth(0.599, 0.213, r);
  return [
    clamp(rays + glow(stalk, 0.026) + glow(hypot(x - 0.162, (y - 0.657) * 0.46), 0.086)),
    clamp(0.68 + 0.35 * (1 - y)),
  ];
});
mask(
  'sky_petal',
  'A translucent, cupped blossom petal turning edge-on',
  (x, y, i) => {
    const a = (tau * i) / 16;
    const rx = 0.09 + 0.417 * abs(cos(a)),
      u = (x + 0.091 * sin(a * 2) + 0.311 * y * y * sin(a)) / rx;
    const v = (y + 0.126 * sin(a) + 0.081 * glow(u, 0.149)) / 0.704;
    const k = 1 - hypot(u * (0.859 + 0.312 * v), v);
    const ribs = 0.162 * glow(sin(9.27 * u + 2.87 * v), 0.341);
    return [
      smooth(-0.036, 0.071, k),
      clamp(0.78 - 0.196 * v + 0.134 * cos(a) * u + ribs - 0.177 * glow(u, 0.059)),
    ];
  },
  { cols: 4, rows: 4, side: 88 },
);
mask('sky_beam', 'Window light split into uneven parallel shafts by a narrow opening', (x, y) => {
  const u = x - 0.25 * y;
  const d = u / (0.807 + 0.423 * y);
  const fade = smooth(0.988, 0.736, abs(y)) * smooth(0.928, 0.431, abs(x));
  const bands =
    0.649 * glow(d + 0.237, 0.058) +
    0.941 * glow(d + 0.052, 0.106) +
    0.591 * glow(d - 0.102, 0.037) +
    0.407 * glow(d - 0.19, 0.051);
  return [
    fade * bands * (0.637 + 0.556 * noise(53 * d, 0.381)) * (0.68 - 0.29 * y),
    0.803 + 0.16 * cos(8.174 * x),
  ];
});
mask('sky_comet', 'Tapered photographic streak with an off-centre head and dim ion tail', (x, y) => {
  const k = (x + 0.91) * 0.532;
  const tip = hypot(x - 0.718, y);
  const body = glow(y, 0.036 + 0.057 * max(0, k)) * smooth(-0.937, 0.504, x) * smooth(0.783, 0.641, x);
  const rays = 0.66 * glow(y, 0.026) * glow(x - 0.731, 0.191) + 0.562 * glow(x - 0.718, 0.025) * glow(y, 0.329);
  return [clamp(glow(tip, 0.146) + body + rays), clamp(0.394 + 0.649 * k)];
});
mask(
  'sky_air',
  'Fine ripples in a band of heated air',
  (x, y, i) => {
    const a = (tau * i) / 16;
    const l = turbulence(3.11 * x + 0.193 * cos(a), 12.744 * y + 0.311 * sin(a));
    const n = turbulence(5.784 * x - 0.14 * sin(a), 7.212 * y + 0.264 * cos(a));
    const lift = 0.087 * sin(7 * x + 2 * a) + 0.137 * sin(3.17 * x - a) + 0.038 * cos(27 * x + sin(a));
    return [
      clamp((0.518 * l + 0.767 * n) * glow(y + lift, 0.316)) * smooth(0.994, 0.684, abs(x)),
      clamp(0.329 + l * 0.71),
    ];
  },
  live,
);
mask('sky_sparkle', 'Five uneven, flaring star points in an icy halo', (x, y) => {
  const a = atan2(y, x),
    r = hypot(x, y);
  const beams = glow(sin(2 * a) * r, 0.021) + 0.397 * glow(sin(3 * a + 0.191) * r, 0.027);
  const light = glow(r, 0.129) + 0.211 * glow(r, 0.388) + beams * glow(r, 0.51);
  return [clamp(light) * smooth(0.997, 0.719, r), 0.716 + 0.281 * glow(r, 0.314)];
});
