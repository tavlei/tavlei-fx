// Architectural miniatures on the waterfront. +Z faces the viewer.
// Origin at the axle or hinge for swinging pieces, at the center otherwise.
// node tools/meshes/seafront.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise, sdBox } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '091426 142448 215078 459ab0',
  wood = '35172e 713734 b45c3c e49a56',
  brass = '692637 c26126 ffa632 fff3a7',
  porcelain = '817092 b695aa f6dbbe fff9dc',
  surf = '123b6c 007d9e 13bfd0 88fff2',
  jade = '00314e 025567 138f83 47e0b6',
  lit = 'a44134 fe8725 ffd645 fffdd7';
const palettes = {
  pier: [ink, wood, brass, porcelain, '212645 374d6f 6c93a5 b0cabc', surf, jade, lit],
  opera: [
    '220d2b 470f41 932b4d df4c56',
    '44335c 6a4076 925088 b16070',
    brass,
    '8a546e ce9180 ffdcbd fff9e6',
    '74184a c22d6a fe6081 ffb298',
    '652352 c75a82 ff9897 ffecd1',
    jade,
    '396696 78c8ee d9f7ff ffffff',
  ],
  cannery: [
    ink,
    wood,
    brass,
    porcelain,
    '601137 b4152a fa3125 ff902a',
    jade,
    '13364a 20526f 448fa8 9ad4de',
    lit,
  ],
  dock: [
    ink,
    wood,
    brass,
    porcelain,
    '0a1649 113886 205bdc 619fff',
    surf,
    '8e1741 d73631 ff5924 ffc561',
    '116480 23beb1 56eab9 d9ffff',
  ],
  clock: [
    '130e27 222042 472d68 975485',
    '442138 922e44 ca633a f09b49',
    '593347 be673b f1be57 fff2ad',
    porcelain,
    '26133b 64256c a035c2 ff9ad7',
    '0d1c4a 2b3181 5359ba 78aafa',
    '55418a 665cb0 bd89ff ffe2ff',
    '0a5683 1ebeda 91fbff ffffff',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'seafront_' + name,
    'Eight painted ramps for the ' + name + ' finishes. The face normal selects the light level.',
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
  'seafront_haze',
  'Feathered ground contact and additive light pool',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);
paint(
  'seafront_glint',
  'Four long points with a small diamond at the center',
  (x, y) => {
    const r = hypot(x, y),
      main = Math.sqrt(abs(x)) + Math.sqrt(abs(y) * 0.82);
    return clamp((1 - main) * 18) * clamp(1 - r ** 3);
  },
  { side: 64 },
);
paint(
  'seafront_spark',
  'A chip of radiant dust with one chamfered tip',
  (x, y) => clamp(0.5 - 48 * sdBox(x * 0.94 + y * 0.13, y, 0.31, 0.84, 0.225)),
  { side: 48 },
);
paint(
  'seafront_ripple',
  'Faint inner rim and a narrow outer band',
  (x, y) => {
    const r = hypot(x, y);
    return clamp((0.045 - abs(r - 0.89)) * 38) + 0.32 * clamp((0.018 - abs(r - 0.807)) * 104);
  },
  { side: 128 },
);

paint(
  'seafront_foam',
  'Scalloped puff with a turbulent edge',
  (x, y) => {
    const a = Math.atan2(y, x);
    const radius = 0.753 + 0.082 * sin(7 * a) + 0.036 * cos(11 * a);
    const d = radius - hypot(x, y) + 0.19 * (noise(x * 7, y * 7, 421) - 0.5);
    return clamp(d * 8) * (0.53 + 0.47 * clamp(d * 2.8));
  },
  { side: 80 },
);
function model(name, description, build) {
  shape('seafront_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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
    function tube(k, path, radius, segments = 6) {
      material(k);
      const rings = path.map((p, i) => {
        const delta = unit(add(path[min(i + 1, path.length - 1)], mul(path[max(0, i - 1)], -1)));
        const u = unit(cross(delta, [0, 0, 1])),
          v = cross(u, delta);
        const r = typeof radius === 'function' ? radius(i / (path.length - 1)) : radius;
        return orbit(segments, (a) => add(p, add(mul(u, r * cos(a)), mul(v, r * sin(a)))));
      });
      stack(rings);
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
    });
  });
}

const sides = [-1, 1];

