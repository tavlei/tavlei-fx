// Four town upgrades, measured from ground level in the building frame.
// Node pivots are shared by the effect and the preview animation.
// node tools/meshes/upgrades.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '0a1231 162947 29456b 68a1aa',
  brass = '6e3945 c96b22 ffb338 fff7b9',
  cream = '82506a d49686 ffe8b8 fffff3',
  timber = '451628 86382c b86835 ffd073',
  blue = '0a254f 0a4f80 2076ac 8fc8fc',
  coral = '741a38 c92b35 fe4939 ffbd6a',
  aqua = '085676 0e8ca5 23daee d7ffff',
  leaves = '123e40 09806c 28c371 c4fa6a',
  purple = '351557 6a388b aa70da f8cdff',
  lamp = 'c23c14 eb8821 ffe66c ffffe1';
const palettes = {
  beacon: [ink, timber, brass, cream, coral, blue, aqua, lamp],
  lily: [
    ink,
    '233261 536199 96ace4 fcfaff',
    brass,
    cream,
    '890c58 ca3078 ff6cac ffe5eb',
    leaves,
    aqua,
    purple,
  ],
  clock: [
    ink,
    '4c1827 a63836 dd663d fdbd51',
    brass,
    cream,
    '0d3749 08616c 189991 83ecc0',
    purple,
    blue,
    lamp,
  ],
  kite: [
    ink,
    timber,
    brass,
    cream,
    '912844 ec5d22 ff9827 ffe455',
    blue,
    '155168 11868a 35d8c2 c1ffed',
    coral,
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'upgrade_' + name,
    'Eight painted ramps for the ' + name + ' upgrade. The face normal selects the light level.',
    () => 1,
    {
      side: 160,
      samples: 1,
      palette: (_l, u, v) => {
        const k = Math.min(7, Math.floor(v * 8)),
          row = bands[k];
        const wood = k === 1;
        const grit = (noise(u * (wood ? 9 : 25), v * (wood ? 283 : 74), 39) - 0.5) * (wood ? 0.14 : 0.063);
        const m = 2.998 * clamp((u - 0.06) * 1.16 + grit),
          i = Math.floor(m);
        return row[i].map((x, j) => x + (row[i + 1][j] - x) * (m - i));
      },
    },
  );
}
paint(
  'upgrade_haze',
  'Contact shadow and soft bloom under the building',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);

