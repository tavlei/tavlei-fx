// Four clockwork hazards. Local Y is up. The impact point is above the centre of each plate.
// Node pivots are shared by the effect and the preview animation.
// node tools/meshes/devices.mjs [--check]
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
  coral = '741a38 c92b35 fe4939 ffbd6a',
  aqua = '085676 0e8ca5 23daee d7ffff',
  leaves = '123e40 09806c 28c371 c4fa6a',
  purple = '351557 6a388b aa70da f8cdff',
  lamp = 'c23c14 eb8821 ffe66c ffffe1';
const palettes = {
  forge: [ink, '501636 973034 d55d27 ffbd4a', brass, cream, coral, '1d2f4d 405477 7791b0 d7f2ff', aqua, lamp],
  iris: [
    ink,
    '202e56 35537b 6e90a0 cce5d4',
    brass,
    cream,
    '12415a 077e7b 0fc49a afff90',
    leaves,
    '86355a eb5c60 ffbc54 fff69a',
    '1fb57f 6cfa8a edff80 ffffff',
  ],
  rams: [
    ink,
    timber,
    brass,
    cream,
    '0c4f65 107b8c 21b3b5 84f6dc',
    '174364 487895 97bdce e2faff',
    coral,
    lamp,
  ],
  owl: [
    ink,
    '481945 823090 c650ab ffb3db',
    brass,
    cream,
    purple,
    '1a0f5d 4525a5 735adb e9bbff',
    aqua,
    '2872ef 82e2ff d8f9ff ffffff',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'device_' + name,
    'Eight painted ramps for the ' + name + ' mechanism. The face normal selects the light level.',
    () => 1,
    {
      side: 160,
      samples: 1,
      palette: (_l, u, v) => {
        const k = Math.min(7, Math.floor(v * 8)),
          row = bands[k];
        const wood = k === 1;
        const grit = (noise(u * (wood ? 9 : 25), v * (wood ? 283 : 74), 39) - 0.5) * (wood ? 0.14 : 0.063);
        const m = 2.998 * clamp((u - 0.08) * 1.064 + grit),
          i = Math.floor(m);
        return row[i].map((x, j) => x + (row[i + 1][j] - x) * (m - i));
      },
    },
  );
}
paint(
  'device_haze',
  'Contact shadow and soft bloom under the base',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);

paint(
  'device_star',
  'Four sharp points fading into a small bright core',
  (x, y) => {
    const r = abs(x) + abs(y) + 5.71 * abs(x * y);
    return clamp((0.91 - r) * 8.682) * (1 - clamp(r) * 0.391);
  },
  { side: 96 },
);
paint(
  'device_ring',
  'Split warning ring with three arrowheads on each side',
  (x, y) => {
    const d = hypot(x, y),
      a = Math.atan2(y, x);
    const band = abs(sin(3 * a)),
      tip = clamp((0.199 - abs(d - 0.697) - band * 0.24) * 16);
    return max(
      tip,
      clamp((0.045 - abs(d - 0.508)) * 46) * clamp(band * 4),
      clamp((0.031 - abs(d - 0.873)) * 49),
    );
  },
  { side: 112 },
);
paint(
  'device_puff',
  'Small steam cloud with a scalloped edge',
  (x, y) => {
    const a = Math.atan2(y, x),
      d = hypot(x, y);
    return clamp((0.79 - d + 0.114 * sin(5 * a) + 0.037 * cos(8 * a)) * 6);
  },
  { side: 92 },
);

