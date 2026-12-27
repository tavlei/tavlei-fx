// Engraved circles and illuminated characters for the casting studies.
// node tools/textures/procedural/scribe.mjs [--check]
import { generator, noise, bell, clamp, smooth, segment, turbulence } from './mask.mjs';
const mask = generator(import.meta.url);
const { PI, atan2, hypot, abs, max, min, sin, cos } = Math,
  tau = 2 * PI;
const d = (x, w) => bell(x / w);
function spoke(r, a, n, inner, outer, thick) {
  const phi = a - (Math.round((a * n) / tau) * tau) / n;
  return d(segment(r * cos(phi), r * sin(phi), inner, 0, outer, 0), thick);
}
function engraving(x, y) {
  const r = hypot(x, y),
    a = atan2(y, x);
  const scratch = turbulence(39 * x, 34 * y);
  const body = d(r - 0.706, 0.006) + d(r - 0.732, 0.0028) + d(r - 0.862, 0.0051) + d(r - 0.905, 0.007);
  const ticks = spoke(r, a, 48, 0.82, 0.856, 0.006) + spoke(r, a, 12, 0.75, 0.895, 0.009);
  const constellation =
    d(r - 0.42, 0.004) + spoke(r, a, 6, 0.41, 0.69, 0.005) + spoke(r, a, 6, 0.605, 0.685, 0.02);
  const star = abs(cos(3 * a)) > 0.65 ? 0 : d(r - 0.775, 0.008);
  const chord = d(abs(r * cos(a - (Math.round((a * 3) / PI) * PI) / 3)) - 0.598, 0.004) * smooth(0.71, 0.688, r);
  const rune = max(body, ticks, constellation, star, chord);
  return [clamp(rune + 0.17 * d(r - 0.83, 0.127) + 0.095 * d(r - 0.408, 0.056)), 0.46 + 0.65 * scratch];
}
mask('scribe_circle', 'Etched brass alignment wheel, twelve divisions, stellar rule and radial comb', engraving, {
  side: 512,
});

const glyphs = Array.from({ length: 16 }, (_, i) => {
  const k = i % 3 === 0 ? 0.27 : 0;
  const strokes = [[k, -0.653, -k, 0.65]];
  const edge = i % 2 === 0 ? 1 : -1;
  strokes.push([0, -0.57, 0.484 * edge, -0.032], [0.484 * edge, -0.032, 0, 0.29]);
  if (i % 4 < 2) strokes.push([-0.33, 0.47, 0.38, 0.47]);
  if (i % 4 === 1 || i % 3 === 1) strokes.push([0, 0.102, -0.536 * edge, -0.343]);
  if (i % 4 === 3) strokes.push([-0.45, 0.67, 0.417, -0.37], [0.195, -0.64, -0.4, 0.25]);
  if (i % 5 === 0) strokes.push([-0.462, -0.131, 0.459, 0.363]);
  return strokes;
});
mask(
  'scribe_type',
  'Sixteen distinct illuminated pen marks on a four by four sheet',
  (x, y, i) => {
    const p = glyphs[i].map(([a, b, c, e]) => segment(x, y, a, b, c, e));
    const f = turbulence(7 * x, 9 * y),
      w = 0.031 + 0.018 * (0.5 + 0.5 * sin(y * 17 + i)) + 0.026 * f;
    const n = min(...p) + 0.018 * (noise(17 * x, 39 * y) - 0.5);
    const cut = i % 3 === 0 ? d(hypot(x + 0.353, y + 0.55) - 0.104, 0.036) : 0;
    return [clamp(d(n, w) * 1.42 + 0.24 * d(n, w * 2.68) + cut), 0.67 + 0.45 * f];
  },
  { side: 96, cols: 4, rows: 4 },
);

mask('scribe_fiber', 'Warped silk filaments, packed along a stretched ribbon', (x, y) => {
  const a = turbulence(13 * x, 2.7 * y);
  const u = x + 0.19 * (a - 0.5) + 0.085 * sin(y * 4);
  const b = turbulence(46 * u, 3.2 * y);
  const v =
    (0.37 * d(u, 0.53) + 0.86 * d(u, 0.098) + 0.38 * (d(u - 0.32, 0.045) + d(u + 0.288, 0.034))) *
    (0.21 + 1.24 * b);
  return [v * smooth(1, 0.54, abs(y)), 0.71 + 0.46 * a];
});
mask(
  'scribe_halo',
  'Scattering through fine dust around the source, with curled edges and a warm centre',
  (x, y) => {
    const a = turbulence(3.18 * x, 3.31 * y, 4),
      b = turbulence(5.2 * x + 3 * a, 6.7 * y - a, 17);
    const r = hypot(x + 0.041 * (a - 0.5), y + 0.061 * (b - 0.5));
    const f = smooth(0.941, 0.177, r + 0.29 * (b - 0.515));
    const veil = 0.39 + 0.63 * a + 0.148 * b;
    return [f * veil, clamp(0.44 + 0.41 * b + 0.2 * d(r - 0.291, 0.143) + 0.24 * d(r, 0.421))];
  },
);
mask('scribe_globe', 'Glass sphere with double internal caustic, reflected window and marbled rim', (x, y) => {
  const r = hypot(x, y) / 0.886;
  const z = Math.sqrt(max(0, 1 - r * r));
  const a = turbulence(x * 5 + z * 4, y * 6 + z * 3);
  const caustic = d(r - 0.88 + 0.14 * y - 0.042 * a, 0.034) + 0.54 * d(r - 0.966, 0.015);
  const reflection = d(hypot((x + 0.368) * 0.66, (y + 0.533) * 1.32), 0.13);
  const l = clamp(0.11 + 0.28 * a + 0.69 * caustic + reflection + 0.44 * d(r - 0.69, 0.134) * max(0, y) + 0.1 * z);
  return [smooth(1.017, 0.977, r) * (0.62 + 0.37 * clamp(l + 0.23)), l];
});
mask('scribe_crescent', 'Glancing arc with a luminous hairline edge and dappled tail', (x, y) => {
  const r = hypot(x, y),
    a = atan2(y, x);
  const grain = turbulence(x * 13, y * 15);
  const tail = 0.5 + 0.5 * cos(a + 0.78);
  const l = 0.671 + 0.079 * cos(2 * a - 0.2) + 0.03 * (grain - 0.5);
  const v =
    (d(r - l, 0.023) + 0.73 * d(r - l + 0.067, tail * 0.104 + 0.004) + 0.37 * d(r - l - 0.079, 0.009)) * tail;
  return [clamp(v * (0.43 + grain)), 0.4 + 0.59 * tail];
});