paint(
  'upgrade_star',
  'Four sharp points fading into a small bright core',
  (x, y) => {
    const r = abs(x) + abs(y) + 5.71 * abs(x * y);
    return clamp((0.91 - r) * 8.682) * (1 - clamp(r) * 0.391);
  },
  { side: 96 },
);
paint(
  'upgrade_band',
  'Two concentric rings and a row of gold leaf ornaments',
  (x, y) => {
    const r = hypot(x, y),
      a = Math.atan2(y, x);
    const leaf = 1 - abs((r - 0.791) * 11.8) - 7.83 * (1 - cos(18 * a));
    return (
      clamp((0.037 - abs(r - 0.88)) * 39) + 0.85 * clamp((0.024 - abs(r - 0.68)) * 46) + clamp(leaf * 2.8)
    );
  },
  { side: 128 },
);
paint(
  'upgrade_rise',
  'Ascending double chevron',
  (x, y) => {
    const a = abs(x);
    const u = y + 0.78 * a;
    const dist = min(abs(u - 0.57), abs(u - 0.03));
    return clamp((0.78 - a) * 18) * clamp((0.177 - dist) * 21);
  },
  { side: 96 },
);
function model(name, description, build) {
  shape('upgrade_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
    const point =
      (at, a = 0) =>
      (p) =>
        add(at, yRotate(a, p));
    // Local beveled blocks. Each size is a full span.
    function block(k, pos, w, h, d, b = 0.02, gain = 1, a = 0) {
      material(k);
      const c = min(w * 0.22, h * 0.26, d * 0.22, b),
        x = w * 0.5,
        z = d * 0.5,
        y = h * 0.5;
      bevel(
        [
          [-y, x - c * 0.52, z - c * 0.52, c * 0.73],
          [-y + c * 0.68, x, z, c],
          [y - c * 0.68, x, z, c],
          [y, x - c * 0.52, z - c * 0.52, c * 0.73],
        ],
        gain,
        point(pos, a),
      );
    }
    function beam(k, start, end, r, s = r, n = 7, gain = 1, phi = 0) {
      material(k);
      const axis = unit(add(end, mul(start, -1))),
        x = unit(cross(axis, abs(axis[1]) < 0.84 ? [0, 1, 0] : [0, 0, 1])),
        z = cross(x, axis);
      const loop = (p, m) => orbit(n, (a) => add(p, add(mul(x, m * cos(a)), mul(z, m * sin(a)))), phi);
      stack([loop(start, r), loop(end, s)], gain);
    }
    function disc(k, x, y, z, r, h, n = 10, gain = 1, phi = 0) {
      beam(k, [x, y, z - h / 2], [x, y, z + h / 2], r, r, n, gain, phi);
    }
    function turned(k, pos, profile, n, gain = 1, a = 0) {
      material(k);
      lathe(profile, n, gain, point(pos), a);
    }
    // A tapered prism with its front face in XY. Vertices are CCW there.
    function plate(k, xy, z, depth, gain = 1) {
      material(k);
      stack(
        [z - depth * 0.5, z + depth * 0.5].map((p) => xy.map(([x, y]) => [x, y, p]).reverse()),
        gain,
      );
    }
    function plank(k, at, w, h, d, gain = 1, tf = (p) => p) {
      material(k);
      const x = w / 2,
        z = d / 2;
      stack(
        [-h / 2, h / 2].map((y) => [
          [x, y, z],
          [-x, y, z],
          [-x, y, -z],
          [x, y, -z],
        ]),
        gain,
        (p) => add(at, tf(p)),
      );
    }
    function ball(k, at, r, gain = 1, segments = 7) {
      const [x, y, z] = typeof r === 'number' ? [r, r, r] : r;
      turned(
        k,
        at,
        [
          [-0.94 * y, 0.34 * x, 0.34 * z],
          [-0.43 * y, 0.9 * x, 0.9 * z],
          [0.31 * y, 0.95 * x, 0.95 * z],
          [0.85 * y, 0.5 * x, 0.5 * z],
          [0.99 * y, 0.18 * x, 0.18 * z],
        ],
        segments,
        gain,
      );
    }
    function emblem(k, x, y, z, r, inner = 0.52, n = 5, gain = 1.15) {
      const tip = (i) => {
        const a = (i * PI) / n,
          l = i % 2 ? r * inner : r;
        return [x - l * sin(a), y + l * cos(a)];
      };
      for (let i = 0; i < n; i++)
        plate(k, [[x, y], tip(i * 2 - 1), tip(i * 2), tip(i * 2 + 1)], z, 0.024, gain);
    }
    // Choose winding after mirroring. The plate outline is convex.
    function cut(k, xy, z, depth, gain = 1) {
      const sum = xy.reduce((s, [x, y], i) => {
        const [a, b] = xy[(i + 1) % xy.length];
        return s + x * b - y * a;
      }, 0);
      plate(k, sum < 0 ? [...xy].reverse() : xy, z, depth, gain);
    }
    function tube(k, path, radius, segments = 6, normal = [0, 0, 1]) {
      material(k);
      const rings = path.map((p, i) => {
        const delta = unit(add(path[min(i + 1, path.length - 1)], mul(path[max(0, i - 1)], -1)));
        const u = unit(cross(delta, normal)),
          v = cross(u, delta);
        const r = typeof radius === 'function' ? radius(i / (path.length - 1)) : radius;
        return orbit(segments, (a) => add(p, add(mul(u, r * cos(a)), mul(v, r * sin(a)))));
      });
      stack(rings);
    }
    function rail(k, at, w, h, d, angle = 0, gain = 1) {
      plank(k, at, w, h, d, gain, ([x, y, z]) => [
        x * cos(angle) - y * sin(angle),
        x * sin(angle) + y * cos(angle),
        z,
      ]);
    }

    function arch(k, x, y, z, width, height, depth, gain = 1) {
      const r = width / 2,
        h = height - r;
      const outline = [
        [x - r, y],
        [x + r, y],
        ...all(9, (i) => [x + r * cos((i * PI) / 8), y + h + r * sin((i * PI) / 8)]),
      ];
      plate(k, outline, z, depth, gain);
    }
    function railRing(k, y, r, n = 12, thick = 0.02) {
      const path = orbit(n, (a) => [sin(a) * r, y, cos(a) * r]);
      path.forEach((p, i) => beam(k, p, path[(i + 1) % n], thick, thick, 5));
    }
    build({
      material,
      bevel,
      triangle,
      stack,
      cut,
      tube,
      block,
      beam,
      disc,
      turned,
      plate,
      plank,
      ball,
      emblem,
      rail,
      arch,
      railRing,
    });
  });
}
const sides = [-1, 1];