paint(
  'device_arc',
  'Branching electric stroke between the drum and an outstretched wing',
  (x, y) => {
    const branch = (points, width) => {
      let nearest = 10;
      for (let j = 1; j < points.length; j++) {
        const [u, v] = points[j - 1],
          dx = points[j][0] - u,
          dy = points[j][1] - v;
        const t = clamp(((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy));
        nearest = min(nearest, hypot(x - u - dx * t, y - v - dy * t));
      }
      return clamp((width - nearest) * 98);
    };
    const trunk = [
      [-0.023, -0.882],
      [0.179, -0.391],
      [-0.092, -0.286],
      [0.139, -0.146],
      [-0.078, 0.121],
      [0.097, 0.537],
      [-0.133, 0.925],
    ];
    return max(
      branch(trunk, 0.033),
      branch([trunk[2], [-0.451, -0.136], [-0.412, 0.063], [-0.757, 0.436]], 0.022),
      branch([trunk[4], [0.417, 0.155], [0.353, 0.317], [0.704, 0.546]], 0.018),
    );
  },
  { side: 124 },
);

function model(name, description, build) {
  shape('device_' + name, description, ({ material, lathe, stack, bevel }) => {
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

    build({
      material,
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
    });
  });
}
const sides = [-1, 1];

// The bearing columns never cross the travel of the die. Its lower edge
// touches the flat top of the anvil at y=.646. The blade runs in the rear slot.
model(
  'forge_gate',
  'Blackened steel furnace, clinker-red braces, twin brass steam pipes and stepped anvil',
  (f) => {
    const { block, disc, plank, rail, turned, emblem, tube } = f;
    block(0, [0, 0.124, 0], 3.228, 0.19, 1.815, 0.095);
    block(2, [0, 0.229, 0], 3.229, 0.082, 1.812, 0.046);
    block(1, [0, 0.31, 0], 3.108, 0.147, 1.69, 0.056);
    block(0, [0, 0.413, 0.091], 1.542, 0.119, 1.268, 0.036);
    block(2, [0, 0.51, 0.091], 1.444, 0.128, 1.067, 0.046);
    block(5, [0, 0.593, 0.091], 1.498, 0.106, 1.146, 0.042);
    for (let i = -3; i <= 3; i++) rail(0, [i * 0.32, 0.313, 0.85], 0.081, 0.151, 0.031, -0.55);
    for (const s of sides) {
      const x = s * 1.118;
      block(0, [x, 0.49, -0.165], 0.694, 0.279, 1.163, 0.071);
      block(5, [x, 1.579, -0.331], 0.497, 2.063, 0.668, 0.058);
      plank(0, [x, 1.6, 0.009], 0.33, 1.91, 0.036);
      plank(7, [x, 1.63, 0.029], 0.237, 1.762, 0.021);
      for (let j = 0; j < 7; j++) plank(0, [x, 0.907 + 0.218 * j, 0.055], 0.312, 0.048, 0.035);
      for (const y of [0.671, 2.503]) {
        block(1, [x, y, -0.225], 0.664, 0.309, 1.019, 0.061);
        block(2, [x, y + 0.116, -0.225], 0.684, 0.058, 1.043, 0.048);
        disc(0, x, y - 0.028, 0.303, 0.104, 0.05, 8);
        disc(5, x, y - 0.028, 0.337, 0.064, 0.04, 6);
      }
      // Pressure pipe from the plinth to the open valve at the top.
      tube(
        1,
        [
          [x, 0.64, -0.4],
          [s * 1.53, 0.604, -0.4],
          [s * 1.704, 0.78, -0.4],
          [s * 1.704, 2.094, -0.4],
          [s * 1.57, 2.229, -0.4],
          [x, 2.229, -0.4],
        ],
        0.139,
        9,
      );
      for (const y of [0.856, 1.937])
        turned(
          2,
          [s * 1.704, y, -0.4],
          [
            [-0.055, 0.165],
            [0.054, 0.165],
          ],
          9,
        );
      turned(
        0,
        [x, 2.735, -0.321],
        [
          [0, 0.181],
          [0.19, 0.181],
          [0.31, 0.257],
          [0.4, 0.268],
        ],
        9,
      );
      turned(
        2,
        [x, 3.097, -0.321],
        [
          [-0.054, 0.289],
          [0.042, 0.289],
        ],
        9,
      );
      turned(
        7,
        [x, 3.146, -0.321],
        [
          [0, 0.205],
          [0.019, 0.201],
        ],
        9,
        1.3,
      );
    }
    block(0, [0, 2.708, -0.106], 2.967, 0.214, 1.023, 0.071);
    block(2, [0, 2.833, -0.222], 2.892, 0.074, 0.741, 0.031);
    block(0, [0, 3.039, -0.108], 0.681, 0.928, 0.753, 0.065);
    block(1, [0, 3.399, -0.108], 0.723, 0.178, 0.776, 0.066);
    block(2, [0, 3.272, -0.108], 0.712, 0.058, 0.772, 0.024);
    block(1, [0, 2.712, 0.434], 1.748, 0.309, 0.201, 0.061);
    for (const s of sides) {
      for (let i = 0; i < 2; i++) disc(2, s * (0.534 + 0.231 * i), 2.71, 0.539, 0.076, 0.07, 6);
      rail(2, [s * 0.289, 2.727, 0.551], 0.199, 0.067, 0.041, s * 0.61);
    }
    disc(0, 0, 2.749, 0.561, 0.298, 0.105, 10);
    disc(2, 0, 2.749, 0.614, 0.247, 0.057, 10);
    disc(4, 0, 2.749, 0.646, 0.196, 0.041, 9);
    emblem(7, 0, 2.749, 0.681, 0.186, 0.44, 4);
  },
);
model('forge_die', 'Firebox with a toothed rack on the back and a flat brass press face', (f) => {
  const { block, disc, rail, plank } = f;
  block(2, [0, 0.083, 0.091], 1.291, 0.166, 0.972, 0.029);
  block(0, [0, 0.239, 0.091], 1.447, 0.175, 1.08, 0.037);
  block(1, [0, 0.42, 0.091], 1.621, 0.278, 1.146, 0.042);
  block(2, [0, 0.552, 0.091], 1.486, 0.061, 1.061, 0.027);
  for (const s of sides) {
    disc(0, 0.639 * s, 0.409, 0.684, 0.107, 0.028);
    disc(5, 0.639 * s, 0.409, 0.71, 0.069, 0.041, 6);
    for (let i = 0; i < 2; i++)
      rail(7, [s * (0.319 - 0.169 * i), 0.432, 0.673], 0.084, 0.185, 0.053, -s * 0.43);
    block(5, [s * 0.282, 0.619, -0.12], 0.179, 0.174, 0.42, 0.03);
  }
  block(0, [0, 0.63, -0.116], 0.726, 0.171, 0.561, 0.039);
  block(5, [0, 1.059, -0.108], 0.391, 0.826, 0.473, 0.022);
  for (let k = 0; k < 6; k++) plank(0, [0, 0.787 + k * 0.13, 0.14], 0.313, 0.075, 0.041);
});

model(
  'forge_sleeve',
  'Intermediate brass sleeve between the fixed crown and the moving rack',
  ({ block }) => {
    block(1, [0, 0.424, -0.108], 0.501, 0.848, 0.581, 0.031);
    block(2, [0, 0.076, -0.108], 0.565, 0.121, 0.625, 0.024);
  },
);

// Six leaves meet over the well. Pivot local +X points toward the centre.
// Each leaf opens about local Z, so its outer tip clears the ring as it rises.
model('iris_well', 'Jade and basalt rosette with six bronze sockets and concentric recessed bands', (f) => {
  const { turned, beam, ball, block } = f;
  turned(
    0,
    [0, 0, 0],
    [
      [0.025, 1.526],
      [0.117, 1.7],
      [0.222, 1.691],
      [0.284, 1.49],
    ],
    12,
    1,
    PI / 12,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.153, 1.716],
      [0.209, 1.716],
    ],
    12,
    1,
    PI / 12,
  );
  turned(
    1,
    [0, 0, 0],
    [
      [0.271, 1.476],
      [0.375, 1.502],
      [0.464, 1.445],
      [0.472, 1.411],
    ],
    12,
    1,
    PI / 12,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.474, 1.322],
      [0.507, 1.321],
    ],
    24,
  );
  turned(
    0,
    [0, 0, 0],
    [
      [0.508, 1.201],
      [0.531, 1.164],
    ],
    24,
  );
  turned(
    4,
    [0, 0, 0],
    [
      [0.53, 0.761],
      [0.547, 0.723],
    ],
    18,
    0.827,
  );
  turned(
    0,
    [0, 0, 0],
    [
      [0.547, 0.657],
      [0.562, 0.644],
    ],
    18,
  );
  orbit(6, (a) => {
    const p = (x, y, z = 0) => yRotate(a, [x, y, z]);
    block(0, p(1.314, 0.541), 0.348, 0.297, 0.463, 0.079, 0.896, a);
    beam(2, p(1.244, 0.638, -0.303), p(1.244, 0.638, 0.303), 0.119, 0.119, 8);
    for (const s of sides) {
      beam(6, p(1.244, 0.638, s * 0.308), p(1.244, 0.638, s * 0.353), 0.089, 0.074, 6);
      block(4, p(1.332, 0.51, s * 0.452), 0.2, 0.127, 0.166, 0.021, 1.146, a + s * PI * 0.24);
    }
    const b = a + PI / 6;
    block(0, yRotate(b, [1.558, 0.339, 0]), 0.318, 0.246, 0.469, 0.051, 0.97, b);
    block(2, yRotate(b, [1.652, 0.413, 0]), 0.261, 0.204, 0.348, 0.043, 1.02, b);
    ball(4, yRotate(b, [1.787, 0.413, 0]), [0.108, 0.14, 0.139], 1.32);
  });
});
model('iris_leaf', 'Gold-edged nephrite shutter with a midrib and branching veins', (f) => {
  const { material, beam, stack, ball } = f;
  function leaf(k, h, tip, width, depth) {
    material(k);
    const rings = [
      [0.013, 0.173],
      [0.298, 0.383],
      [0.702, 0.279],
      [0.948, 0.09],
      [1, 0.019],
    ].map(([u, w]) => {
      const x = u * tip,
        y = h + 0.027 * sin(PI * u);
      const r = width * w,
        v = depth * (1.22 - u * 0.62);
      return [
        [x, y + v, 0],
        [x, y, r],
        [x, y - v, 0],
        [x, y, -r],
      ];
    });
    // Loop normal is local +X, reverse so the first cap faces the hinge.
    stack(rings.map((r) => r.reverse()));
  }
  leaf(2, 0, 1.229, 1, 0.057);
  leaf(4, 0.037, 1.17, 0.885, 0.087);
  leaf(5, -0.02, 1.14, 0.901, 0.064);
  beam(2, [0.119, -0.074, 0], [1.051, -0.069, 0], 0.047, 0.013, 6);
  for (const side of sides) {
    beam(4, [0.151, -0.061, 0], [0.469, -0.053, side * 0.206], 0.04, 0.013, 5);
    beam(4, [0.441, -0.061, 0], [0.744, -0.052, side * 0.137], 0.029, 0.011, 5);
  }
  beam(5, [0.119, 0.121, 0], [1.077, 0.121, 0], 0.047, 0.011, 6);
  for (const s of sides) {
    beam(7, [0.203, 0.117, 0], [0.432, 0.086, 0.203 * s], 0.026, 0.009, 5);
    beam(7, [0.488, 0.112, 0], [0.712, 0.087, 0.146 * s], 0.021, 0.007, 5);
  }
  ball(6, [0.219, 0.133, 0], [0.116, 0.072, 0.091], 1.309);
});
model('iris_thorns', 'A spiral of gold-tipped thorns and a central faceted bud', (f) => {
  const { beam, turned, ball } = f;
  turned(
    5,
    [0, 0, 0],
    [
      [0, 0.531],
      [0.272, 0.597],
      [0.619, 0.441],
      [1.292, 0.219],
      [1.527, 0.158],
    ],
    9,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.218, 0.612],
      [0.291, 0.612],
      [0.347, 0.576],
    ],
    9,
  );
  turned(
    6,
    [0, 0, 0],
    [
      [1.366, 0.191],
      [1.536, 0.269],
      [2.161, 0.011],
    ],
    6,
    1.18,
  );
  orbit(
    6,
    (a, i) => {
      const h = 1.229 + 0.352 * (i % 2);
      const p = (x, y) => yRotate(a, [x, y, 0]);
      beam(4, p(0.329, 0.148), p(0.689, h * 0.617), 0.197, 0.141, 6);
      beam(2, p(0.658, h * 0.552), p(0.739, h * 0.709), 0.198, 0.174, 6);
      beam(6, p(0.739, h * 0.709), p(0.926, h), 0.177, 0.008, 6, 1.146);
      ball(7, p(0.798, h * 0.653), 0.061, 1.2);
    },
    PI / 6,
  );
});