// The same basalt quay receives all four buildings. Water is local, so a
// game can place a new building without sampling a shoreline or a height map.
model(
  'quay',
  'Laid stone pier with short bollards, a rope and a notched line of surf',
  ({ block, turned, plank, beam, tube }) => {
    turned(
      5,
      [0, 0, 0],
      [
        [0.008, 1.47, 1.033],
        [0.034, 1.508, 1.113],
        [0.069, 1.432, 1.02],
      ],
      14,
      0.99,
      0.08,
    );
    block(0, [0, 0.099, 0], 2.45, 0.168, 1.626, 0.062, 0.78);
    block(4, [0, 0.168, 0], 2.524, 0.083, 1.715, 0.073, 1.02);
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.308;
      plank(4, [x, 0.121, 0.841], 0.301, 0.113, 0.102, 0.77 + 0.068 * (i % 4));
      plank(1, [x, 0.224, 0], 0.301, 0.043, 1.665, 0.84 + 0.07 * ((3 * i) % 4));
      if (i % 3 !== 0)
        plank(
          3,
          [x * 0.717, 0.07, 0.908 + 0.064 * sin(2.14 * i)],
          0.106 + (i % 2) * 0.103,
          0.012,
          0.017,
          1.13,
        );
    }
    for (const side of sides) {
      for (const z of [-0.689, 0.678]) {
        const at = [1.132 * side, 0, z];
        turned(
          0,
          at,
          [
            [0.231, 0.098],
            [0.28, 0.112],
            [0.291, 0.062],
            [0.38, 0.062],
            [0.39, 0.087],
          ],
          8,
        );
        turned(
          2,
          at,
          [
            [0.376, 0.088],
            [0.403, 0.088],
            [0.418, 0.071],
          ],
          8,
          1.06,
        );
      }
      // Short rope sections between iron posts.
      const at = (i) => [
        side * (1.136 + 0.031 * sin((i * PI) / 5)),
        0.354 - 0.077 * sin((i * PI) / 5),
        -0.689 + i * 0.273,
      ];
      for (let i = 0; i < 5; i++) beam(3, at(i), at(i + 1), 0.013, 0.013, 4, 0.91);
      for (let i = 0; i < 4; i++)
        plank(0, [1.239 * side, 0.124, -0.577 + 0.373 * i], 0.081, 0.094, 0.335, 1.02 + 0.085 * (i % 2));
      beam(3, [side * 0.877, 0.078, 0.77], [side * 1.208, 0.078, 0.603], 0.012, 0.024, 4, 1.41);
    }
  },
);
model('board', 'Snapped painted shingle with one strip of whitewash', ({ plank, cut }) => {
  plank(1, [0, 0, 0], 0.182, 0.087, 0.065);
  plank(3, [0.041, 0, 0.028], 0.036, 0.091, 0.013, 1.21);
  cut(
    1,
    [
      [-0.148, 0.018],
      [-0.084, -0.019],
      [-0.084, 0.034],
    ],
    0,
    0.046,
    1.21,
  );
});
model('tile', 'A broken piece of vitreous facing with a bright edge', ({ cut, plank }) => {
  cut(
    4,
    [
      [-0.083, -0.039],
      [0.049, -0.062],
      [0.099, 0.041],
      [-0.024, 0.06],
    ],
    0,
    0.062,
  );
  plank(2, [-0.028, 0.006, 0.033], 0.039, 0.083, 0.014, 1.2);
});
function roundWindow({ disc, beam }, x, y, z, r, k = 7) {
  disc(0, x, y, z, r, 0.052, 10, 0.86);
  disc(2, x, y, z + 0.029, r * 0.914, 0.041, 10, 1.08);
  disc(k, x, y, z + 0.057, r * 0.725, 0.033, 10, 1.07);
  beam(
    3,
    [x - 0.41 * r, y + 0.143 * r, z + 0.079],
    [x - 0.082 * r, y + 0.493 * r, z + 0.079],
    0.069 * r,
    0.069 * r,
    5,
    1.2,
  );
}

