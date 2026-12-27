// node tools/textures/procedural/optics.mjs [--check]
import { generator, smooth, bell, noise, turbulence, length, sdBox, segment } from './mask.mjs';
const mask = generator(import.meta.url);
const film = (x, y) => 0.35 + 0.65 * turbulence(x * 6, y * 6);
const stripe = (n) => 0.5 + 0.5 * Math.sin(n);
const edge = (d, r) => bell(d / r);
const screen = (x, y, d) => {
  const i = film(x, y);
  const glint = stripe(x * 6.2 - y * 8.3 + 1.2 * i);
  const edges = edge(d, 0.008) + 0.43 * edge(d, 0.032) + 0.2 * edge(d, 0.091);
  const fill = (0.07 + 0.2 * glint + 0.33 * i + 0.2 * stripe(y * 374)) * smooth(0.009, -0.014, d);
  const a = fill + edges;
  return [a, 0.37 + 0.36 * (glint + i * 0.6) + edges * 0.53];
};
mask(
  'optic_panel',
  'Segmented plasma window with two independently shaded rails',
  (x, y) => {
    const d = sdBox(x, y, 0.626, 0.866, 0.04);
    const [a, l] = screen(x, y, d);
    const u = Math.abs(x),
      v = Math.abs(y);
    const rails = Math.max(edge(u - 0.697, 0.01), 0.38 * edge(u - 0.728, 0.009)) * smooth(0.854, 0.84, v);
    const vents = edge(u - 0.673, 0.018) * smooth(0.82, 0.81, v) * smooth(0.1, 0.27, Math.cos(68 * y)) * 0.72;
    return [a * 0.73 + rails + vents, l + rails + vents];
  },
  { side: 384 },
);
mask(
  'optic_guard',
  'Convex clipped shield with a laminated edge and interference fringes',
  (x, y) => {
    const u = Math.abs(x);
    const d = Math.max(
      sdBox(x, y + 0.03, 0.7, 0.777, 0.08),
      u * 0.81 + y * 0.585 - 0.602,
      0.76 * u - 0.65 * y - 0.76,
    );
    const [a, l] = screen(x, y, d);
    const line = edge(d + 0.064, 0.008) * smooth(0.22, 0.29, u);
    const grain = edge(y - 0.22 + u * 0.51, 0.012) * smooth(-0.08, -0.11, d);
    return [a + line * 0.62 + grain * 0.55, l + line + grain];
  },
  { side: 384 },
);
mask(
  'optic_sweep',
  'Cross section through a shell of charged air for a travelling scan line',
  (x, y) => {
    const u = Math.abs(x),
      f = noise(18 * x, 7 * y);
    const r = smooth(0.97, 0.71, u);
    const edgeFlash = bell((u - 0.805) / 0.062);
    const h = (y + 0.036 * Math.cos(x * 3.25) - f * 0.018) / (1.2 - u * 0.4);
    return [
      r * (0.82 * bell(h * 72) + 0.41 * bell(h * 17) + 0.12 * bell(h * 6)) + edgeFlash * bell(y * 9),
      0.6 + f * 0.8 + 0.34 * bell(h * 42),
    ];
  },
  { side: 256 },
);
mask(
  'optic_beacon',
  'Turntable scan of a surveying drone with signal loss, sixteen poses',
  (x, y, k) => {
    const t = (k * Math.PI) / 8,
      drop = noise(2 * k, Math.floor(y * 48));
    const scan = 0.45 + 0.55 * stripe(y * 228);
    x += drop > 0.94 ? 0.068 : 0;
    y += Math.cos(t * 2) * 0.033;
    const hull = sdBox(x, y, 0.165, 0.162, 0.056);
    let d = Math.min(hull, sdBox(x, y + 0.165, 0.072, 0.044, 0.022), length(x, y - 0.11) - 0.094);
    let v = 0.44 + 0.35 * stripe(x * 17 + t);
    for (let i = 0; i < 4; i++) {
      const a = t + (i * Math.PI) / 2,
        px = 0.61 * Math.cos(a),
        py = 0.34 * Math.sin(a) - 0.086;
      const link = segment(x, y, 0, 0, px, py) - 0.024;
      const blade = Math.abs(length(x - px, (y - py) * 2.9) - 0.247) - 0.012;
      const hub = sdBox(x - px, y - py, 0.05, 0.074, 0.022);
      d = Math.min(d, link, blade, hub);
      if (hub < 0 || blade < 0.018) v = 1;
    }
    const border = bell(d * 52);
    return [(smooth(0.012, -0.008, d) * 0.76 + border * 0.54) * scan * (drop > 0.98 ? 0.2 : 1), v + border * 0.58];
  },
  { side: 192, cols: 4, rows: 4 },
);
mask('optic_lens', 'A diffraction spike with weak ghosts and a hot centre', (x, y) => {
  const r = length(x, y),
    d = Math.abs(y);
  return [
    smooth(0.98, 0.54, r) *
      (0.4 * bell(d * 45) * bell(x * 2) + 0.69 * bell(120 * d) + bell(12 * r) + 0.21 * bell(r * 3.6)),
    0.68 + 0.44 * bell(r * 3.95),
  ];
});
