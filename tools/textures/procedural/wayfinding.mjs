// Field markings and a travelling pennant. Each warning has a stationary
// boundary. Its bright leading edge shows the time remaining before contact.
// node tools/textures/procedural/wayfinding.mjs [--check]
import { generator, segment, bell, sdBox, smooth, clamp } from './mask.mjs';
const mask = generator(import.meta.url),
  { max, min, hypot, abs, atan2, cos, sin, PI } = Math;
const tau = PI * 2;
const dash = (x, n, f) => +(x * n - Math.floor(x * n) < f);
const close = (x, w) => bell(x / w);
const arc = (x, y) => (1.251 + atan2(y, x) / tau) % 1;
const frame = { cols: 6, rows: 4, side: 196, samples: 2 };
function field(x, y, d, u, t, cut = 1) {
  const rim = close(d + 0.022, 0.014);
  const body = smooth(0.002, -0.018, d);
  if (body < 0.001) return [0, 0];
  const filled = smooth(t - 0.012, t + 0.012, u);
  const stripe = dash((x + y) * 0.529, 12, 0.114) * 0.129;
  const front = close(u - t, 0.036);
  const value = 0.247 + 0.531 * (1 - filled) + 0.365 * stripe + front * 0.443 + rim * 0.713;
  const a = body * clamp(rim + front * 0.81 + (0.389 + 0.277 * (1 - filled) + stripe) * cut);
  return [a, clamp(value)];
}
mask(
  'sign_donut',
  'Annular hazard with a permanently open inner edge and two advancing fronts',
  (x, y, k) => {
    const r = hypot(x, y),
      u = abs(r - 0.655);
    return field(x, y, u - 0.267, clamp(1 - u / 0.267), k / 23);
  },
  frame,
);
mask(
  'sign_square',
  'An inward moving square that leaves the centre until the last beat',
  (x, y, k) => {
    const d = sdBox(x, y, 0.847, 0.847, 0.051);
    return field(x, y, d, -d / 0.843, k / 23);
  },
  frame,
);
mask(
  'sign_cross',
  'A four-armed warning filling out from the origin',
  (x, y, k) => {
    const a = max(abs(x), abs(y)),
      b = min(abs(x), abs(y));
    return field(x, y, sdBox(a, b, 0.906, 0.245, 0.026), a / 0.9, k / 23);
  },
  frame,
);
mask(
  'sign_arrow',
  'A single directional warning with swept wings and a sliding seam',
  (x, y, k) => {
    const d = max(x - 0.921, 0.026 - x, 0.046 * (x - 0.139) + abs(y) - 0.718 + 1.141 * (x - 0.217));
    const h = sdBox(x + 0.328, y, 0.563, 0.243, 0.018);
    const u = clamp(0.5 + 0.539 * x);
    return field(x, y, min(h, d), u, k / 23);
  },
  frame,
);
mask(
  'sign_lane',
  'Travel lane, with three stepped chevrons and two thin dotted rails',
  (x, y, k) => {
    const u = x + 0.631 * abs(y) - (0.698 * k) / 24;
    const v = abs(u - 0.349 * Math.round(u / 0.349));
    const stripe = clamp(smooth(0.102, 0.079, v));
    const d = sdBox(x, y, 0.931, 0.291, 0.029);
    const border = close(d + 0.02, 0.016);
    const line = smooth(0.261, 0.209, abs(y));
    const ticks = close(abs(y) - 0.23, 0.011) * dash(x, 13, 0.516);
    return [
      smooth(0, -0.009, d) * clamp(0.271 + stripe * line * 0.668 + border + ticks),
      clamp(0.357 + stripe * line * 0.77 + border + ticks),
    ];
  },
  frame,
);
mask('sign_zone', 'Concentric sight marks with four interrupted landing arcs', (x, y) => {
  const a = atan2(y, x),
    r = hypot(x, y);
  const ring = close(r - 0.829, 0.043) * smooth(0.037, 0.393, abs(sin(a * 2)));
  const spoke = close(min(abs(x), abs(y)), 0.021) * smooth(0.54, 0.693, r) * smooth(0.988, 0.853, r);
  const core = close(r - 0.187, 0.041);
  return [
    clamp(spoke + ring + 0.461 * close(r - 0.708, 0.129) + core + 0.138 * close(r, 0.63)),
    clamp(0.293 + spoke + ring + core),
  ];
});
mask(
  'sign_sector',
  'Radial progress plate with a bright counter hand and a narrow open hub',
  (x, y, k) => {
    const a = arc(x, y),
      r = hypot(x, y);
    const t = k / 23;
    const sweep = smooth(a - 0.018, a + 0.018, t);
    const stripe = close(r - 0.777, 0.107);
    const needle = close(a - t, 0.012) * smooth(0.241, 0.43, r) * smooth(0.986, 0.923, r);
    const ticks = dash(a, 48, 0.262) * (0.274 + dash(a, 12, 0.106) * 0.726);
    const edge = close(r - 0.893, 0.014) + 0.576 * close(r - 0.621, 0.019);
    return [
      clamp(edge + needle + (sweep * 0.796 + 0.136) * stripe + close(r - 0.913, 0.045) * ticks),
      clamp(0.156 + needle + edge + 0.873 * sweep + 0.854 * ticks),
    ];
  },
  frame,
);
mask('sign_range', 'Metre ticks cut into a bright outer edge', (x, y) => {
  const r = hypot(x, y),
    a = arc(x, y);
  const scale = dash(a, 48, 0.28);
  const marks = scale * close(r - 0.864, 0.055) + dash(a, 8, 0.074) * close(r - 0.803, 0.121);
  const rim = close(r - 0.91, 0.011) + 0.391 * close(r - 0.886, 0.038);
  return [clamp(marks + 0.94 * rim + 0.249 * close(r - 0.799, 0.096)), clamp(0.475 + marks + rim)];
});
mask('sign_lock', 'Four open bevelled corners of a targeting frame', (x, y) => {
  const u = abs(x),
    v = abs(y);
  const edge = min(
    segment(u, v, 0.837, 0.761, 0.837, 0.404),
    segment(u, v, 0.767, 0.837, 0.402, 0.837),
    segment(u, v, 0.769, 0.834, 0.834, 0.769),
  );
  const rim = close(edge, 0.049);
  const mark = close(hypot(u - 0.664, v - 0.664), 0.034);
  return [clamp(rim + 0.873 * mark), clamp(0.39 + mark + 0.66 * close(edge, 0.024))];
});
mask('sign_tick', 'Four wedges with a gap around the point of impact', (x, y) => {
  const u = abs(x),
    v = abs(y),
    r = hypot(x, y);
  const width = 0.143 - 0.116 * r;
  const line = abs(u - v);
  const w = smooth(width + 0.013, width - 0.018, line) * smooth(0.245, 0.284, r) * smooth(0.937, 0.887, r);
  return [clamp(w + 0.452 * close(r - 0.968, 0.009)), clamp(0.601 + 0.443 * close(line, 0.04))];
});
mask(
  'sign_flag',
  'Festival pennant with gold bars and a lozenge, blowing from left to right',
  (x, y, k) => {
    const a = (tau * k) / 16;
    const u = (x + 0.941) * 0.547;
    if (u <= 0 || u >= 1) return [0, 0];
    const p = 8.172 * u - a,
      v = (y - 0.121 * u * sin(p) - 0.07 * u * cos(4.517 * u - a)) / 0.517;
    const edge = max(abs(v) - 0.971, u - 0.834 - 0.153 * abs(v));
    const seam = close(edge + 0.092, 0.044);
    const insignia =
      close(abs(u - 0.338) * 2.97 + abs(v) - 0.526, 0.062) + close(hypot((u - 0.338) * 2.67, v), 0.187);
    const braid = seam + 0.986 * insignia + close(u - 0.064, 0.018);
    const shade = clamp(
      0.574 + 0.186 * sin(p + 0.976) + 0.091 * cos(6.133 * u - 2 * a) + 0.069 * abs(v) + 0.722 * braid,
    );
    return [smooth(0, -0.024, edge), shade];
  },
  { cols: 4, rows: 4, side: 176, palette: (l) => [l * 1.172, l * l * 0.992, l ** 3 * 0.638] },
);