// SHELL OPERA. Each rib turns about a common point behind the stage.
// A thin reveal between shells gives readable spacing at oblique angles.
model('opera_house', 'Open velvet recess, a curved apron and a flight of white marble steps', (o) => {
  const { block, plank, turned, beam, cut } = o;
  block(1, [0, -0.093, -0.028], 1.971, 0.453, 1.12, 0.071, 0.85);
  block(3, [0, -0.261, -0.028], 2.059, 0.139, 1.241, 0.081, 0.963);
  block(2, [0, -0.133, -0.035], 2.013, 0.053, 1.162, 0.032);
  block(3, [0, 0.086, -0.026], 1.996, 0.109, 1.19, 0.07, 1.174);
  block(0, [0, 0.271, -0.156], 1.657, 0.722, 0.734, 0.073, 0.718);
  // An entrance for the performers on the quay side of the stage.
  block(2, [0, 0.119, -0.588], 0.614, 0.746, 0.089, 0.048);
  block(0, [0, 0.103, -0.624], 0.533, 0.707, 0.062, 0.03);
  block(3, [0, 0.428, -0.595], 0.762, 0.093, 0.301, 0.042);
  block(3, [0, -0.265, -0.704], 0.721, 0.103, 0.156, 0.027);
  for (const side of sides) {
    plank(4, [side * 0.126, 0.107, -0.667], 0.222, 0.579, 0.039);
    plank(1, [side * 0.128, 0.175, -0.691], 0.163, 0.263, 0.021);
    plank(2, [side * 0.046, 0.063, -0.709], 0.031, 0.095, 0.025, 1.27);
    for (let i = 0; i < 3; i++) {
      const z = -0.267 + i * 0.267;
      plank(0, [side * 1.048, 0.167, z], 0.022, 0.406, 0.21, 0.86);
      plank(2, [side * 1.064, 0.156, z], 0.017, 0.342, 0.162);
      plank(7, [side * 1.078, 0.156, z], 0.015, 0.293, 0.115, 0.97);
      plank(1, [side * 1.088, 0.144, z], 0.012, 0.021, 0.153);
    }
    block(3, [side * 0.914, 0.481, -0.017], 0.33, 0.069, 1.006, 0.019, 1.064);
    for (const x of [0.478, 0.672]) {
      plank(1, [side * x, 0.253, -0.548], 0.147, 0.329, 0.071);
      plank(7, [side * x, 0.253, -0.589], 0.095, 0.247, 0.026, 0.943);
    }
  }
  for (const s of sides) {
    block(1, [s * 0.908, 0.199, -0.019], 0.283, 0.604, 0.971, 0.064, 1);
    for (let i = 0; i < 3; i++) {
      const x = s * (0.55 + 0.077 * i);
      turned(
        4,
        [x, 0, 0.267],
        [
          [0.053, 0.081, 0.127],
          [0.221, 0.049, 0.108],
          [0.554, 0.118, 0.139],
          [0.605, 0.118, 0.146],
        ],
        7,
        0.81 + 0.096 * i,
      );
      block(2, [x, 0.222, 0.299], 0.112, 0.052, 0.193, 0.017, 1.12);
    }
    // The cloth falls inward from a scalloped valance.
    cut(
      4,
      [
        [0, 0.602],
        [s * 0.826, 0.587],
        [s * 0.673, 0.256],
        [s * 0.35, 0.376],
      ],
      0.329,
      0.101,
      1.016,
    );
    beam(2, [s * 0.673, 0.267, 0.392], [s * 0.037, 0.524, 0.391], 0.018, 0.027, 5, 1.126);
    roundWindow(o, s * 0.9, 0.146, 0.471, 0.101);
  }
  for (let i = 0; i < 3; i++) {
    const z = 0.679 - 0.103 * i;
    block(3, [0, -0.265 + i * 0.071, z], 1.128 - 0.067 * i, 0.081, 0.191, 0.026, 1.02 + 0.026 * i);
    plank(2, [0, -0.237 + i * 0.071, z + 0.091], 1.064 - 0.067 * i, 0.018, 0.023, 1.014);
  }
  turned(
    3,
    [0, -0.159, 0.355],
    [
      [-0.022, 0.76, 0.292],
      [0.071, 0.76, 0.306],
      [0.114, 0.694, 0.284],
    ],
    16,
    1.15,
  );
});
model(
  'opera_arch',
  'Gold-edged proscenium on fluted pillars with a shell keystone',
  ({ turned, beam, block, disc, tube }) => {
    for (const s of sides) {
      const at = [s * 0.701, 0, 0];
      turned(
        3,
        at,
        [
          [-0.482, 0.124],
          [-0.405, 0.128],
          [-0.363, 0.085],
          [0.028, 0.081],
          [0.069, 0.144],
          [0.116, 0.142],
        ],
        9,
        1.15,
      );
      for (const y of [-0.377, 0.019, 0.112])
        turned(
          2,
          at,
          [
            [y - 0.017, 0.123],
            [y + 0.018, 0.129],
          ],
          8,
          1.2,
        );
      beam(2, [s * 0.694, -0.34, 0.087], [s * 0.694, 0.004, 0.087], 0.013, 0.013, 4, 1.02);
      block(3, [s * 0.711, 0.164, -0.035], 0.324, 0.109, 0.333, 0.024, 1.139);
      turned(
        2,
        [s * 0.711, 0.217, -0.035],
        [
          [0, 0.079],
          [0.067, 0.081],
          [0.182, 0.012],
        ],
        8,
        1.13,
      );
    }
    const arch = (y, z) =>
      all(15, (i) => {
        const a = (PI * i) / 14;
        return [0.713 * cos(a), y + 0.267 * sin(a), z];
      });
    tube(1, arch(0.093, -0.022), 0.123, 8);
    tube(3, arch(0.131, 0.054), 0.079, 8);
    tube(2, arch(0.179, 0.114), 0.031, 6);
    tube(2, arch(0.068, 0.119), 0.021, 6);
    disc(2, 0, 0.332, 0.094, 0.129, 0.092, 10, 1.077);
    disc(7, 0, 0.33, 0.158, 0.081, 0.053, 8, 1.24);
  },
);
model(
  'opera_rib',
  'Faceted mother-of-pearl roof panel with an ivory edge and a rose flute',
  ({ stack, material, beam, ball }) => {
    const rows = [
      [0.06, 0.011, 0.014],
      [0.64, 0.104, 0.129],
      [1.244, 0.205, 0.243],
      [1.41, 0.198, 0.25],
      [1.498, 0.126, 0.197],
      [1.55, 0.016, 0.027],
    ];
    function flute(k, sw, sz, z0, gain) {
      material(k);
      stack(
        rows.map(([y, w, d]) => orbit(8, (a) => [w * sw * cos(a), y, d * sz * sin(a) + z0 * d])),
        gain,
      );
    }
    flute(5, 1, 1, 0, 1.136);
    flute(4, 0.682, 0.33, 0.681, 1.06);
    flute(3, 0.249, 0.152, 0.907, 1.09);
    for (const s of sides) {
      const p = (i) => [s * rows[i][1] * 0.836, rows[i][0], 0.579 * rows[i][2]];
      for (let i = 1; i < 5; i++) beam(3, p(i), p(i + 1), 0.013, 0.013, 4, 1.079);
    }
    ball(7, [0, 1.379, 0.263], 0.05, 1.17);
  },
);
model(
  'opera_lyre',
  'Three-wire lyre with forked scroll arms, hung from the keystone',
  ({ beam, ball, tube, block }) => {
    beam(2, [0, 0.007, 0], [0, -0.092, 0], 0.017, 0.017);
    for (const s of sides) {
      tube(
        2,
        [
          [s * 0.129, -0.062, 0],
          [s * 0.098, -0.089, 0],
          [s * 0.111, -0.147, 0],
          [s * 0.171, -0.234, 0],
          [s * 0.148, -0.321, 0],
          [s * 0.089, -0.358, 0],
          [s * 0.006, -0.358, 0],
        ],
        0.025,
        8,
      );
      ball(3, [s * 0.126, -0.058, 0], 0.036, 1.11);
    }
    block(2, [0, -0.118, 0], 0.257, 0.048, 0.062, 0.01, 1.1);
    block(2, [0, -0.382, 0], 0.234, 0.057, 0.112, 0.024);
    for (const x of [-0.061, 0, 0.061])
      beam(3, [x, -0.121, 0.009], [x, -0.346, 0.009], 0.009, 0.009, 5, 1.35);
  },
);

