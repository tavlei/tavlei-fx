// node tools/textures/procedural/impacts.mjs [--check]
// Coverage and local reflectance are separate. One tinted mark carries both
// the dark cavity and the directional reflection off the opposite lip.
import { generator, noise, hash, turbulence, smooth, bell, length, segment, clamp } from './mask.mjs';
const mask = generator(import.meta.url);
const { sin, cos, atan2, abs, max, min, PI } = Math;
const TAU = 2 * PI,
  g = (x, r) => bell(x / r);
function crater(x, y, k) {
  const radius = length(x, y),
    t = atan2(y, x),
    fine = noise(x * 58, y * 58, k),
    f = turbulence(x * 5, y * 5, k);
  const a = turbulence(cos(t) * 7, sin(t) * 7, k + 42);
  const edge = radius - 0.44 + 0.35 * (a - 0.5) + 0.09 * (f - 0.5) + 0.037 * (fine - 0.5);
  const lip = g(edge, 0.066 + 0.063 * a),
    flake = smooth(0.6, 0.78, noise(x * 34, y * 34)) * smooth(0.8, 0.45, radius);
  const coverage = max(smooth(0.13, -0.04, edge), lip, flake) * smooth(0.93, 0.74, radius);
  const light = 0.14 + 0.27 * f + 0.23 * (fine - 0.4) + lip * (0.42 + 0.29 * sin(t + 0.67)) + 0.41 * flake;
  return [coverage, light];
}
mask('pit_chipped', 'Granular pit with a broken lip and directional illumination', (x, y) => crater(x, y, 83));
mask('pit_silt', 'Shallow indentation in loose aggregate with a displaced leading edge', (x, y) => {
  y *= 1.07;
  const r = length(x, y),
    f = turbulence(5 * x, 5 * y),
    grit = hash(Math.floor(x * 90), Math.floor(y * 90));
  const d = r - 0.35 + 0.14 * (f - 0.52) + 0.052 * (grit - 0.5);
  return [
    smooth(0.48, -0.03, d) * (0.79 + 0.25 * f + 0.25 * grit),
    0.29 + 0.26 * f + 0.47 * g(d, 0.13) * (0.56 - 0.51 * sin(atan2(y, x))) + 0.21 * (grit - 0.5),
  ];
});
mask('pit_metal', 'Shallow spall cavity with a specular bevel, brushed surface and cold centre', (x, y) => {
  const n = noise(x * 14, y * 12),
    t = atan2(y, x),
    f = turbulence(x * 7, y * 4),
    r = length(x, y) + 0.096 * (f - 0.54) + 0.026 * (n - 0.5);
  const ring = g(r - 0.43, 0.078),
    glint = g(r - 0.451, 0.016) * (0.41 + 0.58 * cos(2 * t - 0.73));
  return [
    max(smooth(0.54, 0.41, r), 0.34 * g(r - 0.38, 0.22)) * smooth(0.92, 0.68, r),
    0.08 + 0.17 * f + ring * (0.42 + 0.27 * cos(t + 1)) + 0.13 * noise(21 * x, 124 * y) + glint,
  ];
});
mask('pit_grain', 'A ragged opening with broken fibres following the wood grain', (x, y) => {
  const u = x + 0.035 * sin(y * 8),
    v = abs(y),
    f = turbulence(u * 15, y * 3),
    strip = noise(u * 43, 7);
  const edge = length(1.26 * x, 0.71 * y) - 0.35 + 0.31 * (f - 0.54) + 0.22 * (strip - 0.5);
  const slit = g(u * 0.97, 0.38) * g(v, 0.79) * smooth(0.7, 0.92, strip);
  return [
    max(smooth(0.03, -0.05, edge), slit) * smooth(0.93, 0.79, length(x, y)),
    0.1 + 0.33 * f + max(0.38 * slit, 0.62 * g(edge, 0.072)) + 0.16 * strip,
  ];
});
mask('pit_thread', 'Cut textile in a diagonal weave with a pulled seam and loose threads', (x, y) => {
  const t = atan2(y, x),
    r = length(x, y);
  const rough = hash(Math.floor((x + y) * 52), Math.floor((x - y) * 52)),
    zig = cos(2 * t + 1.3);
  const yarn = (cos((x + y) * 221) * sin((x - y) * 221) + 1) * 0.5;
  const d = r - 0.37 - 0.153 * zig + 0.09 * (rough - 0.5) + 0.054 * sin(t * 11);
  const seam = segment(x, y, -0.64, 0.53, 0.65, -0.41) + 0.06 * noise(51 * x, 33 * y);
  return [
    max(smooth(0.092, -0.025, d), smooth(0.074, 0.02, seam)),
    0.095 + 0.61 * g(d, 0.06) * (0.3 + 0.9 * yarn) + 0.25 * rough,
  ];
});
mask('pit_splash', 'Wet crown imprint with a dozen satellite drops and specular rim', (x, y) => {
  let edge = length(x, y) - 0.39 + 0.24 * (turbulence(6 * x, 6 * y) - 0.5);
  for (let j = 0; j < 14; j++) {
    const t = j * 2.4,
      r = 0.56 + 0.27 * hash(j, 3),
      u = cos(t) * r,
      v = sin(t) * r;
    const d = length(x - u, y - v) - 0.025 - 0.045 * hash(j, 4);
    edge = min(edge, d, segment(x, y, 0.36 * u, 0.36 * v, 0.78 * u, 0.78 * v) - 0.023 - 0.024 * hash(j, 7));
  }
  return [
    smooth(0.018, -0.008, edge),
    0.29 + 0.24 * turbulence(7 * x, 7 * y) + g(edge + 0.015, 0.018) * (0.36 + 0.25 * sin(7 * x + 2 * y)),
  ];
});
const fissures = [];
for (let j = 0; j < 11; j++) {
  let t = (TAU * (j + hash(j, 4) * 0.78)) / 11,
    x = 0,
    y = 0;
  const n = 5 + Math.floor(hash(j, 23) * 6);
  for (let i = 0; i < n; i++) {
    const angle = t + 0.68 * (hash(j, i + 3) - 0.5),
      dx = cos(angle) * 0.086,
      dy = sin(angle) * 0.086;
    fissures.push([x, y, x + dx, y + dy, 0.013 - (0.007 * i) / n]);
    if (i > 1 && i % 3 === 1) fissures.push([x, y, x + 0.9 * dx - dy, y + 0.9 * dy + dx, 0.005]);
    x += dx;
    y += dy;
  }
}
mask(
  'pit_star',
  'Broken glass with branching radial cracks and a crushed centre',
  (x, y) => {
    let d = 10;
    for (const [x0, y0, x1, y1, w] of fissures) {
      if (x < min(x0, x1) - 0.06 || x > max(x0, x1) + 0.06 || y < min(y0, y1) - 0.06 || y > max(y0, y1) + 0.06)
        continue;
      d = min(d, segment(x, y, x0, y0, x1, y1) / w);
    }
    const pit = g(length(x, y), 0.16),
      grain = hash(Math.floor(x * 74), Math.floor(y * 74));
    return [max(0.9 * pit, smooth(2.1, 0.12, d) * 0.98), 0.29 + 0.38 * grain + 0.37 * g(d, 0.81) + 0.21 * pit];
  },
  { side: 384 },
);
const atlas = { side: 96, cols: 4, rows: 4 };
mask(
  'facet_chips',
  'Sixteen reflective crystal splinters with bevelled faces',
  (x, y, k) => {
    const a = 0.17 + 0.52 * hash(k, 9),
      u = x + 0.24 * y,
      v = abs(y),
      left = u / a + 0.89 - v * 0.89,
      right = 0.55 - u / a - 0.64 * y;
    const inside = min(left, right, 0.74 - v, 0.73 - 0.55 * y - 0.45 * u);
    const glint = g(inside, 0.049),
      cut = 0.98 * clamp(0.5 + (u + 0.13 * y) * 60);
    return [
      smooth(-0.02, 0.017, inside),
      0.27 + 0.38 * cut + 0.27 * hash(k, 5) + glint * 0.62 + 0.28 * g(u + 0.13 * y, 0.028),
    ];
  },
  atlas,
);
mask(
  'spall_chips',
  'Sixteen uneven wood splinters with longitudinal grain',
  (x, y, k) => {
    const width = 0.085 + 0.25 * hash(k, 9),
      u = x + 0.18 * y + 0.061 * (noise(28 * y, 7, k) - 0.5);
    const d = max(
      abs(u) - width * (1 - y * y * 0.76),
      abs(y) + 0.26 * u + 0.21 * hash(Math.floor(u * 33), k) - 0.84,
    );
    return [
      smooth(0.017, -0.017, d),
      0.43 + 0.44 * noise(45 * u, 1.87 * y, k) + 0.23 * g(u + width * 0.64, 0.047),
    ];
  },
  atlas,
);