// Both sleds are the same sculpture facing local +X. The farthest solid is
// the flat iron bumper at x=.812. Even at full travel the horns do not meet.
model('rams_rails', 'Paired tracks in a timber bed with turquoise bolsters and copper rail stops', (f) => {
  const { plank, block, rail } = f;
  block(0, [0, 0.114, 0], 4.634, 0.177, 1.569, 0.07);
  for (let j = 0; j < 12; j++) {
    const x = (j - 5.5) * 0.379;
    block(1, [x, 0.254, 0], 0.359, 0.17, 1.664, 0.035, 0.91 + 0.13 * (j % 3));
    for (const s of sides) plank(2, [x, 0.337, s * 0.701], 0.094, 0.049, 0.091);
  }
  for (const s of sides) {
    block(0, [0, 0.378, s * 0.456], 4.525, 0.146, 0.161, 0.027);
    block(5, [0, 0.467, s * 0.456], 4.585, 0.067, 0.211, 0.017);
    block(2, [0, 0.156, s * 0.793], 4.39, 0.059, 0.051, 0.012);
    const x = 2.174 * s;
    block(0, [x, 0.422, 0], 0.299, 0.445, 1.57, 0.042);
    block(4, [x, 0.681, 0], 0.356, 0.179, 1.611, 0.034);
    for (const k of sides) {
      block(1, [x, 0.813, k * 0.506], 0.234, 0.213, 0.339, 0.045);
      block(2, [x, 0.919, k * 0.506], 0.251, 0.094, 0.361, 0.04);
    }
    for (let i = 0; i < 2; i++)
      rail(2, [s * (0.109 + i * 0.14), 0.246, 0.847], 0.069, 0.119, 0.047, 0.41 * s);
  }
});
model(
  'rams_cart',
  'Bronze wheeled ram with an ivory scroll horn on each cheek, red tassels and a steel striking cap',
  (f) => {
    const { cut, beam, block, disc, tube, rail } = f;
    block(0, [-0.093, 0.087, 0], 1.144, 0.174, 1.276, 0.037);
    block(2, [-0.098, 0.179, 0], 1.181, 0.053, 1.331, 0.02);
    block(4, [-0.108, 0.289, 0], 1.181, 0.181, 1.241, 0.04);
    block(0, [-0.108, 0.401, 0], 1.038, 0.09, 0.971, 0.028);
    // A sloping brow, a flattened muzzle and a square metal plate.
    cut(
      1,
      [
        [-0.569, 0.429],
        [-0.068, 0.287],
        [0.459, 0.436],
        [0.633, 1.113],
        [0.332, 1.563],
        [-0.322, 1.589],
        [-0.577, 1.236],
      ],
      0,
      0.849,
    );
    block(3, [0.409, 0.658, 0], 0.453, 0.402, 0.734, 0.107);
    block(0, [0.59, 1.159, 0], 0.197, 0.774, 0.94, 0.059);
    block(2, [0.67, 1.16, 0], 0.164, 0.699, 0.954, 0.042);
    block(5, [0.747, 1.163, 0], 0.13, 0.593, 0.889, 0.029);
    for (const s of sides) {
      const face = (k, xy, z, d, g) => cut(k, xy, s * z, d, g);
      face(
        3,
        [
          [0.091, 1.02],
          [0.197, 0.613],
          [0.483, 0.629],
          [0.584, 1.194],
          [0.351, 1.334],
        ],
        0.433,
        0.061,
      );
      face(
        0,
        [
          [0.241, 1.098],
          [0.293, 0.957],
          [0.447, 0.941],
          [0.544, 1.076],
          [0.411, 1.201],
        ],
        0.47,
        0.041,
      );
      disc(7, 0.392, 1.048, 0.501 * s, 0.071, 0.038, 8, 1.28);
      disc(0, 0.433, 0.697, 0.39 * s, 0.067, 0.063, 8, 0.84);
      rail(1, [0.396, 1.196, 0.511 * s], 0.361, 0.096, 0.081, -0.363);
      face(
        4,
        [
          [-0.253, 1.332],
          [-0.639, 1.273],
          [-0.771, 1.521],
          [-0.768, 1.649],
          [-0.309, 1.56],
        ],
        0.38,
        0.105,
      );
      face(
        6,
        [
          [-0.608, 1.396],
          [-0.763, 1.61],
          [-0.375, 1.481],
        ],
        0.441,
        0.027,
      );
      disc(2, -0.227, 1.09, s * 0.494, 0.462, 0.17, 12);
      disc(0, -0.227, 1.09, s * 0.59, 0.395, 0.092, 12);
      disc(4, -0.227, 1.09, s * 0.661, 0.312, 0.077, 12);
      disc(2, -0.227, 1.09, s * 0.741, 0.167, 0.092, 8);
      const spiral = all(25, (i) => {
        const u = i / 24,
          a = 6.81 * u + 0.037,
          r = 0.514 - 0.422 * u;
        return [-0.242 + r * cos(a), 1.204 + r * sin(a), s * (0.53 + 0.383 * u)];
      });
      tube(3, spiral, (u) => 0.19 - 0.151 * u, 7);
      for (const i of [3, 8, 13]) {
        const u = i / 24;
        beam(2, spiral[i], spiral[i + 1], 0.209 - 0.151 * u, 0.211 - 0.151 * u, 7);
      }
      disc(6, -0.201, 0.553, s * 0.494, 0.128, 0.135, 8);
      for (let i = 0; i < 3; i++) rail(6, [-0.336 + i * 0.121, 0.416, s * 0.61], 0.089, 0.259, 0.102, -0.297);
      for (const x of [-0.461, 0.267]) {
        disc(0, x, 0.104, s * 0.648, 0.159, 0.142, 8);
        disc(2, x, 0.104, s * 0.737, 0.09, 0.049, 7);
      }
    }
  },
);