// CRAB CANNERY. The stack collars sit on the roof and each claw has a
// separate joint at the edge of the enamel sign.
model('cannery_floor', 'Seawall and teal boiler room with six amber panes', (o) => {
  const { block, plank, beam, turned } = o;
  block(0, [0, -0.327, 0], 1.954, 0.112, 1.241, 0.058, 0.87);
  block(5, [0, 0.006, 0], 1.86, 0.731, 1.08, 0.081, 1.01);
  block(6, [0, -0.239, 0], 1.995, 0.112, 1.19, 0.05);
  for (const s of sides) {
    for (const x of [0.819, 0.164]) {
      block(1, [s * x, 0.024, 0.522], 0.083, 0.686, 0.146, 0.018);
      block(2, [s * x, -0.133, 0.548], 0.091, 0.053, 0.14, 0.012, 1.05);
    }
    plank(0, [s * 0.49, 0.051, 0.534], 0.547, 0.369, 0.094);
    for (let i = 0; i < 3; i++)
      plank(7, [s * 0.488 + 0.162 * (i - 1), 0.052, 0.591], 0.135, 0.268, 0.029, 1 + 0.109 * (i % 2));
    plank(3, [s * 0.485, -0.121, 0.584], 0.551, 0.048, 0.112);
    plank(0, [s * 0.93, 0.051, 0], 0.036, 0.39, 0.769);
    for (let i = -1; i <= 1; i++) plank(7, [s * 0.953, 0.047, 0.24 * i], 0.021, 0.311, 0.179, 1.06);
    // The curved copper return pipe comes out of the boiler room wall.
    const q = [
      [s * 0.924, -0.188, -0.344],
      [s * 1.054, -0.188, -0.344],
      [s * 1.054, 0.381, -0.344],
      [s * 0.845, 0.381, -0.344],
    ];
    for (let i = 0; i < 3; i++) beam(1, q[i], q[i + 1], 0.068, 0.068, 8, 1.07);
    for (const y of [-0.13, 0.314])
      turned(
        2,
        [s * 1.054, y, -0.344],
        [
          [-0.028, 0.081],
          [0.028, 0.081],
        ],
        8,
      );
  }
  plank(3, [0, 0.294, 0.527], 1.696, 0.057, 0.101);
  // A roller shutter for the loading bay. Two feed pipes turn the corners.
  block(0, [0, 0.012, -0.552], 0.911, 0.517, 0.113, 0.044);
  for (let i = 0; i < 6; i++) plank(6, [0, -0.163 + 0.069 * i, -0.616], 0.749, 0.061, 0.032, 1 - 0.052 * i);
  for (const s of sides) {
    plank(2, [s * 0.421, 0.011, -0.624], 0.043, 0.482, 0.049);
    const a = [s * 0.638, -0.181, -0.636],
      b = [s * 0.638, 0.217, -0.636];
    beam(1, [s * 0.638, -0.181, -0.532], a, 0.073, 0.073, 8);
    beam(1, a, b, 0.073, 0.073, 8);
    beam(1, b, [s * 0.638, 0.217, -0.453], 0.073, 0.073, 8);
    for (const y of [-0.111, 0.157])
      beam(2, [s * 0.638, y, -0.636], [s * 0.638, y + 0.039, -0.636], 0.094, 0.094, 8);
    plank(7, [s * 0.241, 0.246, -0.621], 0.141, 0.051, 0.057);
  }
  roundWindow(o, 0, 0.051, 0.584, 0.141, 6);
  block(2, [0, -0.219, 0.619], 0.287, 0.091, 0.197, 0.021);
});
model(
  'cannery_roof',
  'Standing seams and two rounded copper chimney sockets',
  ({ block, plank, turned, beam }) => {
    block(1, [0, -0.081, 0], 2.124, 0.143, 1.362, 0.045, 0.992);
    block(6, [0, 0.018, 0], 2.041, 0.141, 1.309, 0.041, 1.052);
    block(2, [0, -0.032, 0], 2.141, 0.042, 1.383, 0.021, 1.026);
    block(5, [0, 0.118, 0], 1.759, 0.143, 0.98, 0.083, 1.073);
    for (let i = -4; i < 5; i++) {
      const x = i * 0.194;
      beam(5, [x, 0.072, 0.649], [x, 0.184, 0.45], 0.034, 0.034, 6, 1.212);
      beam(5, [x, 0.072, -0.649], [x, 0.184, -0.45], 0.034, 0.034, 6, 1.14);
    }
    for (const x of [-0.617, 0.617]) {
      turned(
        1,
        [x, 0.095, -0.211],
        [
          [0.047, 0.213],
          [0.12, 0.203],
          [0.228, 0.169],
        ],
        10,
        1.066,
      );
      turned(
        2,
        [x, 0.095, -0.211],
        [
          [0.167, 0.195],
          [0.221, 0.195],
        ],
        10,
        1.082,
      );
    }
  },
);
model('stack', 'Riveted striped furnace flue with a hollow enamel lip', ({ turned, beam }) => {
  const c = [0, 0, 0];
  for (let i = 0; i < 5; i++) {
    const y = i * 0.153;
    turned(
      i % 2 ? 3 : 4,
      c,
      [
        [y, 0.157 - i * 0.006],
        [y + 0.153, 0.151 - i * 0.006],
      ],
      10,
      1.11,
    );
  }
  turned(
    1,
    c,
    [
      [0.744, 0.136],
      [0.829, 0.18],
      [0.898, 0.18],
    ],
    10,
    1.14,
  );
  turned(
    2,
    c,
    [
      [0.842, 0.194],
      [0.903, 0.194],
      [0.92, 0.167],
    ],
    10,
    1.085,
  );
  turned(
    0,
    c,
    [
      [0.921, 0.121],
      [0.928, 0.121],
    ],
    10,
    0.676,
  );
  for (const y of [0.076, 0.68])
    turned(
      2,
      c,
      [
        [y, 0.17],
        [y + 0.029, 0.17],
      ],
      10,
      1.013,
    );
});
model(
  'crab',
  'Red enamel crab with paired eye stalks and six bent legs',
  ({ ball, beam, cut, disc, plank }) => {
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        const a = [s * 0.317, -0.021 - i * 0.06, 0.018],
          b = [s * (0.613 - 0.039 * i), -0.048 - i * 0.078, 0.015],
          c = [s * (0.657 - 0.034 * i), -0.156 - i * 0.075, 0.015];
        beam(4, a, b, 0.042, 0.033, 6, 1.143);
        beam(4, b, c, 0.037, 0.008, 6, 1.103);
      }
      beam(4, [s * 0.143, 0.131, 0.086], [s * 0.209, 0.273, 0.101], 0.029, 0.033, 6, 1.24);
      ball(3, [s * 0.205, 0.244, 0.153], [0.092, 0.117, 0.087], 1.119);
      disc(0, s * 0.192, 0.245, 0.232, 0.044, 0.034, 9, 0.727);
      disc(3, s * 0.192 - 0.008, 0.262, 0.252, 0.016, 0.012, 6, 1.241);
    }
    ball(4, [0, 0, 0], [0.474, 0.253, 0.221], 1.045, 12);
    ball(2, [0, -0.096, 0.069], [0.342, 0.148, 0.165], 1.038, 10);
    plank(0, [0, -0.048, 0.239], 0.095, 0.021, 0.009);
    for (const s of sides) beam(0, [0, -0.046, 0.242], [s * 0.105, -0.011, 0.236], 0.013, 0.011, 4);
  },
);
for (const s of sides)
  model(
    s < 0 ? 'claw_l' : 'claw_r',
    'Split crab pincer on a knuckle with a hinged upper tine',
    ({ cut, ball, beam, disc }) => {
      const mirror = (p) => p.map(([x, y]) => [s * x, y]);
      beam(4, [0, 0, 0], [s * 0.17, 0.047, 0.0], 0.06, 0.077, 7, 1.143);
      disc(2, 0, 0, 0.034, 0.093, 0.142, 9, 1.101);
      disc(0, 0, 0, 0.121, 0.042, 0.031, 8);
      ball(4, [s * 0.254, 0.135, 0], [0.212, 0.196, 0.124], 1.098, 9);
      cut(
        4,
        mirror([
          [0.081, 0.115],
          [0.189, 0.119],
          [0.245, 0.392],
          [0.182, 0.51],
          [0.083, 0.436],
          [0.027, 0.286],
        ]),
        0,
        0.162,
        1.24,
      );
      cut(
        4,
        mirror([
          [0.235, 0.147],
          [0.482, 0.142],
          [0.526, 0.271],
          [0.432, 0.449],
          [0.356, 0.473],
          [0.341, 0.324],
        ]),
        0,
        0.165,
        1.14,
      );
      cut(
        3,
        mirror([
          [0.324, 0.31],
          [0.354, 0.245],
          [0.394, 0.369],
          [0.362, 0.428],
        ]),
        0.087,
        0.022,
        1.17,
      );
      beam(3, [s * 0.081, 0.239, 0.092], [s * 0.129, 0.394, 0.092], 0.018, 0.011, 5, 1.2);
    },
  );