// A red and white lighthouse. The stationary collar hides the shaft while
// the gallery is lowered. Its lantern glass turns inside a fixed railing.
model('beacon_pier', 'Round sea wall, rope fence, arched door and a boarding ramp', (f) => {
  const { turned, beam, plank, arch, disc, ball, railRing } = f;
  const p = [0, 0, 0];
  turned(
    0,
    p,
    [
      [0.024, 1.028],
      [0.143, 1.173],
      [0.188, 1.148],
    ],
    14,
  );
  turned(
    6,
    p,
    [
      [0.068, 1.148],
      [0.106, 1.279],
      [0.154, 1.216],
    ],
    14,
    1.023,
  );
  turned(
    5,
    p,
    [
      [0.135, 1.106],
      [0.182, 1.036],
      [0.295, 0.946],
    ],
    14,
  );
  turned(
    3,
    p,
    [
      [0.257, 0.964],
      [0.32, 1.01],
      [0.355, 0.93],
    ],
    14,
    0.856,
  );
  orbit(12, (a, i) => {
    const pt = yRotate(a, [0, 0, 0.901]);
    const [x, , z] = pt;
    if (i === 0) return;
    if (i % 2 === 1) {
      beam(1, [x, 0.342, z], [x, 0.622, z], 0.042, 0.036);
      ball(2, [x, 0.627, z], 0.056, 1.129, 6);
      if (i !== 11) {
        const next = yRotate(a + PI / 3, [0, 0, 0.901]);
        const mid = add(mul(add(pt, next), 0.5), [0, 0.428, 0]);
        beam(3, [x, 0.558, z], mid, 0.017);
        beam(3, [next[0], 0.558, next[2]], mid, 0.017);
      }
    }
    for (let q = 0; q < 2; q++) {
      const at = yRotate(a + 0.08 * q, [0, 0.153, 1.116 + 0.063 * q]);
      const s = 0.085 + 0.022 * sin(41 * i);
      turned(
        i % 3 === 0 ? 3 : 5,
        at,
        [
          [-0.034, s],
          [0.022, s * 0.937],
          [0.085, s * 0.53],
        ],
        6,
        0.741 + q * 0.117,
      );
    }
  });
  turned(
    5,
    p,
    [
      [0.297, 0.734],
      [0.511, 0.67],
      [1.062, 0.581],
    ],
    16,
  );
  turned(
    3,
    p,
    [
      [0.385, 0.692],
      [0.443, 0.684],
    ],
    16,
    0.963,
  );
  turned(
    4,
    p,
    [
      [0.942, 0.641],
      [1.043, 0.631],
      [1.078, 0.597],
    ],
    16,
    1.198,
  );
  turned(
    2,
    p,
    [
      [1.062, 0.608],
      [1.115, 0.631],
      [1.156, 0.602],
    ],
    16,
    1.043,
  );
  arch(3, 0, 0.342, 0.629, 0.454, 0.587, 0.127, 1.144);
  arch(0, 0, 0.353, 0.695, 0.376, 0.506, 0.055);
  arch(1, 0, 0.377, 0.721, 0.296, 0.435, 0.042, 1.084);
  disc(2, 0.086, 0.574, 0.769, 0.029, 0.042, 8, 1.123);
  disc(7, 0, 0.732, 0.768, 0.056, 0.042, 9, 1.289);
  for (let i = 0; i < 5; i++)
    plank(1, [0, 0.34 - i * 0.059, 0.782 + i * 0.104], 0.478, 0.085, 0.133, 1.014 + i * 0.048);
  for (const side of sides) {
    const x = 0.37 * side;
    disc(2, x, 0.715, 0.519, 0.118, 0.104, 10);
    disc(0, x, 0.715, 0.573, 0.093, 0.05, 10);
    disc(7, x, 0.715, 0.609, 0.064, 0.038, 10, 1.347);
  }
  railRing(2, 0.459, 0.666, 16, 0.012);
});
model('beacon_shaft', 'Striped telescopic tower with three inset windows', ({ turned, disc }) => {
  const p = [0, 0, 0];
  for (let i = 0; i < 5; i++) {
    const y = i * 0.216;
    turned(
      i % 2 === 0 ? 3 : 4,
      p,
      [
        [y - 0.01, 0.519 - 0.037 * i],
        [y + 0.216, 0.482 - 0.037 * i],
      ],
      16,
      1.16,
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = i % 2 ? -0.168 : 0.074;
    const y = i * 0.321 + 0.162,
      z = 0.497 - i * 0.066;
    disc(0, x, y, z, 0.089, 0.075, 10);
    disc(2, x, y, z + 0.044, 0.073, 0.04, 10);
    disc(7, x, y, z + 0.067, 0.054, 0.017, 10, 1.32);
  }
});
model('beacon_gallery', 'Octagonal lantern room with projecting balcony, copper dome and pennant', (f) => {
  const { turned, beam, railRing, ball, cut } = f;
  const p = [0, 0, 0];
  turned(
    0,
    p,
    [
      [-0.103, 0.38],
      [-0.028, 0.617],
      [0.042, 0.604],
    ],
    14,
    1.044,
  );
  turned(
    2,
    p,
    [
      [0.034, 0.611],
      [0.075, 0.618],
      [0.116, 0.574],
    ],
    14,
  );
  turned(
    5,
    p,
    [
      [0.095, 0.326],
      [0.197, 0.339],
    ],
    10,
  );
  for (const side of sides)
    beam(5, [side * 0.298, 0.193, 0.009], [side * 0.298, 0.617, 0.009], 0.026, 0.028, 6);
  orbit(10, (a) => {
    const [x, , z] = yRotate(a, [0, 0, 0.568]);
    beam(0, [x, 0.067, z], [x, 0.292, z], 0.018, 0.015, 6);
  });
  railRing(2, 0.291, 0.568, 10, 0.021);
  turned(
    0,
    p,
    [
      [0.592, 0.363],
      [0.651, 0.48],
    ],
    12,
  );
  turned(
    4,
    p,
    [
      [0.645, 0.497],
      [0.724, 0.445],
      [0.862, 0.227],
      [0.891, 0.101],
    ],
    12,
    1.05,
  );
  turned(
    2,
    p,
    [
      [0.858, 0.129],
      [0.948, 0.057],
      [1.145, 0.015],
    ],
    10,
  );
  ball(7, [0, 1.113, 0], 0.046, 1.23, 6);
  cut(
    4,
    [
      [0, 1.102],
      [-0.367, 1.047],
      [0, 0.97],
    ],
    0,
    0.043,
    1.172,
  );
});
model('beacon_light', 'Back-to-back Fresnel lenses inside a rotating drum', ({ disc, turned }) => {
  turned(
    7,
    [0, 0, 0],
    [
      [-0.208, 0.182],
      [-0.112, 0.221],
      [0.139, 0.221],
      [0.215, 0.185],
    ],
    12,
    1.374,
  );
  for (const s of sides) {
    disc(2, 0, 0, 0.206 * s, 0.2, 0.11, 14);
    disc(7, 0, 0, 0.275 * s, 0.155, 0.046, 14, 1.561);
    disc(3, 0, 0, 0.304 * s, 0.117, 0.026, 14, 1.361);
  }
});

// The four spouts lie on exact parabolic centre lines. The droplets
// travel along these same curves and meet below the opening flower.
model('lily_pool', 'Glazed basin with a scalloped rim and four gold fish spouts', (f) => {
  const { turned, beam, disc, ball, railRing, plank } = f;
  const o = [0, 0, 0];
  turned(
    0,
    o,
    [
      [0.02, 0.845],
      [0.127, 1.053],
      [0.208, 1.043],
    ],
    16,
  );
  turned(
    2,
    o,
    [
      [0.16, 1.021],
      [0.243, 1.2],
    ],
    16,
    1.15,
  );
  turned(
    1,
    o,
    [
      [0.241, 1.187],
      [0.449, 1.323],
    ],
    16,
  );
  turned(
    2,
    o,
    [
      [0.409, 1.322],
      [0.474, 1.397],
      [0.522, 1.326],
    ],
    16,
    1.199,
  );
  turned(
    6,
    o,
    [
      [0.49, 1.27],
      [0.54, 1.255],
    ],
    24,
    0.57,
  );
  // Leave dark water between the bright rings to read the individual waves.
  orbit(12, (a, i) => {
    const pt = yRotate(a, [0, 0.541, 0.948]);
    beam(3, pt, yRotate(a + 0.167, [0, 0.556, 0.951]), 0.012, 0.009, 5);
    if (i % 3 === 0) {
      const [x, y, z] = yRotate(a + 0.116, [0, 0.553, 1.035]);
      turned(
        5,
        [x, y, z],
        [
          [-0.013, 0.138, 0.101],
          [0.021, 0.13, 0.088],
        ],
        9,
        0.74,
        a,
      );
      ball(4, [x, 0.605, z], [0.047, 0.068, 0.045], 1.03, 7);
    }
  });
  railRing(3, 0.551, 0.794, 20, 0.013);
  railRing(6, 0.564, 0.511, 18, 0.023);
  orbit(16, (a, i) => {
    const at = yRotate(a, [0, 0.368, 1.282]);
    const [x, y, z] = at;
    ball(i % 2 ? 2 : 7, [x, y, z], i % 2 ? [0.043, 0.063, 0.043] : [0.104, 0.119, 0.089], 1.096, 6);
    if (i % 4 === 2) {
      const point = (y, z) => yRotate(a, [0, y, z]);
      beam(5, point(0.464, 1.147), point(0.803, 1.064), 0.176, 0.129, 7, 1.136);
      beam(2, point(0.764, 1.057), point(0.907, 0.998), 0.135, 0.077, 8, 1.128);
      ball(6, point(0.903, 0.99), [0.063, 0.068, 0.063], 1.4);
      beam(5, point(0.553, 1.292), point(0.774, 1.396), 0.102, 0.014, 6);
    }
    if (i % 4 === 0) plank(3, yRotate(a, [0, 0.237, 1.175]), 0.218, 0.097, 0.113, 1.08, (p) => yRotate(a, p));
  });
  turned(
    5,
    o,
    [
      [0.499, 0.408],
      [0.731, 0.284],
      [0.826, 0.412],
    ],
    12,
    0.99,
  );
  turned(
    2,
    o,
    [
      [0.795, 0.427],
      [0.871, 0.415],
    ],
    12,
  );
});
model('lily_column', 'Fluted jade stem capped with a shallow reflecting pool', ({ beam, turned, ball }) => {
  const p = [0, 0, 0];
  turned(
    5,
    p,
    [
      [0, 0.224],
      [0.357, 0.146],
      [0.646, 0.253],
      [0.763, 0.446],
    ],
    12,
  );
  orbit(8, (a) => {
    const at = yRotate(a, [0, 0, 0.191]);
    beam(2, add(at, [0, 0.04, 0]), add(at, [0, 0.694, 0]), 0.022, 0.021, 5, 1.285);
  });
  turned(
    7,
    p,
    [
      [0.651, 0.273],
      [0.743, 0.483],
      [0.841, 0.573],
    ],
    12,
  );
  turned(
    2,
    p,
    [
      [0.816, 0.571],
      [0.868, 0.599],
      [0.887, 0.577],
    ],
    12,
  );
  turned(
    6,
    p,
    [
      [0.885, 0.542],
      [0.901, 0.517],
    ],
    12,
    1.279,
  );
});
model(
  'lily_petal',
  'Hinged rose quartz petal with a white vein and a faceted tip',
  ({ stack, material, beam, ball }) => {
    // X extends from hinge to tip. The local Y axis opens toward the viewer.
    const rows = [
      [0, 0.082, 0.012, 0.048],
      [0.241, 0.236, 0.017, 0.082],
      [0.508, 0.267, 0.053, 0.114],
      [0.739, 0.18, 0.163, 0.092],
      [0.919, 0.018, 0.33, 0.018],
    ];
    material(4);
    stack(
      rows.map(([x, w, y, h]) => [
        [x, y, w],
        [x, y + h * 0.75, w * 0.63],
        [x, y + h, 0],
        [x, y + h * 0.75, -w * 0.63],
        [x, y, -w],
        [x, y - h * 0.65, -w * 0.48],
        [x, y - h, 0],
        [x, y - h * 0.65, w * 0.48],
      ]),
      0.841,
    );
    for (let i = 1; i < rows.length; i++) {
      const edge = ([x, w, y, h]) => [x, y + h + 0.01, 0];
      beam(3, edge(rows[i - 1]), edge(rows[i]), 0.018, 0.014, 5, 1.14);
    }
    ball(3, [0.882, 0.318, 0], 0.043, 1.19, 6);
  },
);
model('lily_orb', 'Floating pearl held inside three fine curling fronds', ({ turned, beam, ball }) => {
  const p = [0, 0, 0];
  turned(
    6,
    p,
    [
      [-0.351, 0.053],
      [-0.128, 0.226],
      [0.092, 0.249],
      [0.277, 0.128],
      [0.452, 0.018],
    ],
    9,
    1.162,
  );
  turned(
    2,
    p,
    [
      [-0.146, 0.22],
      [-0.106, 0.248],
      [-0.071, 0.242],
    ],
    9,
  );
  orbit(3, (a) => {
    const vec = (z, y) => yRotate(a, [0, y, z]);
    beam(2, vec(0.06, -0.34), vec(0.317, -0.158), 0.042, 0.027);
    beam(2, vec(0.317, -0.158), vec(0.381, 0.021), 0.027, 0.012);
    ball(7, vec(0.384, 0.042), 0.052, 1.17, 7);
  });
});
model('lily_jets', 'Four fountain arcs directed toward the stem', ({ tube }) => {
  orbit(
    4,
    (a) => {
      const p = all(19, (i) => {
        const t = i / 18;
        return yRotate(a, [0, 0.902 + 0.443 * t + 2.212 * t * (1 - t), 0.992 - 0.796 * t]);
      });
      tube(6, p, (t) => 0.042 - 0.014 * t, 6, yRotate(a, [1, 0, 0]));
    },
    PI / 4,
  );
});
model('lily_drop', 'Pearl riding along each stream', ({ ball }) =>
  ball(3, [0, 0, 0], [0.071, 0.089, 0.069], 1.35),
);

// A copper roof and two suspended bells. The spindles, hand pivots and
// bell hangers are separate solids to preserve a rigid motion at noon.
model('clock_market', 'Brick market hall with two side aisles and a tiled hip roof', (f) => {
  const { block, arch, plank, rail, disc, turned, material, bevel, beam } = f;
  block(0, [0, 0.097, 0], 2.421, 0.151, 1.668, 0.128);
  block(3, [0, 0.193, 0], 2.342, 0.166, 1.592, 0.142, 0.98);
  block(1, [0, 0.627, 0], 2.155, 0.831, 1.38, 0.089, 1.168);
  block(2, [0, 0.959, 0], 2.233, 0.101, 1.427, 0.087, 1.033);
  for (const side of sides) {
    for (const z of [-0.66, 0.68]) block(3, [side * 1.049, 0.623, z], 0.096, 0.809, 0.131, 0.016);
    for (const i of [0, 1]) {
      const x = side * (0.534 + i * 0.306);
      arch(0, x, 0.397, 0.688, 0.219, 0.444, 0.076);
      arch(7, x, 0.438, 0.724, 0.173, 0.354, 0.038, 1.28);
      plank(2, [x, 0.609, 0.757], 0.021, 0.337, 0.052);
      plank(3, [x, 0.62, 0.749], 0.186, 0.024, 0.053);
      plank(3, [x, 0.401, 0.755], 0.24, 0.052, 0.101);
    }
    for (let j = 0; j < 3; j++) {
      const z = (j - 1) * 0.384;
      block(0, [side * 1.093, 0.634, z], 0.044, 0.374, 0.23, 0.013);
      plank(7, [side * 1.122, 0.662, z], 0.03, 0.276, 0.16, 1.223);
    }
    for (let i = 0; i < 3; i++)
      plank(1, [side * (0.577 + 0.198 * i), 0.325, 0.697], 0.148, 0.067, 0.031, 1.087);
  }
  arch(3, 0, 0.211, 0.718, 0.639, 0.757, 0.11);
  arch(0, 0, 0.211, 0.776, 0.516, 0.664, 0.087);
  arch(6, 0, 0.233, 0.827, 0.416, 0.582, 0.057);
  plank(2, [0, 0.491, 0.857], 0.017, 0.504, 0.029);
  for (const side of sides) disc(2, side * 0.069, 0.521, 0.883, 0.022, 0.047, 7);
  for (let i = 0; i < 3; i++)
    plank(3, [0, 0.226 - 0.071 * i, 0.852 + 0.084 * i], 0.721 + i * 0.057, 0.132, 0.128, 1.02);
  material(4);
  bevel(
    [
      [0.996, 1.208, 0.817, 0.053],
      [1.076, 1.211, 0.809, 0.054],
      [1.337, 0.774, 0.447, 0.156],
    ],
    0.818,
  );
  for (const side of sides)
    for (const z of sides) {
      beam(2, [1.175 * side, 1.062, 0.795 * z], [0.733 * side, 1.354, 0.404 * z], 0.027, 0.02, 5, 1.138);
    }
  for (const side of sides) {
    for (let i = -3; i <= 3; i++) {
      const x = 0.169 * i;
      beam(4, [x, 1.081, side * 0.812], [x, 1.346, side * 0.441], 0.012, 0.012, 5, 0.833);
    }
    const x = 0.867 * side;
    block(1, [x, 1.354, -0.289], 0.179, 0.393, 0.187, 0.028, 0.897);
    block(0, [x, 1.563, -0.289], 0.237, 0.084, 0.238, 0.013, 0.918);
    block(3, [x, 1.528, -0.289], 0.214, 0.048, 0.231, 0.013, 0.952);
  }
  block(0, [0, 1.361, 0], 1.544, 0.101, 0.924, 0.092);
  block(2, [0, 1.415, 0], 1.457, 0.071, 0.835, 0.094);
});
model('clock_tower', 'Octagonal cupola over a deep blue clock with twelve gold hour markers', (f) => {
  const { block, turned, disc, rail, emblem, beam, ball } = f;
  const p = [0, 0, 0];
  block(1, [0, 0.448, 0], 0.996, 1.003, 0.714, 0.096, 1.143);
  for (const s of sides) {
    block(3, [s * 0.493, 0.443, 0.321], 0.099, 0.937, 0.127, 0.016);
    beam(2, [s * 0.445, 0.615, 0], [s * 0.941, 0.615, 0], 0.043, 0.042, 8);
    beam(2, [s * 0.485, 0.819, 0], [s * 0.893, 0.618, 0], 0.033, 0.037, 6);
    ball(2, [s * 0.94, 0.618, 0], 0.074, 1.11);
    block(6, [s * 0.505, 0.413, 0], 0.063, 0.437, 0.217, 0.029);
  }
  block(2, [0, 0.932, 0], 1.183, 0.127, 0.883, 0.117);
  turned(
    4,
    p,
    [
      [0.962, 0.738, 0.571],
      [1.056, 0.618, 0.498],
      [1.304, 0.328, 0.268],
      [1.406, 0.093],
    ],
    8,
    1.12,
    PI / 8,
  );
  turned(
    2,
    p,
    [
      [1.373, 0.112],
      [1.445, 0.09],
      [1.592, 0.027],
    ],
    10,
    1.155,
  );
  ball(7, [0, 1.596, 0], 0.064, 1.314);
  disc(0, 0, 0.462, 0.383, 0.579, 0.144, 24);
  disc(2, 0, 0.462, 0.444, 0.557, 0.106, 24, 1.173);
  disc(6, 0, 0.462, 0.516, 0.495, 0.057, 24);
  disc(0, 0, 0.462, 0.544, 0.462, 0.051, 24, 1.051);
  orbit(12, (a, i) => {
    rail(
      i % 3 ? 3 : 7,
      [sin(a) * 0.399, 0.462 + cos(a) * 0.399, 0.579],
      i % 3 ? 0.035 : 0.05,
      i % 3 ? 0.071 : 0.123,
      0.036,
      -a,
      1.363,
    );
  });
  emblem(7, 0, 0.462, 0.671, 0.086, 0.62, 6, 1.282);
});
for (const [name, len] of [
  ['hour', 0.298],
  ['minute', 0.417],
]) {
  model('clock_' + name, 'Brass clock hand pivoting at its lower eye', ({ cut, disc }) => {
    cut(
      name === 'minute' ? 3 : 2,
      [
        [-0.026, -0.076],
        [0.026, -0.076],
        [0.046, len * 0.652],
        [0, len],
        [-0.046, len * 0.652],
      ],
      0,
      0.023,
      1.25,
    );
    disc(2, 0, 0, 0, 0.052, 0.025, 10, 1.164);
  });
}
model('clock_bell', 'Flared bell and dark clapper under a pivot', ({ turned, ball }) => {
  const p = [0, 0, 0];
  turned(
    2,
    p,
    [
      [-0.444, 0.227],
      [-0.392, 0.218],
      [-0.326, 0.166],
      [-0.183, 0.119],
      [-0.151, 0.068],
      [-0.022, 0.022],
    ],
    12,
    1.191,
  );
  turned(
    1,
    p,
    [
      [-0.397, 0.215],
      [-0.374, 0.203],
    ],
    12,
    1.12,
  );
  ball(0, [0, -0.463, 0], 0.066, 0.968);
});

// A mooring lifts clear of its foundation before the two wings unfold.
// Each fabric pennant sits slightly behind a brass leading spar.
model(
  'kite_pad',
  'Short clipped runway, landing lights and a wind rose',
  ({ block, beam, plank, disc, emblem, turned, ball, railRing }) => {
    block(0, [0, 0.11, 0], 2.295, 0.174, 1.871, 0.136);
    block(2, [0, 0.198, 0], 2.247, 0.079, 1.778, 0.145);
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.165;
      plank(1, [x, 0.279, 0], 0.159, 0.109, i === 0 ? 1.793 : 1.69, 0.982 + 0.097 * (i % 2));
    }
    for (const side of sides) {
      for (const z of [-0.652, 0.652]) {
        const x = 0.963 * side;
        turned(
          0,
          [x, 0, z],
          [
            [0.328, 0.114],
            [0.562, 0.079],
          ],
          8,
        );
        ball(6, [x, 0.581, z], 0.081, 1.282);
      }
      plank(3, [0.786 * side, 0.342, 0], 0.047, 0.026, 1.432);
    }
    railRing(2, 0.351, 0.542, 16, 0.018);
    for (const sign of sides)
      for (const s of sides) {
        beam(4, [sign * 0.095, 0.361, -0.058], [s * 0.004, 0.359, sign * 0.42], 0.052, 0.013);
      }
  },
);
model('kite_port', 'Timber boarding house with a blue eave, orange canvas canopy and brass ribs', (f) => {
  const { block, arch, turned, ball, plank, beam, material, bevel, rail, disc, emblem } = f;
  block(5, [0, 0.164, 0], 1.442, 0.198, 1.173, 0.159);
  block(2, [0, 0.271, 0], 1.508, 0.078, 1.233, 0.152, 1.171);
  block(1, [0, 0.649, 0], 1.303, 0.754, 0.94, 0.095);
  for (const side of sides) {
    for (const j of [-1, 0, 1]) {
      const z = 0.273 * j;
      plank(0, [side * 0.647, 0.681, z], 0.061, 0.427, 0.226);
      plank(6, [side * 0.69, 0.693, z], 0.042, 0.317, 0.168, 1.174);
    }
    arch(0, side * 0.414, 0.478, 0.449, 0.212, 0.404, 0.138);
    arch(6, side * 0.414, 0.515, 0.503, 0.157, 0.317, 0.084, 1.21);
    plank(2, [side * 0.414, 0.64, 0.559], 0.02, 0.239, 0.039, 1.03);
    block(3, [side * 0.603, 0.673, 0.442], 0.087, 0.707, 0.104, 0.011, 1.119);
    beam(2, [side * 0.475, 0.087, 0.388], [side * 0.61, 0.037, 0.415], 0.049);
  }
  arch(0, 0, 0.313, 0.477, 0.461, 0.641, 0.117);
  arch(5, 0, 0.316, 0.529, 0.374, 0.559, 0.083);
  disc(2, 0, 0.734, 0.585, 0.099, 0.046, 12);
  disc(6, 0, 0.734, 0.612, 0.072, 0.031, 12, 1.299);
  disc(3, 0.086, 0.562, 0.586, 0.034, 0.052, 8);
  block(5, [0, 1.019, 0], 1.584, 0.146, 1.222, 0.126);
  block(2, [0, 1.114, 0], 1.502, 0.07, 1.137, 0.135);
  material(4);
  bevel(
    [
      [1.095, 0.751, 0.57, 0.16],
      [1.339, 0.676, 0.488, 0.193],
      [1.513, 0.479, 0.329, 0.221],
    ],
    1.158,
  );
  block(7, [0, 1.542, 0], 0.974, 0.09, 0.662, 0.116, 1.27);
  for (const x of [-0.401, 0, 0.401]) beam(3, [x, 1.128, 0.566], [x, 1.519, 0.301], 0.029, 0.031, 7, 1.109);
  disc(0, 0, 1.206, 0.604, 0.233, 0.108, 16);
  disc(2, 0, 1.206, 0.653, 0.187, 0.091, 14, 1.04);
  turned(
    2,
    [0, 0, 0],
    [
      [1.55, 0.153],
      [1.644, 0.123],
      [1.891, 0.021],
    ],
    9,
  );
  ball(6, [0, 1.892, 0], 0.072, 1.304);
});
for (const s of sides) {
  model(
    'kite_' + (s < 0 ? 'left' : 'right'),
    'Ribbed wing with a colored trailing edge',
    ({ beam, plank, cut, ball }) => {
      const pt = (x, y, z) => [s * x, y, z];
      for (let i = 0; i < 4; i++) {
        const z = 0.321 - 0.227 * i,
          len = 1.302 - 0.149 * i;
        const root = pt(0, 0.028, z);
        const tip = pt(len, 0.078 + 0.04 * i, z - 0.127);
        beam(i % 2 === 0 ? 3 : 4, root, tip, 0.142, 0.089, 7, 1.243);
        beam(7, tip, add(tip, pt(0.074, 0.006, -0.007)), 0.09, 0.057, 7, 1.211);
      }
      beam(2, pt(0.012, 0.069, 0.404), pt(1.237, 0.12, 0.296), 0.059, 0.035, 8, 1.236);
      ball(6, pt(1.293, 0.12, 0.296), 0.064, 1.161);
      beam(2, pt(0.091, 0.103, 0.381), pt(0.518, 0.141, -0.417), 0.029, 0.022);
      beam(2, pt(0.0, 0, 0.414), pt(0, 0, -0.414), 0.063, 0.064, 8);
    },
  );
}
model('kite_prop', 'Three copper-tipped propeller blades', ({ beam, ball, disc }) => {
  orbit(3, (a) => {
    const at = (r, z) => [r * sin(a), r * cos(a), z];
    beam(6, at(0.05, 0), at(0.293, 0), 0.031, 0.063, 8, 1.149);
    beam(4, at(0.289, 0), at(0.369, 0), 0.064, 0.03, 8, 1.187);
  });
  disc(2, 0, 0, 0.037, 0.092, 0.11, 12, 1.168);
  ball(7, [0, 0, 0.093], 0.069, 1.193);
});
