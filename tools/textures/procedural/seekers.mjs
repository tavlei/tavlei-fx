// Discrete shade bands for the six mesh families. U carries face lighting
// and V selects the material, with a one-sample margin at every boundary.
import { generator, clamp } from './mask.mjs';
const mask = generator(import.meta.url, '2026-12-28');
const tones = {
  brass: [
    '37223b 7e3827 d28432 ffd06b',
    '151c3a 123e65 217c88 43dfd0',
    '25152d 47324b 7c5262 b0836b',
    'e87216 ffaa2b ffd868 fff6bb',
  ],
  seed: [
    '5e2416 b54c21 f59117 ffd850',
    '163039 14644a 39a832 8cea42',
    '142e31 195041 2f7656 5eb679',
    'a4a827 cdea42 e0ff81 ffffee',
  ],
  tide: [
    '0e1645 183a92 2263b7 2aa7ec',
    '1c5790 23aed1 44dfeb 90ffff',
    '110e39 211354 351e75 6c47a1',
    '526bc7 94aaf2 e0f5fe ffffff',
  ],
  ember: [
    '71132c b41417 ee3715 ff7733',
    '48203e 843029 c58229 ffc045',
    '311739 50183a 802747 b53a50',
    'ff7f18 ffc639 fff377 ffffd3',
  ],
  ice: [
    '322984 5242bc 648ae7 b2cbff',
    '123879 268acf 41deff aeffff',
    '10194d 23327d 4e50be 907cf0',
    '506ac9 97cdf7 cdf7ff f9ffff',
  ],
  void: [
    '231432 965127 df944b ffdf8e',
    '231052 5a26a1 8d43f5 ca85ff',
    '0c0821 170d36 231551 3f2462',
    'ca368e f870a7 ff92df fff3fa',
  ],
};
for (const [name, bands] of Object.entries(tones)) {
  const palette = bands.map((row) =>
    row.split(' ').map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)),
  );
  mask('seek_' + name, 'Four cel materials for the ' + name + ' courier', () => 1, {
    side: 128,
    samples: 1,
    palette: (_, u, v) =>
      palette[Math.min(3, Math.floor(4 * v))][u < 0.36 ? 0 : u < 0.55 ? 1 : u < 0.77 ? 2 : 3],
  });
}

// Airfoil motes, spray and the two metal flashes have different silhouettes.
const { abs, sin, cos, atan2, hypot, sqrt } = Math;
mask(
  'seek_leaf',
  'Tapered maple key with a central vein',
  (x, y) => {
    const d = x + 0.072 * sin(4 * y),
      w = 0.445 * (1 - y * y) * (0.87 - 0.22 * y);
    return [abs(d) < w ? 1 : 0, abs(d) < 0.044 ? 0.99 : d < 0 ? 0.71 : 0.46];
  },
  { side: 96, samples: 4 },
);
mask(
  'seek_plume',
  'Swept feather with three cuts on the trailing side',
  (x, y) => {
    const q = x - 0.15 * sin(y * 2.5),
      r = abs(q),
      w = 0.309 * (1 - y * y);
    if (r > w || (q > 0.037 && cos(26 * y - 14 * q) > 0.63 && y < 0.39)) return 0;
    return [1, r < 0.032 ? 1 : q > 0 ? 0.54 : 0.78];
  },
  { side: 96, samples: 4 },
);
mask(
  'seek_drop',
  'Teardrop with a hard crescent reflection',
  (x, y) => {
    const w = 0.57 * sqrt(clamp(1 - y * y)) * (0.76 + 0.57 * y);
    return [abs(x) < w ? 1 : 0, hypot(x + 0.205, y - 0.23) < 0.106 ? 1 : x < 0.15 ? 0.77 : 0.42];
  },
  { side: 96, samples: 4 },
);
mask(
  'seek_gear',
  'Exposed brass gear with eight teeth and three cutouts',
  (x, y) => {
    const r = hypot(x, y),
      a = atan2(y, x);
    const hole = hypot(x - 0.44, y) < 0.136 || hypot(x + 0.22, abs(y) - 0.381) < 0.136;
    if (hole || r < 0.22 || r > (cos(8 * a) > 0.38 ? 0.97 : 0.727)) return 0;
    return [1, r < 0.276 || r > 0.704 ? 1 : 0.72];
  },
  { side: 128, samples: 4 },
);
mask(
  'seek_flare',
  'Cut four-ray gleam with tapered points',
  (x, y) => {
    const d = abs(x) + abs(y) + 8 * abs(x * y);
    return [d < 0.99 ? 1 : 0, d < 0.49 ? 1 : 0.74];
  },
  { side: 96, samples: 4 },
);
mask(
  'seek_lens',
  'Three interrupted arcs with brilliants in the gaps',
  (x, y) => {
    const a = atan2(y, x),
      r = hypot(x, y),
      u = cos(3 * a);
    if (u > 0.964 && abs(r - 0.78) < 0.082 - (1 - u) * 2.4) return 1;
    if (u > 0.84) return 0;
    return abs(r - 0.82) < 0.024 || (abs(r - 0.687) < 0.018 && u < -0.42) ? 1 : 0;
  },
  { side: 160, samples: 4 },
);