model('tin', 'Ribbed sample tin with a blue label and a fish silhouette', ({ turned, cut, disc }) => {
  const c = [0, 0, 0];
  turned(
    6,
    c,
    [
      [-0.227, 0.17],
      [0.227, 0.17],
    ],
    12,
  );
  for (const y of [-0.181, 0.167])
    turned(
      2,
      c,
      [
        [y - 0.034, 0.186],
        [y + 0.036, 0.186],
      ],
      12,
    );
  turned(
    3,
    c,
    [
      [0.201, 0.187],
      [0.231, 0.187],
      [0.25, 0.166],
    ],
    12,
    1.13,
  );
  cut(
    3,
    [
      [-0.104, 0],
      [-0.022, -0.055],
      [0.075, -0.012],
      [0.075, 0.016],
      [-0.022, 0.06],
    ],
    0.171,
    0.022,
    1.12,
  );
  cut(
    3,
    [
      [0.049, 0.003],
      [0.118, 0.057],
      [0.118, -0.054],
    ],
    0.155,
    0.028,
    1.01,
  );
  disc(0, -0.049, 0.009, 0.188, 0.013, 0.011, 6);
});

// WHALE DRYDOCK. The opening is clear from the slipway to the back
// wall. Each half gets a curved ivory cheek, a row of windows and a fin.
model('dock_slip', 'Timber slipway with two steel rails and a wet landing', ({ block, plank, beam }) => {
  block(0, [0, -0.03, -0.054], 1.867, 0.116, 1.227, 0.05, 0.89);
  block(5, [0, 0.015, 0.277], 1.053, 0.089, 1.259, 0.045, 1.07);
  for (const s of sides) {
    block(1, [s * 0.713, 0.053, -0.039], 0.417, 0.176, 1.356, 0.053);
    plank(3, [s * 0.491, 0.077, 0.29], 0.069, 0.11, 1.196, 1.06);
    plank(0, [s * 0.419, 0.067, 0.323], 0.084, 0.032, 1.119);
    for (let i = 0; i < 5; i++)
      plank(
        3,
        [s * (0.271 + 0.027 * sin(i * 2)), 0.069, 0.185 + i * 0.163],
        i % 3 === 2 ? 0.238 : 0.113,
        0.011,
        0.028,
        1.17,
      );
    beam(2, [s * 0.551, 0.159, -0.615], [s * 0.551, 0.159, 0.647], 0.036, 0.036, 7, 1.06);
  }
});
for (const s of sides)
  model(s < 0 ? 'dock_l' : 'dock_r', 'Pearl cheek wall and a row of amber portholes', (o) => {
    const { block, plank, cut, beam, disc } = o;
    block(4, [0, 0.003, 0], 0.387, 0.721, 1.174, 0.09, 1.04);
    block(5, [0, -0.216, 0], 0.415, 0.24, 1.214, 0.039);
    block(3, [0, -0.29, 0], 0.438, 0.117, 1.238, 0.045);
    for (let i = 0; i < 3; i++) {
      const z = (i - 1) * 0.334;
      beam(2, [s * 0.18, 0.036, z], [s * 0.218, 0.036, z], 0.123, 0.123, 10, 1.097);
      beam(7, [s * 0.213, 0.036, z], [s * 0.239, 0.036, z], 0.093, 0.089, 10, 1.078);
      plank(0, [s * 0.211, -0.206, z], 0.023, 0.025, 0.203, 0.97);
    }
    // In profile the inner arch is the whale's lower lip.
    cut(
      3,
      [
        [s * 0.139, -0.321],
        [s * 0.138, 0.291],
        [-s * 0.097, 0.437],
        [-s * 0.335, 0.437],
        [-s * 0.211, 0.139],
        [-s * 0.191, -0.304],
      ],
      0.548,
      0.153,
      1.061,
    );
    for (let i = 0; i < 3; i++) plank(5, [s * (-0.079 + 0.069 * i), -0.14, 0.627], 0.02, 0.239, 0.017);
    roundWindow(o, s * 0.078, 0.151, 0.627, 0.086);
  });
