// Local surface colours and animated water. No image inputs.
// node tools/textures/procedural/waterworks.mjs [--check]
import { generator, smooth, bell, clamp, noise, turbulence, mix } from './mask.mjs';
const mask = generator(import.meta.url);
const { sin, cos, atan2, hypot, PI, floor, abs } = Math;
const tau = 2 * PI;
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const ramp = (...steps) => {
  const paint = steps.map(rgb);
  return (x) => {
    const p = clamp(x) * (paint.length - 1),
      i = Math.min(paint.length - 2, floor(p));
    return paint[i].map((v, k) => mix(v, paint[i + 1][k], p - i));
  };
};

// Mesh U encodes the light received by a face. Each quarter of V is one surface.
for (const [key, note, colors] of [
  [
    'quay',
    'Sandstone, verdigris, wet slate and chased brass',
    [
      '635044 b58e65 e7c391 fff9e2',
      '073438 117474 43bdb0 befce6',
      '131625 242d41 39495d 96b0b5',
      '69270e bf6419 ffa930 fff5ac',
    ],
  ],
  [
    'reed',
    'Ivory limestone, green bamboo, smoked wood and fresh-cut cane',
    [
      '393b50 687c84 b3c8b6 fff3cb',
      '073329 297348 8fbc34 ecfcad',
      '241523 532722 824831 d99a55',
      '845026 cc8536 ffd069 ffffd5',
    ],
  ],
  [
    'foundry',
    'Galvanized steel, lacquered red, blue iron and warning brass',
    [
      '2d3645 536d85 8cafbd fffff2',
      '570c20 b61927 f64628 ffb566',
      '10111e 172134 303c57 8195ad',
      '9f3516 f47220 ffc136 fff6b9',
    ],
  ],
  [
    'shoal',
    'Warm ivory, bright vermilion scales, ink and sunlit gold fins',
    [
      '906050 f0c6a1 fff5dc ffffff',
      '690f20 d62911 ff5220 ffb658',
      '060c1b 162140 31445a 659aa7',
      '963112 ed6918 ffc735 fff7b7',
    ],
  ],
  [
    'bloom',
    'Pearl petals, rose pigment, green lily pads and saffron pollen',
    [
      'd23b86 f483ac ffe5e5 fffff5',
      '730f45 bc235d e74989 ffc4df',
      '0b3844 14795f 48b566 b6ed8a',
      '90342d ef6624 ffb427 fff7a4',
    ],
  ],
]) {
  const rows = colors.map((c) => ramp(...c.split(' ')));
  mask('ww_' + key, note, (x, y) => [1, (x + 1) / 2], {
    side: 144,
    palette: (v, x, y) => {
      const k = floor(y * 4);
      const grain = 0.09 * (noise(33 * x, 120 * y) - 0.5) + 0.08 * (noise(98 * x, 95 * y) - 0.5);
      const gleam = k === 3 ? 0.18 * bell((v - 0.722) * 28) : 0;
      return rows[k](v + grain + gleam);
    },
  });
}
const sea = ramp('061a38', '064274', '008caa', '20cfdb', 'c3fbff', 'ffffff');
const wave = {
  cols: 4,
  rows: 4,
  side: 144,
  samples: 1,
  timing: 'Periodic loop, 16 distinct frames per cycle',
};
mask(
  'ww_pool',
  'Wind ripples and dancing strips of caustic light on a round pool',
  (x, y, i) => {
    const a = (tau * i) / 16,
      r = hypot(x, y);
    if (r >= 0.996) return 0;
    const u = x + 0.061 * sin(15 * y + a) + 0.031 * sin(23 * y - 2 * a);
    const v = y + 0.073 * sin(5 * u + 2 * a) + 0.014 * sin(13 * u - a);
    const f = 0.52 + 0.21 * cos(12 * v + 2 * a + sin(13 * u + a)) + 0.12 * sin(20 * (u + v) - a);
    const strip = bell((sin(19 * v + cos(9 * u + 2 * a) - a) + 0.46 * cos(14 * u - 12 * v + a)) * 6.3);
    const lip = bell((r - 0.918 + 0.018 * sin(7 * atan2(y, x) - a)) * 52);
    const sun = bell((u + 0.22 + 0.5 * v) * 2.45);
    return [smooth(0.991, 0.814, r), 0.25 + f * 0.29 + 0.12 * sun + strip * (0.13 + 0.25 * sun) + 0.4 * lip];
  },
  { ...wave, palette: sea },
);

