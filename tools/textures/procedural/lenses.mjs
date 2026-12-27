// Screen-space material layers in the camera rig. Procedural masks at
// the edge of the field leave the central view clear for navigation.
// node tools/textures/procedural/lenses.mjs [--check]
import { generator, clamp, noise, hash, turbulence, segment, smooth, bell, sdBox } from './mask.mjs';
const mask = generator(import.meta.url);
const { abs, sin, cos, hypot, min, max, atan2, PI, sqrt, floor } = Math;
const tau = PI * 2;
const line = (d, w) => bell(d / w);
const edge = (x, y) => smooth(0.989, 0.843, max(abs(x), abs(y)));
const atlas = { cols: 4, rows: 4, side: 172, samples: 2 };

mask(
  'lens_wound',
  'A soft bruise and thin capillaries at the edge of the view',
  (x, y) => {
    const n = turbulence(x * 5.31, y * 4.8);
    const r = hypot(x, y) - 0.23 * n;
    const a = atan2(y, x);
    const vessel = sin(31 * a + 8 * n + 1.3 * sin(9 * a + 3 * r));
    const tiny = abs(sin(63 * a - r * 7 + n * 22));
    const branches = line(vessel, 0.069) + 0.63 * line(tiny, 0.144) * line(vessel, 0.847);
    const soft = smooth(0.36, 0.934, r);
    const shades = clamp(soft * (1.041 - 0.675 * n) + branches * smooth(0.361, 0.791, r) * 0.823);
    return [edge(x, y) * shades, 0.59 + 0.31 * n + 0.292 * branches];
  },
  { side: 448 },
);
mask('lens_pulse', 'Two heartbeat shoulders over faint corner bruises', (x, y) => {
  const r = hypot(x * 0.754, y);
  const d = sdBox(x, y, 0.827, 0.833, 0.392);
  const dots = hash(floor((x + 1) * 70), floor((y + 1) * 69));
  return [
    edge(x, y) * clamp(0.843 * line(d + 0.071, 0.183) * smooth(0.394, 0.961, r) + 0.061 * dots * line(d, 0.268)),
    0.623 + 0.362 * line(d + 0.128, 0.089),
  ];
});
mask(
  'lens_heat',
  'Moving heat ripples around the frame',
  (x, y, i) => {
    const a = (tau * i) / 16;
    const f = turbulence(6 * x + 0.362 * cos(a), 11 * y + 0.42 * sin(a));
    const r = hypot(x, y + 0.11 * (0.46 - f));
    const sparks = 0.426 * line(sin(3 * x + 33 * y + f * 6 + 2 * a), 0.286);
    return [edge(x, y) * smooth(0.374, 1.03, r) * clamp(0.299 + 0.665 * f + sparks), clamp(0.491 + 0.699 * f)];
  },
  atlas,
);
mask(
  'lens_toxin',
  'A rolling fringe of smoky fluid, heavier at the bottom',
  (x, y, i) => {
    const a = (tau * i) / 16;
    const p = turbulence(4.61 * x + 0.369 * sin(a), 6.17 * y + 0.37 * cos(a));
    const q = turbulence(8.1 * x - 0.321 * cos(a), 6.332 * y + 0.232 * sin(a));
    const f = 0.34 * (p + q);
    const d = sdBox(x, y + 0.151, 0.831, 0.96, 0.39) + f - 0.23;
    const froth = line(f - 0.432, 0.036) + 0.52 * line(f - 0.302, 0.014);
    return [
      edge(x, y) * smooth(-0.439, 0.13, d) * clamp(0.158 + f * 1.314 + 0.511 * froth),
      clamp(f * 1.836 + 0.357 * froth),
    ];
  },
  atlas,
);
mask(
  'lens_turn',
  'Three filaments of light twisting through two counter-rotating arcs',
  (x, y, k) => {
    const t = (tau * k) / 16,
      r = hypot(x, y),
      u = atan2(y, x);
    const a = 3 * u - t + 3.475 * r;
    const b = 2 * u + t - 2.71 * r;
    const sweep = line(r - 0.686 - 0.114 * sin(a), 0.104) * (0.5 + 0.5 * cos(a));
    const inside = line(r - 0.571 - 0.091 * sin(b), 0.029) * (0.5 + 0.5 * cos(b));
    const edgeLine = line(r - 0.832 - 0.069 * cos(a), 0.019) * (0.5 + 0.5 * sin(a));
    const haze = sqrt(clamp(sweep + inside));
    return [
      edge(x, y) * clamp(sweep + 0.683 * inside + edgeLine + 0.146 * haze),
      0.447 + 0.537 * max(inside, edgeLine) + 0.404 * sweep,
    ];
  },
  atlas,
);
mask(
  'lens_static',
  'Intermittent scanline interference with sparse blocks of broken colour',
  (x, y, i) => {
    const row = floor((y + 1) * 97);
    const column = floor((x + 1) * 132);
    const n = hash(column, row, i + 43);
    const step = hash(floor(y * 8), i + 61);
    const burst = hash(floor(x * 6), floor(y * 32), i + 97);
    const flick = hash(floor((y + 1) * 11), 19, i + 133);
    const gain = smooth(0.227, 1.164, hypot(x, y));
    const quiet = step > 0.8 && burst > 0.88;
    const strip = row % 3 === 0 ? 0.168 : 0.026;
    const a = clamp(
      (0.112 + gain * 0.571) * (strip + 0.331 * n + (quiet ? 0.91 : 0) + (flick > 0.944 ? 0.562 : 0)),
    );
    return [
      Math.round(16 * a * edge(x, y)) / 16,
      Math.round(8 * clamp(0.048 + 0.697 * n + 0.561 * (quiet ? 1 : 0))) / 8,
    ];
  },
  { cols: 4, rows: 4, side: 160, samples: 1 },
);
mask(
  'lens_drop',
  'Uneven convex lens with one cool rim and a tapering gravity streak',
  (x, y) => {
    const v = y - 0.349,
      k = x + 0.061 * sin(y * 7.31);
    const r = hypot(k / 0.309, v / 0.399),
      a = atan2(v, k);
    const trail = smooth(-0.973, -0.56, y) * smooth(0.35, -0.19, y) * line(k, 0.039 + 0.044 * (1 + cos(y * 9)));
    const glint = line(r - 0.778, 0.14) * line(a + 2.33, 0.614);
    const shade = clamp(0.43 + 0.32 * cos(2 * a - 0.42) + 0.514 * glint);
    const core = 0.182 * smooth(1.07, 0.856, r);
    return [clamp(core + 0.694 * line(r - 0.891, 0.143) + glint + 0.573 * trail), shade];
  },
  { side: 160 },
);
const splashes = [
  [0.642, -0.344, 0.303],
  [0.46, -0.247, 0.149],
  [0.869, 0.066, 0.187],
  [-0.571, 0.497, 0.341],
  [-0.841, 0.093, 0.159],
  [-0.731, 0.798, 0.13],
  [0.158, 0.271, 0.073],
  [0.193, -0.636, 0.083],
  [-0.314, -0.137, 0.045],
];
mask(
  'lens_ink',
  'Oblique wet impact with two advancing drips and fine satellite spots',
  (x, y, i) => {
    const t = i / 15;
    const rough = turbulence(19.483 * x, 20.657 * y);
    let score = 0;
    for (let j = 0; j < splashes.length; j++) {
      const [u, v, r] = splashes[j],
        a = atan2(y - v, x - u);
      const tip = (0.5 + 0.5 * sin(13 * a + 4 * rough + j)) ** 8;
      const d = hypot((x - u) * 1.113, y - v);
      const boundary = r * (0.747 + 0.49 * rough + 0.378 * tip);
      score = max(score, smooth(boundary + 0.008, boundary - 0.012, d));
      if (j === 0 || j === 3 || j === 1) {
        const yy = Math.max(0, y - v);
        const h = t * (j === 0 ? 1.068 : j === 3 ? 0.46 : 0.799);
        const width = 0.016 + 0.027 * line(yy - h, 0.073);
        const along = abs(x - u - 0.112 * sin(j * 48) - 0.012 * sin(13 * yy + j));
        score = max(
          score,
          smooth(width + 0.005, width - 0.006, along) *
            smooth(h + 0.016, h - 0.031, yy) *
            smooth(-0.011, 0.013, y - v),
        );
      }
    }
    const shine = clamp(0.286 + 0.226 * rough + 0.53 * line(score - 0.807, 0.179));
    return [edge(x, y) * score, shine];
  },
  atlas,
);
const cracks = [];
function cut(x, y, a, r, n, branch) {
  let u = x,
    v = y;
  for (let j = 0; j < n; j++) {
    const b = a + 0.471 * (hash(j, cracks.length, branch + 137) - 0.514);
    const q = u + (cos(b) * r) / n,
      w = v + (sin(b) * r) / n;
    cracks.push([u, v, q, w, branch]);
    if (!branch && j === 3) cut(q, w, b + 0.64, 0.39, 4, 1);
    u = q;
    v = w;
  }
}
for (const [a, r] of [
  [0.086, 0.41],
  [0.931, 0.636],
  [1.673, 1.279],
  [2.26, 0.773],
  [2.673, 1.442],
  [3.117, 0.871],
  [3.732, 0.627],
  [4.17, 0.372],
  [5.216, 0.496],
])
  cut(0.531, -0.389, a, r, 7, 0);
mask(
  'lens_fracture',
  'Fine silvered glass edges on a branched network around an impact',
  (x, y) => {
    let d = 1;
    for (const [a, b, c, e, bud] of cracks) {
      if (x < min(a, c) - 0.027 || x > max(a, c) + 0.027 || y < min(b, e) - 0.027 || y > max(b, e) + 0.027)
        continue;
      d = min(d, segment(x, y, a, b, c, e) + bud * 0.002);
    }
    const r = hypot(x - 0.531, y + 0.389);
    const ray = line(d, 0.0067),
      shard = line(d - 0.011, 0.004);
    return [
      edge(x, y) * clamp(ray + 0.383 * shard + 0.657 * line(r, 0.061)),
      clamp(0.763 + ray * 0.319 - 0.67 * shard),
    ];
  },
  { side: 640, samples: 2 },
);