model(
  'dock_roof',
  'Blue whale forehead with an ivory brow and two glass eyes',
  ({ turned, disc, beam, tube, ball }) => {
    turned(
      4,
      [0, 0, 0],
      [
        [-0.172, 0.981, 0.641],
        [-0.086, 1.043, 0.754],
        [0.186, 0.961, 0.75],
        [0.343, 0.788, 0.63],
        [0.459, 0.56, 0.44],
        [0.512, 0.274, 0.26],
      ],
      16,
      1.099,
      PI / 16,
    );
    turned(
      5,
      [0, 0, 0],
      [
        [-0.184, 0.955, 0.659],
        [-0.117, 1.026, 0.747],
        [-0.09, 1.047, 0.764],
      ],
      16,
      1.107,
      PI / 16,
    );
    tube(
      3,
      all(15, (i) => {
        const a = (i - 7) * 0.146;
        return [1.023 * sin(a), -0.17 - 0.091 * sin(a) ** 2, 0.738 * cos(a)];
      }),
      0.061,
      7,
    );
    for (const s of sides) {
      const x = s * 0.562;
      ball(0, [x, 0.096, 0.613], [0.115, 0.134, 0.074], 0.81, 10);
      disc(7, x - 0.015, 0.125, 0.687, 0.04, 0.018, 8, 1.39);
      disc(3, x + 0.017, 0.073, 0.686, 0.019, 0.019, 7, 1.126);
      for (let i = 0; i < 3; i++)
        disc(
          5,
          s * (0.267 + i * 0.119),
          0.271 + 0.048 * cos(i * 2),
          0.627 - 0.024 * i,
          0.034 - 0.004 * i,
          0.049,
          8,
          1.109,
        );
    }
  },
);
model('dock_back', 'Planked stern wall with narrow skylights', ({ block, plank }) => {
  block(4, [0, 0, 0], 1.551, 0.947, 0.167, 0.073);
  for (let i = -3; i <= 3; i++) {
    plank(0, [i * 0.185, -0.029, 0.087], 0.163, 0.773, 0.024, 0.89);
    plank(7, [i * 0.185, 0.135, 0.103], 0.071, 0.232, 0.023);
    plank(5, [i * 0.185, -0.017, -0.097], 0.088, 0.664, 0.046);
  }
});
for (const s of sides)
  model(s < 0 ? 'fin_l' : 'fin_r', 'Hinged pectoral fin with pale ventral stripe', ({ cut, disc }) => {
    const m = (xy) => xy.map(([x, y]) => [s * x, y]);
    cut(
      4,
      m([
        [-0.043, -0.045],
        [0.173, -0.191],
        [0.492, -0.243],
        [0.445, -0.109],
        [0.257, 0.057],
        [0.079, 0.107],
      ]),
      0,
      0.158,
      1.134,
    );
    cut(
      5,
      m([
        [0.094, -0.053],
        [0.234, -0.158],
        [0.401, -0.19],
        [0.282, -0.087],
      ]),
      0.081,
      0.023,
      1.21,
    );
    disc(2, 0, 0, 0.084, 0.116, 0.067, 12);
    disc(3, 0, 0, 0.125, 0.066, 0.045, 9, 1.046);
  });
model('dock_flukes', 'Two forked tail flukes on a raised, tapered peduncle', ({ cut, turned, beam }) => {
  turned(
    4,
    [0, 0, 0],
    [
      [0, 0.113, 0.151],
      [0.296, 0.141, 0.117],
      [0.535, 0.105, 0.127],
      [0.678, 0.182, 0.121],
    ],
    9,
    1.07,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.188, 0.144, 0.148],
      [0.271, 0.163, 0.156],
    ],
    9,
    1.21,
  );
  for (const s of sides) {
    const m = (xy) => xy.map(([x, y]) => [s * x, y]);
    cut(
      4,
      m([
        [0, 0.576],
        [0.271, 0.59],
        [0.546, 0.769],
        [0.669, 0.966],
        [0.314, 0.949],
        [0.085, 0.854],
        [0, 0.726],
      ]),
      0,
      0.153,
      1.16,
    );
    cut(
      5,
      m([
        [0.062, 0.668],
        [0.265, 0.654],
        [0.55, 0.852],
        [0.318, 0.819],
      ]),
      0.08,
      0.014,
      1.087,
    );
    beam(7, [s * 0.622, 0.938, 0.021], [s * 0.351, 0.933, 0.016], 0.021, 0.022, 5, 1.076);
  }
});
model(
  'dinghy',
  'Striped vermilion dinghy with oars, thwart and a small pennant',
  ({ turned, plank, beam, cut }) => {
    const at = [0, 0, 0];
    turned(
      6,
      at,
      [
        [-0.039, 0.136, 0.234],
        [0.042, 0.226, 0.403],
        [0.141, 0.257, 0.444],
      ],
      10,
      1.12,
    );
    turned(
      3,
      at,
      [
        [0.115, 0.265, 0.451],
        [0.145, 0.269, 0.462],
        [0.157, 0.243, 0.427],
      ],
      10,
      1.14,
    );
    turned(
      1,
      at,
      [
        [0.15, 0.191, 0.344],
        [0.163, 0.195, 0.343],
      ],
      10,
      0.831,
    );
    for (const z of [-0.135, 0.121]) plank(2, [0, 0.184, z], 0.404, 0.047, 0.071, 1.04);
    beam(1, [0, 0.151, -0.19], [0, 0.59, -0.19], 0.024, 0.016);
    cut(
      6,
      [
        [0, 0.585],
        [0.222, 0.524],
        [0, 0.452],
      ],
      -0.196,
      0.026,
      1.17,
    );
    for (const s of sides)
      beam(1, [s * 0.151, 0.147, -0.138], [s * 0.278, 0.198, 0.243], 0.023, 0.027, 6, 1.038);
  },
);

