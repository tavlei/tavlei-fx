// Parametric glyphs. Each projection is one 16-frame, cyclic grey mask.
// Folded angular coordinates produce continuous spokes at the wrap seam.
// node tools/textures/procedural/seals.mjs [--check]
import { generator, clamp, smooth, bell, segment } from './mask.mjs';
const mask = generator(import.meta.url);
const { cos, sin, abs, atan2, hypot, max, min, PI, round, sqrt } = Math;
const tau = PI * 2;
const line = (v, w = 0.011) => bell(v / w);
const fold = (a, n) => a - (tau / n) * round((a * n) / tau);
const band = (r, c, w = 0.009) => line(r - c, w);
const cuts = (a, n, r, start, end, w = 0.012) =>
  line(r * fold(a, n), w) * smooth(start - 0.009, start, r) * smooth(end + 0.009, end, r);
const dot = (r, a, x, w = 0.033) => line(hypot(r * cos(a) - x, r * sin(a)), w);
function seal(id, kind, painter) {
  mask(
    'seal_' + id,
    kind,
    (x, y, i) => {
      const r = hypot(x, y);
      if (r > 0.986) return [0, 0];
      const a = atan2(y, x),
        t = (i * tau) / 16;
      const v = painter(r, a, t, x, y);
      const density = Math.round(clamp(v) * smooth(0.986, 0.932, r) * 127) / 127;
      return density > 0
        ? [density, Math.round(clamp(0.869 + 0.123 * cos(7 * r + t) + 0.109 * v) * 32) / 32]
        : [0, 0];
    },
    { cols: 4, rows: 4, side: 192, samples: 1 },
  );
}
// The smoke-glass base keeps pale inscriptions legible over daylight.
// A faint double rim and radial scoring leave the outer boundary soft.
mask('seal_enamel', 'Recessed glass support behind the moving tracery', (x, y) => {
  const r = hypot(x, y),
    a = atan2(y, x);
  const cover = smooth(0.968, 0.741, r) * (0.602 + 0.066 * cos(24 * r - 0.381) + 0.058 * sin(6 * a + 3 * r));
  const edge = band(r, 0.829, 0.017) + 0.499 * band(r, 0.866, 0.009);
  return [clamp(cover + edge * 0.49), clamp(0.846 + 0.131 * cos(a - 0.73) + 0.089 * cos(9 * r))];
});
seal('astral', 'Two concentric dials with eccentric stars and a tilted elliptical orbit', (r, a, t, x, y) => {
  const p = fold(a + t / 12, 12),
    q = fold(a - t / 5, 5);
  const orbit = hypot(1.71 * (x * 0.578 - y * 0.816), x * 0.816 + y * 0.578);
  return (
    band(r, 0.86) +
    cuts(p, 12, r, 0.713, 0.93, 0.017) +
    dot(r, p, 0.686, 0.039) +
    band(r, 0.612, 0.014) +
    band(orbit, 0.741, 0.016) +
    dot(r, q, 0.469, 0.047) +
    line(r - 0.408 - 0.076 * cos(5 * a - t)) +
    cuts(a + t / 60, 60, r, 0.796, 0.841, 0.009) +
    band(r, 0.18, 0.016) +
    dot(r, fold(a + t / 3, 3), 0.206, 0.064)
  );
});
seal('lotus', 'A water lily opening with two separated tiers of eight petals', (r, a, t) => {
  const q = fold(a + t / 8, 8),
    z = fold(a - t / 8 + PI / 8, 8);
  const lobe = (r, a, c, e) => line(hypot((r * cos(a) - c) * 1.94, r * sin(a) * e) - 0.559, 0.03);
  return (
    lobe(r, q, 0.564 + 0.044 * sin(t), 3.572) +
    0.686 * lobe(r, q, 0.479, 4.731) +
    lobe(r, z, 0.361 + 0.057 * cos(t), 5.321) +
    dot(r, q, 0.879, 0.038) +
    band(r, 0.101, 0.027) +
    band(r, 0.217)
  );
});
seal('bolt', 'A compass of six moving thunderheads with split arrow shafts', (r, a, t) => {
  const q = fold(a + t / 6, 6),
    x = r * cos(q),
    y = r * sin(q);
  const flash = min(
    segment(x, y, 0.14, 0, 0.524, -0.121),
    segment(x, y, 0.524, -0.121, 0.446, 0.084),
    segment(x, y, 0.446, 0.084, 0.881, 0.013),
  );
  const p = fold(a - t / 6, 6);
  return (
    line(flash, 0.024) +
    line(abs(y) + abs(x - 0.697) * 0.447 - 0.133, 0.014) * smooth(0.463, 0.531, x) +
    band(r, 0.93) +
    band(r, 0.61, 0.011) * smooth(0.23, 0.371, abs(q)) +
    dot(r, p, 0.333, 0.036) +
    band(r, 0.147, 0.017)
  );
});
seal('briar', 'A living woven ring with buds sprouting at the crossings', (r, a, t) => {
  const p = fold(a + t / 7, 7),
    q = fold(a - t / 7, 7);
  const vine = (v, R, w) => line(r - R - w * sin(v * 7), 0.019);
  return (
    vine(p, 0.679, 0.088) +
    vine(q, 0.679, -0.088) +
    band(r, 0.92) +
    dot(r, fold(a + (0.5 * tau) / 7 + t / 7, 7), 0.849, 0.059) +
    line(r - 0.284 - 0.162 * cos(7 * q), 0.014) +
    line(r - 0.301 - 0.199 * cos(7 * p)) +
    cuts(p, 7, r, 0.343, 0.583, 0.013)
  );
});
seal('iris', 'An almond eye opens inside a rotating ring of triangular teeth', (r, a, t, x, y) => {
  const h = 0.108 + 0.258 * (0.5 + 0.5 * cos(t));
  const arc = h * (1 - (x / 0.726) ** 2);
  const lids = line(abs(y) - arc, 0.022) * smooth(0.762, 0.716, abs(x));
  const inside = smooth(arc + 0.01, arc - 0.01, abs(y));
  const pupil = abs(x - 0.161 * sin(t));
  const teeth = 0.779 + 0.132 * (1 - (abs(fold(a + t / 18, 18)) * 18) / PI);
  return (
    lids +
    inside * (line(hypot(pupil, y) - 0.193, 0.023) + line(hypot(pupil * 1.93, y) - 0.077, 0.044)) +
    line(r - teeth, 0.021) +
    band(r, 0.72) +
    band(r, 0.917, 0.008) +
    cuts(a - t / 36, 36, r, 0.633, 0.692)
  );
});
seal('rime', 'Six crystalline axes with branching terminal facets and a breathing core', (r, a, t) => {
  const q = fold(a - t / 6, 6),
    x = r * cos(q),
    y = abs(r * sin(q));
  const forks = [0.411, 0.573, 0.733].reduce(
    (sum, R, i) => sum + line(segment(x, y, R, 0, R + 0.143, 0.191 - i * 0.028), 0.019),
    0,
  );
  return (
    cuts(q, 6, r, 0.121, 0.913, 0.024) +
    forks +
    line(y + 0.816 * abs(x - 0.321) - 0.179, 0.019) +
    band(r, 0.098 + 0.041 * cos(t), 0.016) +
    line(x - 0.59) * smooth(0.198, 0.297, y) +
    dot(r, q, 0.916, 0.039)
  );
});
seal('lace', 'Strings between pins sketch a gently rotating star net', (r, a, t) => {
  const q = fold(a + t / 11, 11),
    x = r * cos(q),
    y = r * sin(q);
  const k = 0.768 + 0.068 * cos(t);
  return (
    line(x * 0.629 + y * 0.781 - 0.382) +
    line(x * 0.629 - y * 0.781 - 0.382) +
    line(abs(y) + 0.424 * abs(x - 0.587) - 0.148, 0.013) +
    dot(r, q, 0.872, 0.046) +
    band(r, k, 0.013) +
    band(r, 0.281) +
    cuts(q, 11, r, 0.201, 0.31, 0.017)
  );
});
seal('tide', 'Three hooked waves turn around a small pearl and a counter current', (r, a, t) => {
  const p = fold(a + t / 3, 3),
    x = r * cos(p),
    y = r * sin(p);
  const crest = hypot(x - 0.39, y + 0.075);
  return (
    line(crest - 0.286, 0.024) * smooth(-0.026, 0.06, y + 0.312 - 0.46 * x) +
    line(crest - 0.152, 0.021) * smooth(-0.051, 0.046, 0.46 * x - y) +
    line(r - 0.632 - 0.134 * cos(3 * a + t), 0.023) +
    line(r - 0.751 - 0.136 * cos(3 * a + t + 0.43), 0.012) +
    dot(r, fold(a - t / 9, 9), 0.881, 0.038) +
    band(r, 0.105, 0.027)
  );
});
seal('solstice', 'A solar disk with broad spines, short rays and a second array of dots', (r, a, t) => {
  const p = fold(a - t / 12, 12),
    q = fold(a + t / 24, 24);
  const tooth = 0.899 - (0.318 * abs(p) * 12) / PI;
  return (
    band(r, 0.406, 0.026) +
    band(r, 0.318 + 0.024 * cos(t)) +
    line(r - tooth, 0.029) +
    cuts(p, 12, r, 0.501, 0.891, 0.018) +
    dot(r, q, 0.501, 0.032) +
    cuts(q, 24, r, 0.207, 0.287, 0.013) +
    band(r, 0.096, 0.021)
  );
});
seal('prism', 'Three nested diamond-shaped panes with drifting internal highlights', (r, a, t) => {
  const q = fold(a - t / 4, 4),
    x = r * cos(q),
    y = abs(r * sin(q));
  return (
    line(x + y - 0.886, 0.019) +
    line(x - 0.485, 0.018) +
    line(x + y - 0.381, 0.022) +
    line(y - 0.212, 0.012) * smooth(0.692, 0.536, x) +
    line(x + 0.347 * y - 0.704, 0.014) +
    dot(r, fold(a + t / 4, 4), 0.312, 0.049) +
    band(r, 0.157, 0.017)
  );
});
seal('moons', 'Six crescents bound to the edge of a narrow lunar orbit', (r, a, t) => {
  const q = fold(a - t / 6, 6),
    x = r * cos(q),
    y = r * sin(q);
  const outer = hypot(x - 0.623, y) - 0.235,
    cut = hypot(x - 0.552, y + 0.057) - 0.214;
  const moon = smooth(0.014, -0.009, outer) * smooth(-0.006, 0.015, cut);
  return (
    moon +
    line(outer) * 0.532 +
    band(r, 0.927) +
    band(r, 0.352, 0.02) +
    dot(r, fold(a + t / 12, 12), 0.274, 0.026) +
    cuts(q, 6, r, 0.148, 0.236, 0.018) +
    band(r, 0.106, 0.028)
  );
});
seal('hive', 'A flower of connected hexagonal cells with pulses on the outer nodes', (r, a, t) => {
  const q = fold(a + t / 6, 6),
    x = r * cos(q),
    y = abs(r * sin(q));
  const d = max(abs(x - 0.496), 0.5 * abs(x - 0.496) + 0.866 * y);
  return (
    line(d - 0.209, 0.022) +
    line(0.247 - x, 0.02) +
    line(0.186 - x, 0.011) +
    line(d - (0.111 + 0.042 * cos(t + q * 6)), 0.011) +
    dot(r, fold(a - t / 6, 6), 0.821, 0.048) +
    line(x - 0.774, 0.012)
  );
});
seal('pinion', 'A whorl of nine long separated feathers and short split barbs', (r, a, t) => {
  const q = fold(a - t / 9, 9),
    x = r * cos(q),
    y = r * sin(q);
  const m = x - 0.546,
    v = y + 0.152 * sin(m * 5 + 0.71);
  const feather = abs(v) + 0.296 * abs(m) - 0.112;
  const cut = smooth(0.12, 0.33, abs(sin(43 * m + 12 * v)));
  return (
    line(feather, 0.016) +
    smooth(0.01, -0.011, feather) * (0.652 * cut + line(v, 0.024)) +
    dot(r, fold(a + t / 9, 9), 0.149, 0.025) +
    band(r, 0.232) +
    band(r, 0.914)
  );
});
seal('braid', 'Interlaced triangular bands with circular weights on three corners', (r, a, t) => {
  const p = fold(a + t / 3, 3),
    q = fold(a - t / 3, 3);
  const x = r * cos(p),
    z = r * cos(q);
  return (
    line(x - 0.419, 0.017) +
    line(z - 0.459, 0.013) +
    line(0.226 - x, 0.014) +
    band(r, 0.621, 0.012) +
    dot(r, fold(a + t / 3 + PI / 3, 3), 0.807, 0.084) +
    dot(r, fold(a - t / 3, 3), 0.598, 0.049) +
    line(r - 0.148 - 0.078 * cos(3 * q), 0.014)
  );
});
seal('cogs', 'A toothed outer ring around two interlocking escapements', (r, a, t, x, y) => {
  const q = fold(a - t / 16, 16),
    k = abs(q);
  const v = 0.784 + 0.133 * smooth(0.128, 0.066, k);
  const wheel = (s, d) => {
    const p = atan2(y, x - s * 0.273),
      m = hypot(x - s * 0.273, y);
    return (
      line(m - 0.267 - 0.027 * cos(9 * p + d * t), 0.017) +
      band(m, 0.153, 0.011) +
      cuts(p + (d * t) / 9, 9, m, 0.066, 0.231, 0.015)
    );
  };
  return line(r - v, 0.023) + band(r, 0.696, 0.013) + dot(r, q, 0.616, 0.035) + wheel(1, 1) + wheel(-1, -1);
});