// A thin shell has a blue underside, a silver crest and moving highlights.
// Phase wraps in the first derivative too, so the 15->0 interpolation is ordinary.
mask(
  'ww_sheet',
  'Moving highlights on a thin water film, four height bands',
  (x, y, i) => {
    const t = (tau * i) / 16,
      u = (x + 1) / 2,
      v = (1 - y) / 2;
    const a = (4 * v) % 1,
      b = floor(4 * v),
      ripple = cos(3 * t + 9 * a - 19 * u + 0.51 * sin(5 * a - t));
    const light = bell(8 * (sin(7 * u + 2 * t + 2 * a) + 0.58 * sin(12 * a + t)));
    const streak = bell(11 * (sin(19 * u - 2 * a - t) + 0.6 * cos(22 * u - 6 * a + t)));
    const value = [0.17, 0.27, 0.354, 0.542][b] + 0.32 * u + 0.106 * ripple + 0.21 * light + 0.143 * streak;
    return [0.86 + 0.13 * ripple, value];
  },
  { ...wave, side: 96, palette: sea },
);
mask(
  'ww_ring',
  'Broken surface wavelets with a dark leading lip and pearly backwash',
  (x, y) => {
    const th = atan2(y, x),
      r = hypot(x, y);
    const rip = r + 0.014 * sin(7 * th) + 0.007 * sin(19 * th + 0.7) + 0.005 * sin(12 * th + 37 * r);
    const k = noise(23 * x, 23 * y);
    const edge = bell((rip - 0.84) * 34),
      ink = bell((rip - 0.787) * 27);
    const inner = bell((rip - 0.631 - 0.029 * sin(3 * th)) * 45) * (0.47 + 0.44 * sin(5 * th + 3));
    const foam = bell((rip - 0.713) * 12) * smooth(0.52, 0.85, k);
    return [
      clamp((edge + ink + inner + foam) * (0.517 + 0.58 * k)),
      clamp(0.28 + 0.61 * edge + 0.44 * inner + 0.38 * foam + 0.09 * cos(3 * th)),
    ];
  },
  { side: 256, palette: sea },
);
mask(
  'ww_bead',
  'A water bead with a dark rim, reflected sky and two tiny hot spots',
  (x, y) => {
    const r = hypot(x, y);
    const spot = bell(hypot(x + 0.302, y + 0.403) * 4.52) + 0.763 * bell(hypot(x - 0.16, y + 0.561) * 9);
    const caustic = bell((r - 0.662) * 11) * smooth(-0.331, 0.723, y);
    return [
      smooth(0.93, 0.76, r),
      clamp(0.49 - 0.2 * y + 0.042 * x + 0.79 * spot + 0.456 * caustic - 0.26 * bell((r - 0.83) * 14)),
    ];
  },
  { side: 64, palette: sea },
);
mask(
  'ww_thread',
  'Tapered strand of fast water lit along one edge',
  (x, y) => {
    const w = 0.74 - 0.17 * x * x + 0.128 * x + 0.064 * sin(8 * x);
    const d = (y - 0.041 * sin(9 * x)) / w;
    const coverage = smooth(1, 0.58, abs(d)) * smooth(1, 0.59, abs(x));
    const glint = bell((d + 0.346 - 0.12 * sin(5 * x)) * 5.1);
    return [coverage, clamp(0.49 + 0.392 * glint - 0.13 * d + 0.082 * cos(5 * x))];
  },
  { side: 96, palette: sea },
);
mask(
  'ww_froth',
  'A soft collar of windblown microbubbles',
  (x, y) => {
    const t = turbulence(3 * x, 3 * y, 41),
      f = noise(33 * x, 33 * y, 18);
    const d = hypot(x, y) + 0.59 * (t - 0.51);
    return [
      smooth(0.875, 0.239, d) * (0.482 + 0.51 * f) * smooth(1, 0.72, hypot(x, y)),
      0.45 + 0.36 * t + 0.25 * f,
    ];
  },
  { side: 128, palette: sea },
);