// TIDE CLOCK. The brass hand pivots on the central spindle. The two
// arms curl in opposite directions and carry small luminous suckers.
model(
  'clock_socket',
  'Octagonal foundation on three shallow brass-edged steps',
  ({ block, turned, plank }) => {
    block(0, [0, -0.152, 0], 1.674, 0.136, 1.229, 0.065, 0.96);
    block(2, [0, -0.071, 0], 1.61, 0.056, 1.19, 0.032);
    block(5, [0, 0.002, 0], 1.552, 0.137, 1.134, 0.07, 0.97);
    block(0, [0, 0.124, 0], 1.364, 0.141, 1.052, 0.073, 0.936);
    for (let i = 0; i < 3; i++)
      plank(2, [0, -0.111 + i * 0.083, 0.661 - 0.073 * i], 0.713 - i * 0.063, 0.089, 0.148);
    for (const s of sides) {
      const at = [s * 0.694, 0, 0.451];
      turned(
        1,
        at,
        [
          [0, 0.155],
          [0.11, 0.136],
          [0.203, 0.131],
        ],
        8,
      );
      turned(
        2,
        at,
        [
          [0.166, 0.151],
          [0.219, 0.146],
        ],
        8,
        1.061,
      );
    }
  },
);
model(
  'clock_body',
  'Night-blue clock tower with gold verticals and a row of slit windows',
  ({ turned, beam, plank, block, cut }) => {
    turned(
      5,
      [0, 0, 0],
      [
        [-0.58, 0.753, 0.558],
        [-0.488, 0.753, 0.558],
        [-0.413, 0.647, 0.46],
        [0.396, 0.565, 0.408],
        [0.476, 0.683, 0.475],
        [0.579, 0.68, 0.467],
      ],
      8,
      1.12,
      PI / 8,
    );
    for (const s of sides) {
      beam(2, [s * 0.592, -0.471, 0.178], [s * 0.536, 0.433, 0.155], 0.043, 0.037, 7);
      for (let i = -1; i <= 1; i++) {
        const y = i * 0.184 + 0.01;
        block(0, [s * 0.571, y, 0], 0.053, 0.142, 0.218, 0.017);
        block(7, [s * 0.59, y, 0.002], 0.044, 0.094, 0.153, 0.017, 1.06);
      }
    }
    // A pair of access ladders flank four illuminated gauges.
    for (const s of sides) {
      beam(2, [s * 0.143, -0.471, -0.499], [s * 0.143, 0.391, -0.436], 0.021, 0.021, 6);
      beam(2, [s * 0.51, -0.439, -0.187], [s * 0.474, 0.41, -0.147], 0.026, 0.029, 7);
    }
    for (let i = 0; i < 6; i++) {
      const y = i * 0.137 - 0.382,
        z = -0.5 + (y + 0.471) * 0.073;
      beam(1, [-0.173, y, z], [0.173, y, z], 0.019, 0.019, 6, 1.139);
      if (i < 4) plank(7, [0, y + 0.065, z + 0.051], 0.133, 0.051, 0.061, 1.092);
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.147;
      cut(
        0,
        [
          [x - 0.059, -0.476],
          [x + 0.059, -0.476],
          [x + 0.059, -0.255],
          [x, -0.172],
          [x - 0.059, -0.255],
        ],
        0.46,
        0.058,
        0.85,
      );
      cut(
        7,
        [
          [x - 0.035, -0.45],
          [x + 0.035, -0.45],
          [x + 0.035, -0.268],
          [x, -0.227],
          [x - 0.035, -0.268],
        ],
        0.503,
        0.025,
        1.182,
      );
    }
    for (const y of [-0.48, 0.433])
      turned(
        2,
        [0, y, 0],
        [
          [-0.028, 0.687, 0.505],
          [0.022, 0.685, 0.497],
        ],
        8,
        1.116,
        PI / 8,
      );
  },
);
model(
  'clock_bezel',
  'Ivory tide face and the bronze handles of a ship wheel',
  ({ disc, beam, plank, ball, cut }) => {
    disc(0, 0, 0, -0.06, 0.582, 0.19, 24, 0.85, PI / 24);
    disc(2, 0, 0, 0.029, 0.559, 0.129, 24, 1.049, PI / 24);
    disc(3, 0, 0, 0.098, 0.475, 0.052, 24, 1.137, PI / 24);
    disc(5, 0, 0, 0.117, 0.416, 0.026, 24, 1.11, PI / 24);
    disc(0, 0, 0, 0.128, 0.374, 0.019, 24, 1.081, PI / 24);
    orbit(12, (a, i) => {
      const point = (r, z) => [sin(a) * r, cos(a) * r, z];
      beam(
        3,
        point(0.303, 0.151),
        point(0.38, 0.151),
        i % 3 ? 0.013 : 0.021,
        i % 3 ? 0.019 : 0.029,
        5,
        1.136,
      );
      if (i % 2 !== 0) {
        beam(1, point(0.511, -0.063), point(0.704, -0.063), 0.036, 0.031);
        ball(2, point(0.708, -0.062), 0.059, 1.17);
      }
    });
    // Upper and lower semicircles refer to high and low tide.
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        const x = s * (i + 0.5) * 0.071;
        plank(7, [x, -0.177 + 0.034 * sin(i * 2), 0.153], 0.067, 0.031, 0.023, 1.092);
      }
    }
    disc(2, 0, 0.216, 0.143, 0.059, 0.038, 12, 1.214);
  },
);
model(
  'moon_hand',
  'Moon pointer and a diamond counterweight on a brass spindle',
  ({ disc, cut, beam, ball }) => {
    beam(2, [0, -0.203, 0], [0, 0.301, 0], 0.034, 0.025, 8, 1.17);
    cut(
      7,
      [
        [-0.048, -0.195],
        [0, -0.271],
        [0.047, -0.195],
        [0, -0.153],
      ],
      0,
      0.069,
      1.31,
    );
    disc(1, 0, 0, 0.01, 0.109, 0.098, 12);
    disc(2, 0, 0, 0.058, 0.077, 0.037, 10, 1.26);
    disc(7, 0, 0, 0.084, 0.039, 0.027, 8, 1.11);
    for (let i = 0; i < 7; i++) {
      const a = -0.98 + i * 0.333,
        b = a + 0.34;
      beam(
        3,
        [0.095 * cos(a), 0.324 + 0.095 * sin(a), 0],
        [0.095 * cos(b), 0.324 + 0.095 * sin(b), 0],
        0.006 + 0.023 * sin((PI * i) / 7),
        0.006 + 0.023 * sin((PI * (i + 1)) / 7),
        5,
        1.224,
      );
    }
    ball(7, [-0.018, 0.324, 0], 0.048, 1.15);
  },
);
for (const s of sides)
  model(
    s < 0 ? 'curl_l' : 'curl_r',
    'Curled tentacle with a line of tapering enamel studs',
    ({ tube, ball, disc, turned }) => {
      const path = [
        [0, -0.042, 0],
        [s * 0.129, 0.079, 0],
        [s * 0.326, 0.151, 0.0],
        [s * 0.523, 0.282, 0],
        [s * 0.604, 0.461, 0],
        ...all(16, (i) => {
          const a = PI * (0.022 + i * 0.107),
            r = 0.267 - 0.011 * i;
          return [s * (0.346 + r * cos(a)), 0.586 + r * sin(a), 0];
        }),
      ];
      const width = (t) => 0.036 + 0.105 * (1 - t);
      tube(1, path, width, 8);
      for (let i = 2; i < path.length - 1; i += 2) {
        const [x, y, z] = path[i],
          r = width(i / (path.length - 1));
        disc(2, x, y, r * 0.881, r * 0.563, 0.056, 8, 1.24);
        disc(7, x, y, r * 0.95 + 0.03, r * 0.271, 0.023, 7, 1.115);
      }
      ball(4, path.at(-1), 0.051, 1.088);
    },
  );
