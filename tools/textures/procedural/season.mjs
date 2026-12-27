// Looping masks for drifting flocks, ceiling light and weather close to the ground.
// Work in image coordinates with the horizon at z=0, zenith toward negative z.
// node tools/textures/procedural/season.mjs [--check]
import { generator, clamp, smooth, segment, sdBox, bell, noise } from './mask.mjs';
const frame = generator(import.meta.url);
const { max, min, hypot, cos, sin, abs, atan2, PI, sqrt, exp, pow } = Math;
const tau = PI * 2;
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (i * tau) / n));
const line = (d, w = 0) => smooth(0.016, -0.016, d - w);
const border = (x, z) => smooth(0.995, 0.837, max(abs(x), abs(z)));
const gust = (name, desc, fn, side = 144) =>
  frame(
    'season_' + name,
    desc,
    (x, z, i) => {
      const time = (tau * i) / 16;
      const v = fn(x, z, time, i);
      const [alpha, value] = Array.isArray(v) ? v : [v, 1];
      const mask = border(x, z);
      return [clamp(alpha) * mask, value];
    },
    { cols: 4, rows: 4, samples: 1, side },
  );
const circle = (x, y, r) => line(hypot(x, y), r);
const turn = (x, y, a) => [x * cos(a) - y * sin(a), y * cos(a) + x * sin(a)];
const oval = (x, z, w, h) => line((hypot(x / w, z / h) - 1) * min(w, h));
const clouds = each(19, (i, a) => [
  0.676 * cos(a),
  0.139 * sin(5 * a) + 0.018 * cos(a * 8),
  0.216 + 0.124 * sin(i * 5.34) ** 2,
]);
gust(
  'cloud',
  'A wind-sheared cumulus bank with a downlit base and evolving turrets',
  (x, z, t) => {
    let d = 1;
    for (const [u, v, r] of clouds)
      d = min(d, hypot(x - u - 0.061 * cos(t + v * 11), z - v - 0.055 * sin(t + 7 * u)) - r);
    const f = noise(11 * x + 0.949 * sin(t), 12 * z + 0.816 * cos(t));
    const carve = d + 0.146 * (f - 0.489);
    return [
      smooth(0.059, -0.096, carve) * smooth(0.411, 0.129, z),
      clamp(0.883 - 0.869 * z - 0.271 * abs(f - 0.5) + carve * 0.417),
    ];
  },
  192,
);
gust('swallow', 'Distant fork-tailed swallow with a continuous upstroke and downstroke', (x, z, t) => {
  const s = sin(t),
    u = abs(x),
    span = 0.688 + 0.187 * cos(2 * t);
  const hinge = -0.419 * s;
  const wing = outside(u, z, span, hinge),
    body = oval(x, z - 0.027, 0.091, 0.268),
    tail = line(segment(u, z, 0.021, 0.211, 0.143, 0.417), 0.027);
  return [max(wing, body, tail), 0.713 + 0.219 * abs(s) + 0.077 * cos(17 * x + t)];
});
function outside(u, z, span, hinge) {
  return max(
    line(segment(u, z, 0.017, 0.027, 0.438, hinge), 0.087),
    line(segment(u, z, 0.438, hinge, span, hinge - 0.162 * cos(hinge * 4.023)), 0.054),
  );
}
gust('maple', 'A tumbling five-lobed leaf with a bent stem and flashing central vein', (x, z, t) => {
  const [u, v] = turn(x, z, t + 0.257 * sin(t));
  const h = v + 0.121;
  const y = h / (0.446 + 0.532 * abs(cos(t)));
  const a = atan2(u, -y),
    r = hypot(u, y);
  const edge = (0.514 + 0.201 * cos(5 * a) + 0.063 * cos(13 * a)) * (1 - 0.264 * max(0, y));
  const stem = segment(u, v, 0, 0.17, 0.159, 0.789);
  return [
    max(line(r, edge), line(stem, 0.037)),
    0.698 + 0.147 * cos(2 * t) + 0.221 * bell(u / 0.036) + 0.137 * bell((edge - r) / 0.061),
  ];
});
gust('plume', 'A white feather turns along its rachis. Split barbs have a darker root.', (x, z, t) => {
  const [u, v] = turn(x, z, 0.71 * sin(t));
  const b = (u - 0.128 * sin(2.349 * v)) / (0.426 + 0.517 * abs(cos(t)));
  const slit = 0.021 * sin(51 * v + 21 * abs(b));
  const vane = oval(b, v + 0.125, 0.253 + slit, 0.617);
  return [
    max(vane, oval(b, v - 0.167, 0.027, 0.687)),
    clamp(0.767 + (0.154 * slit) / 0.022 + 0.275 * bell(b / 0.026) - 0.243 * v),
  ];
});
gust('umbrella', 'A dandelion parachute on a thin asymmetric tether', (x, z, t) => {
  const [u, v] = turn(x, z, 0.361 * sin(t));
  const h = v + 0.213;
  const a = atan2(u, -h),
    r = hypot(u, h);
  const fan =
    smooth(1.38, 1.294, abs(a)) *
    line(r, 0.544) *
    max(0.194, bell(sin(17 * a) / 0.362), 0.628 * bell((r - 0.491) / 0.047));
  return max(fan, line(segment(u, v, 0, -0.249, 0.119, 0.582), 0.023), oval(u - 0.119, v - 0.58, 0.069, 0.112));
});
gust('moth', 'A moth opening and folding a pair of spotted wings', (x, z, t) => {
  const [i, j] = turn(x, z, 0.192 * sin(t));
  const u = abs(i) / (0.303 + 0.666 * abs(cos(t))),
    v = j - 0.091 * sin(2 * t);
  const wing = max(oval(u - 0.414, v + 0.194, 0.384, 0.371), oval(u - 0.317, v - 0.248, 0.284, 0.272));
  const eye = oval(u - 0.508, v + 0.202, 0.151, 0.128);
  return [
    max(wing, oval(i, v, 0.074, 0.401), line(segment(abs(i), v, 0, -0.214, 0.153, -0.496), 0.021)),
    0.948 - 0.588 * eye + 0.146 * cos(22 * u + 4 * v),
  ];
});
gust('crystal', 'A sharp hexagonal hailstone with uneven edge facets', (x, z, t) => {
  const a = atan2(z, x) + t * 0.6666666667;
  const k = (a * 3) / PI + 0.5 - Math.floor((a * 3) / PI + 0.5) - 0.5;
  const d = hypot(x, z) * cos((k * PI) / 3);
  return [line(d, 0.661), 0.889 - 0.277 * sin(3 * a) * cos(t) + 0.141 * bell((d - 0.581) / 0.029) - 0.269 * d];
});
gust('star', 'A scintillating diffraction cross with an occulted horizontal flare', (x, z, t) => {
  const h = 0.633 + 0.248 * sin(t);
  const spokes = bell(z / 0.023) * bell(x / h) + bell(x / 0.038) * bell(z / (1.219 - h));
  return clamp(0.697 * bell(hypot(x, z) / 0.232) + 0.217 * bell(hypot(x, z) / 0.533) + spokes);
});
gust(
  'bows',
  'An arc of six concentric wet highlights with spray on the outer edge',
  (x, z, t) => {
    const a = atan2(z - 0.416, x),
      d = hypot(x, z - 0.416);
    const crest = 0.794 + 0.011 * sin(t + 8.63 * a),
      side = smooth(0.847, 0.66, abs(x)) * smooth(0.481, 0.249, z);
    const k = (crest - d) * 32;
    const rings = bell(sin(PI * k) / 0.651) * smooth(-0.18, 0.32, k) * smooth(5.25, 4.767, k);
    return [side * (0.816 * rings + 0.234 * bell((d - 0.724) / 0.168)), 0.84 + 0.149 * cos(t + a * 7)];
  },
  192,
);
gust(
  'veil',
  'An undulating green-light curtain with moving vertical sheets',
  (x, z, t) => {
    const y = 0.164 * sin(5 * x + t) + 0.106 * sin(x * 10 - 2 * t) + 0.138;
    const d = z - y;
    const peak = noise(26 * x + 2 * sin(t), 0.741 * cos(t));
    const f = noise(4 * x + cos(t), 0.697 + sin(t));
    const column = smooth(0.133, -0.062, d) * smooth(-0.984 * f - 0.306, -0.074, d) * (0.43 + 0.663 * peak);
    return [column + 0.348 * bell(d / 0.065), 0.668 + 0.247 * f + 0.285 * bell(d / 0.103)];
  },
  192,
);
gust(
  'corona',
  'A shifting ring of coronal gas around an open centre',
  (x, z, t) => {
    const a = atan2(z, x),
      r = hypot(x, z);
    const n = 0.038 * sin(7 * a + t) + 0.024 * cos(17 * a - 2 * t) + 0.053 * sin(13 * a - 3 * t);
    const d = r - 0.561;
    const edge = 0.116 + 0.061 * sin(26 * a - 11 * r + t);
    return (
      0.887 * bell(d / 0.037) + 0.817 * smooth(-0.036, 0.036, d) * bell((d + n) / edge) + 0.157 * bell(d / 0.29)
    );
  },
  192,
);
gust(
  'bolt',
  'Slowly travelling lightning channels branch off the main line',
  (x, z, t) => {
    let peak = 0;
    for (const s of [-1, 0, 1]) {
      const start = s === 1 ? -0.196 : s === -1 ? 0.063 : -1;
      const o = 0.125 * sin(8 * z + t) + 0.064 * cos(21 * z - 2 * t) + 0.036 * sin(47 * z + t);
      const d = abs(x - o - s * (z - start) * 0.571);
      const f = smooth(start, start + 0.061, z) * smooth(s ? 0.768 : 0.973, 0.592, z);
      peak = max(peak, (bell(d / (s ? 0.013 : 0.028)) + 0.493 * bell(d / 0.069)) * f);
    }
    return peak * (0.748 + 0.242 * cos(t * 2));
  },
  192,
);
gust('pearl', 'A shifting interference ring on a transparent air bubble', (x, z, t) => {
  const i = x + 0.043 * cos(t + z * 4),
    j = z + 0.031 * sin(t + 3 * x),
    r = hypot(i, j);
  const arc = (1 + 0.78 * cos(atan2(j, i) * 2 - 1.4)) * 0.5;
  return (
    smooth(0.79, 0.754, r) *
    (0.119 +
      bell((r - 0.699) / 0.045) * (0.424 + arc) +
      0.865 * oval(i + 0.36, j + 0.406, 0.106, 0.092) +
      0.341 * bell((r - 0.544) / 0.122) * arc)
  );
});
gust('ash', 'A folded triangular ash fragment with one hot torn edge', (x, z, t) => {
  const [u, v] = turn(x, z, t);
  const s = sin(t);
  const d = max(
    abs(v) - 0.629,
    abs(u + 0.284 * v + 0.066 * sin(v * 9)) - 0.359 * (0.317 + 0.68 * s * s) * (0.997 - v),
  );
  return [line(d), clamp(0.661 + 0.449 * cos(t + u * 0.61) + 0.274 * bell(d / 0.071))];
});
gust('ring', 'A raindrop rebound crown breaking into little concentric ripples', (x, z, t, i) => {
  const r = hypot(x, z),
    u = (i + 0.247) / 16,
    a = atan2(z, x);
  const d = r - 0.116 - 0.714 * u - 0.013 * sin(9 * a + t);
  return (bell(d / 0.029) + 0.666 * bell((d + 0.119) / 0.016)) * smooth(1, 0.459, u) * smooth(0, 0.261, u);
});
gust(
  'fan',
  'Narrow shafts of light broaden below shifting gaps in a cloud bank',
  (x, z, t) => {
    const u = (x + 0.093 * sin(t) + 0.061 * z) / (0.987 + z * 0.381);
    const beams = noise(u * 18 + 0.784 * sin(t), 0.637 * cos(t) + 1.235);
    return smooth(-0.939, -0.741, z) * smooth(0.869, -0.479, z) * (0.147 + 0.624 * beams ** 2) * bell(u / 0.623);
  },
  192,
);
gust('kite', 'A paper kite rocking on two tied ribbons', (x, z, t) => {
  const [u, v] = turn(x, z, 0.247 * sin(t));
  const crest = max(abs(u) * 1.071 + (v + 0.214) * 0.678 - 0.481, abs(u) * 0.872 - 0.433 - (v + 0.21) * 0.841);
  const string = bell((u - 0.132 * sin(11 * v + t)) / 0.022) * smooth(0.341, 0.511, v) * smooth(0.899, 0.751, v);
  return [
    max(line(crest), string),
    v > 0.316 ? 0.784 : abs(u) < 0.038 || abs(v + 0.214) < 0.03 ? 0.86 : u * (v + 0.214) > 0 ? 0.426 : 1,
  ];
});
gust('bat', 'A darting bat with two folded, scalloped wings', (x, z, t) => {
  const u = abs(x) / (0.824 + 0.142 * cos(t));
  const w = z + 0.376 * u * sin(t);
  const outer = max(w - 0.112 + 0.093 * cos(21 * u), -0.271 + 0.07 * cos(10 * u) - w, 0.075 - u, u - 0.851);
  return [
    max(line(outer), oval(x, z, 0.134, 0.242), line(segment(abs(x), z, 0.081, -0.104, 0.136, -0.283), 0.034)),
    0.891 + 0.095 * sin(25 * u),
  ];
});
gust('rays', 'A pulsing sun wheel with thin extended rays', (x, z, t) => {
  const r = hypot(x, z),
    a = atan2(z, x);
  const shafts = max(bell(sin(12 * a + t) / 0.057), 0.7 * bell(sin(9 * a - t) / 0.179));
  return max(circle(x, z, 0.397), 0.484 * bell(r / 0.616), shafts * bell((r - 0.418) / 0.395));
});
gust('mint', 'A rolling oval seed with two broad wings', (x, z, t) => {
  const [u, v] = turn(x, z, t);
  return [
    max(
      oval(u, v, 0.099, 0.252),
      oval(u - 0.361, v + 0.178, 0.374, 0.154),
      oval(u + 0.361, v - 0.178, 0.374, 0.154),
    ),
    0.796 + 0.144 * cos(v * 12) + 0.116 * sin(t),
  ];
});
gust('ray', 'A distant ray flapping as it drifts through water', (x, z, t) => {
  const u = abs(x),
    v = z - 0.211 * u * sin(t);
  const body = line(u * 0.536 + abs(v + 0.109) * 0.951, 0.403);
  const tail = bell((x - 0.182 * v * sin(6 * v - t)) / 0.021) * smooth(0.166, 0.293, v) * smooth(0.886, 0.72, v);
  return [max(body, tail), 0.671 + 0.224 * cos(4 * x + v * 7 + t) + 0.216 * bell((v + 0.25) / 0.069)];
});
gust('moon', 'A luminous lunar crescent with cratered shading', (x, z, t) => {
  const p = hypot(x, z);
  const d = max(p - 0.718, 0.651 - hypot(x - 0.397 - 0.027 * cos(t), z + 0.23));
  return [line(d), 0.929 - 0.087 * noise(11 * x, 11 * z) + 0.081 * cos(t) + 0.123 * bell(d / 0.043)];
});
gust(
  'spiral',
  'Spinning spiral galaxy seen at an angle',
  (x, z, t) => {
    const r = hypot(x, z);
    const k = atan2(z, x) + 3.651 * r - t;
    const arm = bell(sin(k) / 0.426) + 0.427 * bell(sin(2.0 * k) / 0.131);
    const trail = max(0.161, 0.864 + 0.254 * cos(96 * r + 2 * k));
    return clamp(bell(r / 0.189) + 0.839 * bell(r / 0.619) * (arm * trail + 0.281));
  },
  176,
);
gust('coins', 'An embossed round token flashing as it falls edge first', (x, z, t) => {
  const u = x / (0.167 + 0.742 * abs(cos(t))),
    r = hypot(u, z);
  const inlay = sdBox(u, z, 0.256, 0.244, 0.038);
  return [
    line(r, 0.746),
    clamp(0.729 + 0.138 * sin(2 * t) + 0.268 * bell((r - 0.669) / 0.033) - 0.388 * line(inlay)),
  ];
});