// The claws and feet sit on y=0 in the bird frame. Both wings rotate at the
// shoulder, below the mask. The drumhead is flat and exactly .727 above ground.
model(
  'owl_drum',
  'Taut cream drumhead, violet lacquer, crossed cords, silver studs and a lightning medallion',
  (f) => {
    const { beam, disc, block, ball, turned, cut } = f;
    for (const s of sides)
      for (const k of sides) {
        block(0, [s * 0.812, 0.14, k * 0.587], 0.426, 0.232, 0.509, 0.057);
        block(2, [s * 0.812, 0.199, k * 0.587], 0.447, 0.059, 0.521, 0.031);
      }
    turned(
      0,
      [0, 0, 0],
      [
        [0.161, 0.962],
        [0.216, 1.181],
        [0.284, 1.188],
      ],
      16,
    );
    turned(
      1,
      [0, 0, 0],
      [
        [0.256, 1.161],
        [0.389, 1.203],
        [0.61, 1.163],
      ],
      16,
    );
    for (const y of [0.277, 0.611]) {
      turned(
        2,
        [0, y, 0],
        [
          [-0.05, 1.188],
          [-0.031, 1.227],
          [0.038, 1.227],
          [0.057, 1.196],
        ],
        16,
        1.074,
      );
    }
    turned(
      0,
      [0, 0, 0],
      [
        [0.661, 1.18],
        [0.694, 1.175],
      ],
      16,
    );
    turned(
      3,
      [0, 0, 0],
      [
        [0.693, 1.113],
        [0.723, 1.107],
      ],
      16,
      0.761,
    );
    // Indigo lacquer visible between the feet and the laced rim.
    turned(
      5,
      [0, 0, 0],
      [
        [0.72, 1.018],
        [0.724, 1.013],
      ],
      16,
      0.956,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [0.724, 0.911],
        [0.726, 0.91],
      ],
      16,
    );
    turned(
      3,
      [0, 0, 0],
      [
        [0.726, 0.859],
        [0.727, 0.857],
      ],
      16,
      0.721,
    );
    orbit(16, (a) => {
      const position = (b, y, r) => yRotate(b, [r, y, 0]);
      const stud = position(a, 0.611, 1.246);
      ball(7, stud, 0.061, 1.207);
      for (const s of sides)
        beam(3, position(a, 0.569, 1.217), position(a + (s * PI) / 16, 0.309, 1.191), 0.025, 0.032, 5);
    });
    disc(0, 0, 0.456, 1.221, 0.347, 0.139, 10);
    disc(2, 0, 0.456, 1.303, 0.309, 0.082, 10);
    disc(5, 0, 0.456, 1.354, 0.264, 0.062, 10);
    cut(
      7,
      [
        [-0.188, 0.39],
        [-0.028, 0.669],
        [0.118, 0.656],
        [0.026, 0.427],
      ],
      1.397,
      0.041,
      1.39,
    );
    cut(
      7,
      [
        [-0.117, 0.245],
        [-0.022, 0.481],
        [0.162, 0.519],
      ],
      1.397,
      0.041,
      1.39,
    );
  },
);
model(
  'owl_mask',
  'A masked violet thunder owl with a forked crest, two amber talons and luminous eyes',
  (f) => {
    const { ball, beam, disc, turned, cut, rail, emblem } = f;
    turned(
      5,
      [0, 0.052, 0],
      [
        [0.092, 0.313, 0.276],
        [0.273, 0.531, 0.454],
        [0.798, 0.512, 0.397],
        [1.047, 0.301, 0.277],
      ],
      10,
    );
    ball(3, [0, 0.529, 0.256], [0.39, 0.387, 0.281]);
    for (let j = 0; j < 2; j++)
      for (const s of sides) {
        rail(j === 0 ? 2 : 4, [s * 0.082, 0.316 + 0.16 * j, 0.523], 0.207, 0.074, 0.045, s * 0.443, 1.07);
      }
    ball(0, [0, 1.085, 0], [0.793, 0.572, 0.562], 1, 10);
    ball(4, [0, 1.184, -0.072], [0.804, 0.569, 0.566], 1, 10);
    for (const s of sides) {
      const shape = (k, xy, z, d, g) =>
        cut(
          k,
          xy.map(([x, y]) => [x * s, y]),
          z,
          d,
          g,
        );
      shape(
        5,
        [
          [0.358, 1.327],
          [0.808, 1.193],
          [0.851, 1.892],
          [0.793, 1.946],
          [0.391, 1.633],
        ],
        0.017,
        0.321,
      );
      shape(
        6,
        [
          [0.478, 1.411],
          [0.723, 1.299],
          [0.811, 1.808],
        ],
        0.193,
        0.071,
      );
      // Ivory eye sockets and the heavy swept brows leave a narrow pupil.
      const x = 0.332 * s;
      disc(3, x, 1.078, 0.434, 0.361, 0.253, 10, 1.069);
      disc(2, x, 1.099, 0.587, 0.296, 0.078, 10);
      disc(0, x, 1.095, 0.64, 0.244, 0.078, 10);
      disc(6, x, 1.088, 0.691, 0.169, 0.043, 9, 1.309);
      disc(0, x, 1.099, 0.729, 0.105, 0.046, 9);
      disc(7, x - 0.031, 1.138, 0.761, 0.055, 0.03, 7, 1.451);
      shape(
        5,
        [
          [0.037, 1.192],
          [0.413, 1.277],
          [0.79, 1.602],
          [0.263, 1.541],
          [0.008, 1.437],
        ],
        0.577,
        0.151,
      );
      shape(
        2,
        [
          [0.03, 1.145],
          [0.436, 1.265],
          [0.712, 1.495],
          [0.048, 1.298],
        ],
        0.71,
        0.054,
        1.193,
      );
      shape(
        3,
        [
          [0.381, 1.484],
          [0.836, 1.678],
          [0.607, 1.47],
        ],
        0.668,
        0.031,
      );
      ball(2, [s * 0.261, 0.13, 0.149], [0.177, 0.115, 0.232]);
      for (let j = 0; j < 3; j++) {
        const tx = s * (0.131 + 0.128 * j);
        beam(2, [tx, 0.114, 0.206], [tx, 0.069, 0.411], 0.074, 0.065, 6);
        beam(3, [tx, 0.076, 0.397], [tx, 0, 0.489], 0.067, 0.008, 6);
      }
    }
    cut(
      2,
      [
        [-0.133, 1.039],
        [0, 0.804],
        [0.133, 1.039],
        [0, 1.163],
      ],
      0.723,
      0.119,
      1.187,
    );
    cut(
      3,
      [
        [-0.081, 1.03],
        [0.005, 0.861],
        [0.002, 1.133],
      ],
      0.794,
      0.021,
      1.182,
    );
    emblem(6, 0, 1.531, 0.548, 0.195, 0.486, 4);
    emblem(7, 0, 1.531, 0.581, 0.123, 0.353, 4);
  },
);
model(
  'owl_wing',
  'Carved primary feathers with turquoise tips, a gold joint and an indigo lightning stripe',
  (f) => {
    const { disc, cut } = f;
    cut(
      0,
      [
        [-0.143, -0.093],
        [0.538, -0.217],
        [1.289, 0.33],
        [0.728, 0.371],
        [0.114, 0.215],
      ],
      0,
      0.238,
    );
    for (let j = 0; j < 4; j++) {
      const x = 0.122 + 0.081 * j,
        y = -0.217 + 0.131 * j,
        r = 0.781 + 0.129 * j,
        tip = y + 0.136 + 0.079 * j,
        z = 0.141 - 0.031 * j;
      cut(
        j % 2 ? 4 : 5,
        [
          [x, y],
          [r - 0.121, tip - 0.182],
          [r, tip],
          [r - 0.126, tip + 0.024],
          [x - 0.075, y + 0.181],
        ],
        z,
        0.171 + 0.018 * j,
      );
      cut(
        j === 3 ? 7 : 6,
        [
          [r - 0.284, tip - 0.172],
          [r - 0.122, tip - 0.182],
          [r, tip],
          [r - 0.248, tip - 0.027],
        ],
        z + 0.134,
        0.031,
        1.1,
      );
    }
    cut(
      2,
      [
        [0.064, 0.158],
        [0.49, -0.02],
        [0.554, 0.036],
        [0.267, 0.213],
      ],
      0.364,
      0.061,
    );
    cut(
      2,
      [
        [0.49, -0.02],
        [0.522, 0.134],
        [0.774, 0.302],
        [0.722, 0.172],
      ],
      0.364,
      0.06,
    );
    disc(5, 0.044, 0.001, 0.282, 0.233, 0.213, 9);
    disc(2, 0.044, 0.001, 0.403, 0.161, 0.053, 10);
    disc(6, 0.044, 0.001, 0.446, 0.112, 0.059, 8, 1.41);
  },
);