model(
  'clock_dome',
  'Violet cap with a scalloped rim and eight brass ribs',
  ({ turned, beam, ball, disc }) => {
    const c = [0, 0, 0];
    turned(
      0,
      c,
      [
        [-0.17, 0.694, 0.605],
        [-0.087, 0.712, 0.624],
        [-0.038, 0.647, 0.549],
      ],
      12,
      1.02,
      PI / 12,
    );
    turned(
      2,
      c,
      [
        [-0.101, 0.736, 0.655],
        [-0.062, 0.736, 0.655],
        [-0.028, 0.695, 0.604],
      ],
      12,
      1.108,
      PI / 12,
    );
    turned(
      4,
      c,
      [
        [-0.037, 0.618, 0.539],
        [0.186, 0.606, 0.502],
        [0.388, 0.471, 0.392],
        [0.51, 0.279, 0.221],
        [0.537, 0.136, 0.129],
      ],
      12,
      1.138,
      PI / 12,
    );
    orbit(8, (a, i) => {
      const p = (r, y) => [r * cos(a), y, r * 0.853 * sin(a)];
      beam(2, p(0.624, -0.043), p(0.601, 0.182), 0.018, 0.02, 5, 1.09);
      beam(2, p(0.601, 0.182), p(0.482, 0.384), 0.021, 0.023, 5, 1.165);
      beam(2, p(0.482, 0.384), p(0.273, 0.509), 0.023, 0.026, 5, 1.24);
      ball(6, p(0.655, -0.043), 0.084, 1.09);
    });
    for (const s of sides) {
      disc(3, s * 0.214, 0.147, 0.472, 0.093, 0.101, 12, 1.159);
      disc(0, s * 0.211, 0.144, 0.542, 0.047, 0.052, 10, 0.79);
      disc(7, s * 0.216 - 0.012, 0.158, 0.569, 0.017, 0.016, 8, 1.297);
    }
  },
);
model('clock_crown', 'Cut crystal finial on a short weathered socket', ({ turned, beam, ball }) => {
  const c = [0, 0, 0];
  turned(
    2,
    c,
    [
      [0, 0.196],
      [0.055, 0.147],
      [0.122, 0.122],
      [0.16, 0.152],
    ],
    10,
    1.103,
  );
  turned(
    7,
    c,
    [
      [0.122, 0.041],
      [0.231, 0.114],
      [0.419, 0.009],
    ],
    6,
    1.089,
  );
});
