// Twelve original landscapes seen through enchanted doorways. Work in the
// frame plane (Y up). Each view is a sixteen-step loop with continuous phase.
// node tools/textures/procedural/windows.mjs [--check]
import { generator, clamp, noise, smooth, bell, mix, hash, turbulence } from './mask.mjs';
const mask = generator(import.meta.url);
const { abs, min, max, sin, cos, floor, atan2, hypot, PI, pow } = Math,
  tau = PI * 2;
const soft = (x, w) => bell(x / w),
  disc = (x, y, r) => smooth(r + 0.01, r - 0.01, hypot(x, y));
const doors = {
  moon: (x, y) => hypot(x, y) - 0.783,
  arcade: (x, y) => max(hypot(x, max(0, y - 0.178)) - 0.624, -y - 0.793),
  lintel: (x, y) => max(abs(x) - 0.621, abs(y) - 0.802),
  prism: (x, y) => abs(x) * 1.17 + abs(y) - 0.912,
  hive: (x, y) => max(0.5 * abs(x) + 0.866 * abs(y) - 0.728, abs(x) - 0.844),
  crest: (x, y) => max(abs(x) - 0.665, abs(y) - 0.782, abs(x) + abs(y) - 1.16),
};
function gradient(keys) {
  const colors = keys.split(' ').map((k) => k.match(/../g).map((p) => parseInt(p, 16) / 255));
  return (h) => {
    const s = clamp(h) * (colors.length - 1),
      k = min(colors.length - 2, floor(s));
    return colors[k].map((a, i) => mix(a, colors[k + 1][i], s - k));
  };
}
function windowArt(name, kind, outline, colors, paint) {
  const dist = doors[outline];
  mask(
    'door_' + name,
    kind,
    (u, v, i) => {
      const d = dist(u, -v);
      if (d > 0.012) return 0;
      const t = (tau * i) / 16,
        r = hypot(u, v);
      const w = 0.009 * sin(t * 2 - 18 * r) + 0.006 * cos(t + 24 * v);
      const l = paint(u + w, -v + w * cos(5 * u), t);
      return [
        smooth(0.004, -0.012, d),
        clamp(l * (0.92 + 0.08 * cos(t - d * 8)) + 0.33 * soft(d + 0.061, 0.017) + 0.231 * soft(d, 0.104)),
      ];
    },
    { cols: 4, rows: 4, side: 208, samples: 1, palette: gradient(colors) },
  );
}
const glints = (x, y, t) => {
  const u = x * 13,
    v = y * 13,
    k = hash(floor(u), floor(v), 518);
  if (k < 0.81) return 0;
  const d = hypot(
    u - floor(u) - 0.16 - 0.67 * hash(floor(u) + 1, floor(v)),
    v - floor(v) - 0.16 - 0.65 * hash(floor(u), floor(v) + 1),
  );
  return soft(d, 0.08) * (0.68 + 0.31 * cos(t + 41 * k));
};
function ridge(x, y, n, t = 0) {
  const u = x + 0.061 * n;
  return y + 0.16 - 0.82 * (turbulence(4 * u, 1.632 + 2.148 * n + t) - 0.405);
}
const ripples = (x, y, t) => 0.33 * sin(147 * y + t * 2 + x * 8) + 0.67 * noise(11 * x, 87 * y + 1.235 * cos(t));
windowArt(
  'torii',
  'Salt sea, striped sunset and a line of night islands',
  'lintel',
  '100e29 36204c 9e4057 f88664 ffd685 fff8d0',
  (x, y, a) => {
    const sun = hypot(x + 0.077, y - 0.185);
    if (y < -0.122)
      return (
        0.219 +
        0.142 * ripples(x, y, a) +
        0.609 * soft(x + 0.077 + 0.077 * cos(73 * y + a), 0.123 - 0.28 * y) * (0.7 + 0.3 * cos(146 * y - 2 * a))
      );
    if (y < -0.125 + 0.28 * abs(x) - 0.04 + 0.07 * sin(19 * x) + 0.04 * cos(27 * x)) return 0.072;
    const band = sin(y * 121 + 0.65 * sin(a));
    return (
      0.52 -
      0.49 * y +
      0.349 * soft(sun, 0.4) +
      0.451 * disc(x + 0.077, y - 0.185, 0.224) * smooth(-1, -0.3, band) +
      0.16 * soft(0.41 - y - 0.03 * sin(9 * x + a), 0.022)
    );
  },
);
windowArt(
  'fir',
  'Layers of black firs under a curtain of moving northern lights',
  'arcade',
  '090e23 142e52 295897 38bcc6 81ffe2 fffff0',
  (x, y, t) => {
    let sky = 0.29 - 0.28 * y + glints(x, y, t);
    const veil = y - 0.223 - 0.132 * sin(6 * x + 0.773 * sin(t)) - 0.067 * sin(15 * x - t);
    if (veil > 0) sky += 0.681 * soft(veil, 0.26) * (0.77 + 0.226 * cos(63 * x + veil * 4 + 2 * t));
    if (ridge(x, y, 3) < 0.14) sky = 0.291 + 0.12 * noise(17 * x, 11 * y);
    for (let n = 0; n < 2; n++) {
      const u = (x + 0.137 * n) * (7 - 2 * n),
        i = floor(u + 0.5),
        v = y + 0.621 + n * 0.13;
      const h = 0.52 + 0.394 * hash(i, n);
      if (
        v < 0.265 - 0.09 * n ||
        (v < h - 0.14 * n && abs(u - i) < 0.07 + ((0.56 + 0.18 * sin(58 * v)) * (h - v)) / h)
      )
        return 0.166 - 0.101 * n;
    }
    return sky;
  },
);
windowArt(
  'forge',
  'Lava pipes pouring over an obsidian cliff',
  'crest',
  '120b20 311029 7d2631 e9461d ff9b17 fff8a1',
  (x, y, t) => {
    const u = x + 0.093 * sin(y * 4),
      c = abs(u),
      r = noise(17 * u, y * 4),
      lava = sin(u * 31 - 0.72 * sin(t) + 0.24 * cos(7 * y));
    let cliff = 0.073 + 0.132 * r + 0.092 * noise(53 * x, 19 * y);
    const top = 0.337 + 0.075 * sin(11 * x),
      out = -0.341 + 0.268 * c + 0.05 * cos(x * 11);
    if (y > top) cliff = 0.291 + 0.306 * soft(y - top, 0.249) + 0.119 * noise(8 * u, 12 * y);
    if (y < top && y > out)
      cliff +=
        0.802 *
        smooth(-0.26, 0.36, lava) *
        smooth(0.412, 0.197, c) *
        (0.876 + 0.141 * cos(43 * y + t * 3 + 13 * x));
    if (y <= out)
      cliff =
        0.269 +
        0.417 * soft(y - out, 0.121) +
        0.271 * ripples(x, y, t) +
        0.24 * soft(x - 0.122 * sin(11 * y - t), 0.193);
    return cliff + 0.421 * glints(x, y + 0.053 * cos(t), t);
  },
);
windowArt(
  'dune',
  'Bent sand ridges and two eclipses in high hot air',
  'prism',
  '241339 722834 bd5120 fca447 ffe28a ffffee',
  (x, y, t) => {
    const h = y + 0.119 * sin(6 * x + 0.331 * cos(t));
    if (h < -0.171)
      return 0.367 + 0.14 * sin(x * 6 - 11 * y) + 0.299 * pow(abs(sin(y * 15 + x * 8 + 0.409 * cos(t))), 7);
    const r = hypot(x - 0.021, y - 0.245);
    if (r < 0.19) return 0.056 + 0.118 * soft(r - 0.182, 0.046);
    return (
      0.621 -
      0.271 * y +
      0.476 * soft(r - 0.189, 0.028) +
      0.199 * soft(r - 0.191, 0.139) +
      0.561 * disc(x + 0.278, y - 0.063, 0.067) +
      0.129 * soft(h + 0.056, 0.042)
    );
  },
);
windowArt(
  'lighthouse',
  'An island lighthouse sweeps a cone across a night sea',
  'moon',
  '0e0928 26306e 3862a9 e17690 ffa873 fffbd2',
  (x, y, t) => {
    const k = abs(x + 0.181);
    if (y < -0.224)
      return (
        0.231 +
        0.13 * ripples(x, y, t) +
        (0.392 + 0.21 * cos(111 * y + t * 2)) * soft(x + 0.181 + 0.065 * cos(152 * y + t), 0.097)
      );
    if (y < -0.078 - 0.64 * k + 0.027 * cos(29 * x)) return 0.069;
    if (k < 0.072 - 0.053 * y && y < 0.264) return y > 0.158 && y < 0.233 ? 0.961 : 0.126;
    if (y > 0.242 && y < 0.333 && k < 0.333 - y) return 0.085;
    const ray = x + 0.181,
      beam = soft(y - 0.209 - 0.17 * ray * sin(t), 0.032 + 0.109 * k);
    return (
      0.399 -
      0.343 * y +
      0.731 * disc(ray, y - 0.208, 0.063) +
      0.581 * beam * smooth(-0.043, 0.216, ray * cos(t)) +
      0.491 * glints(x, y, t)
    );
  },
);
windowArt(
  'abyss',
  'A shoal of fish under dancing surface rays',
  'moon',
  '07142f 063766 0b809a 31c4c5 86ffc1 ffffea',
  (x, y, t) => {
    const d = atan2(x + 0.366, 1.46 - y) + 0.034 * sin(3 * x + t);
    let sea = 0.426 + 0.331 * y + 0.157 * cos(31 * d) + 0.104 * cos(52 * d - t);
    if (y < -0.42 + 0.16 * cos(6 * x) + 0.111 * noise(21 * x, y)) sea *= 0.217;
    for (let n = 0; n < 6; n++) {
      const px = x - 0.421 * sin(t + n * 0.71),
        py = y - 0.289 * sin(2 * n + 0.383 * tau) - 0.043 * sin(t * 3 + n);
      if (hypot(px, py * 2.4) < 0.064 || (abs(py) < 0.61 * abs(px + 0.032) && px < -0.028 && px > -0.1))
        sea = 0.04;
    }
    return sea + 0.44 * glints(x, y + 0.151 * sin(t), t);
  },
);
windowArt(
  'orchard',
  'Petal drift among hilltop cypresses and a pale sun',
  'arcade',
  '200f2b 56294c 944073 e67a9e fbb69e fff6d7',
  (x, y, t) => {
    const valley = -0.13 + 0.189 * sin(4 * x + 0.256) + 0.045 * cos(19 * x);
    let m = 0.737 - 0.286 * y + 0.451 * disc(x - 0.217, y - 0.284, 0.236);
    if (ridge(x, y, 4) < 0.007) m = 0.481 + 0.081 * sin(x * 13);
    if (y < valley) m = 0.273 + 0.068 * sin(y * 17 + 4 * x);
    const u = (x + 0.062) * 9,
      k = floor(u + 0.5);
    if (hypot(u - k, 3.547 * (y - valley - 0.055)) < 0.23 + 0.22 * hash(k, 13)) m = 0.089;
    const a = x * 7 + 0.512 * sin(3 * y + t),
      b = y * 8 + t / tau,
      s = hash(floor(a), 17);
    const f = abs(a - floor(a) - 0.5),
      g = abs(b - floor(b) - 0.5);
    return hypot(1.34 * f, 0.685 * g) < 0.098 + 0.068 * s ? 0.951 : m;
  },
);
windowArt(
  'citadel',
  'Citadel roofs and narrow lit windows in a bank of low fog',
  'lintel',
  '130f29 302451 455f94 5da5ce c3fbf7 fffac1',
  (x, y, t) => {
    const light = turbulence(x * 2, y * 3 + 0.24 * sin(t));
    let v = 0.424 + 0.29 * light - 0.24 * y + 0.391 * disc(x + 0.263, y - 0.364, 0.186);
    for (const [p, w, h, k] of [
      [-0.55, 0.229, 0.169, 1],
      [0.446, 0.16, 0.251, 2],
      [0.222, 0.272, -0.06, 4],
      [-0.167, 0.187, 0.226, 5],
      [0.024, 0.11, 0.39, 6],
    ]) {
      const d = abs(x - p);
      if (d < w && y < h + 0.164 - 2.17 * d) {
        v = 0.071 + 0.194 * noise(18 * d, y * 17 + k);
        if (y < h - 0.097 && Math.cos(65 * d) > 0.273 && Math.cos(y * 48) > 0.471 && hash(floor(10 * d), k) > 0.32)
          v = 0.803 + 0.196 * sin(t + 129 * d);
      }
    }
    return (
      v +
      0.452 * soft(y + 0.229 - 0.071 * cos(7 * x + t), 0.183) +
      0.379 * soft(y + 0.571 - 0.077 * sin(12 * x - t), 0.091)
    );
  },
);
windowArt(
  'swarm',
  'Sunlit drone lanes across a distant factory hive',
  'hive',
  '100e23 4f2022 963537 db7212 ffb92f fffdc1',
  (x, y, t) => {
    const u = x * 6 + 0.124 * sin(t),
      v = y * 7 + 0.145 * cos(t),
      j = floor(v),
      k = floor(u + (j % 2) * 0.5);
    const i = u + (j % 2) * 0.5 - k - 0.5,
      w = v - j - 0.5,
      edge = max(abs(i), abs(i) * 0.5 + 0.87 * abs(w));
    const glint = 0.5 + 0.5 * cos(t * 2 - 6 * x + y * 5);
    const h = hypot(x, y),
      a = atan2(y, x);
    if (h < 0.347)
      return (
        0.09 +
        0.721 * soft(h - 0.294, 0.021) +
        0.913 * soft(h - 0.176 - 0.074 * cos(6 * a - t * 2), 0.029) +
        0.728 * soft(h, 0.083)
      );
    return (
      0.173 +
      0.196 * hash(j, k) +
      0.583 * soft(edge - 0.396, 0.043) * glint +
      0.312 * soft(y - 0.46 * sin(t + 5 * x), 0.022)
    );
  },
);
windowArt(
  'orbits',
  'A ringed planet, a passing moon and a drifting nebula',
  'moon',
  '0f0b2d 20246c 5f46bc b85af3 f5bfcc fffff9',
  (x, y, t) => {
    const u = 0.919 * x - 0.394 * y,
      v = 0.394 * x + 0.919 * y;
    const r = hypot(u, v * 4.106),
      h = hypot(x, y);
    let value = 0.042 + 0.672 * turbulence(2.44 * x - 0.119 * cos(t), 5.78 * v + 0.083 * sin(t)) + glints(x, y, t);
    if (h < 0.346)
      value =
        0.446 +
        0.206 * sin(16 * v + 0.052 * sin(19 * x + t) + 0.977 * cos(43 * v + t)) +
        0.2 * soft(h - 0.336, 0.029) +
        0.249 * (v - u);
    if ((h > 0.346 || v < 0) && r > 0.437 && r < 0.671) value = 0.69 + 0.253 * cos((r - 0.43) * 94 + sin(t));
    if (hypot(x - 0.515 * cos(t), y - 0.462 * sin(t)) < 0.074) value = 0.971;
    return value;
  },
);
windowArt(
  'storm',
  'Forked squall and a rolling sea lit by white lightning',
  'crest',
  '0b122e 263163 4447a4 4d83c7 a3d9ff ffffff',
  (x, y, t) => {
    const stroke =
      0.184 * sin(5 * y + 0.127 * sin(t)) + 0.102 * sin(y * 14) + 0.046 * cos(y * 43) + 0.061 * sin(y * 62);
    const bolt = 0.136 + 0.864 * pow(max(cos(2 * t), 0), 4);
    const cloud = turbulence(5 * x + 0.62 * sin(t), 8 * y + 0.1 * cos(t));
    const lip = -0.352 + 0.033 * sin(22 * x + 2 * t) + 0.067 * cos(13 * x - t);
    if (y < lip)
      return (
        0.136 +
        0.187 * ripples(x, y, t) +
        soft(lip - y, 0.046) * 0.551 +
        (0.23 + 0.45 * bolt) * soft(x - stroke, 0.071)
      );
    const branch = soft(stroke - x + (y - 0.29) * 0.64, 0.018) * smooth(0.354, 0.281, y) * smooth(-0.22, 0.178, y);
    return (
      0.056 +
      0.466 * cloud +
      0.383 * bolt * cloud +
      0.952 * bolt * (soft(stroke - x, 0.021) + 0.31 * soft(stroke - x, 0.107) + branch)
    );
  },
);
windowArt(
  'fold',
  'A lattice of folding, nested rhombuses in a glass corridor',
  'prism',
  '11132e 2f237b 84227a db559c ffb9e1 fffce1',
  (x, y, t) => {
    const u = x - 0.102 * sin(t) * (0.88 - abs(y)),
      v = y - 0.057 * cos(t);
    const k = pow(max(0.000001, abs(1.17 * u) + abs(v)), 0.63);
    const a = atan2(v, u),
      r = sin(47 * k + t * 3);
    const bevel = 0.5 + 0.482 * cos(a * 4 + 0.6 * cos(12 * k + t));
    return 0.043 + 0.242 * bevel + 0.416 * pow(abs(r), 8) + 0.323 * pow(bevel, 7) + 0.671 * soft(k, 0.151);
  },
);
