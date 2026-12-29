// Four moving crossings, measured from ground level in the building frame.
// Node pivots are shared by the effect and the preview animation.
// node tools/meshes/crossings.mjs [--check]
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
  maple: [
    ink,
    timber,
    brass,
    cream,
    coral,
    '0b3246 0b5360 178778 68dec0',
    '354570 7786aa b2b9bd ffeece',
    lamp,
  ],
  sun: [ink, '244762 3e7792 67b8ba 98ead3', brass, cream, '62154d bc3757 f46833 ffd56c', blue, aqua, lamp],
  pine: [
    ink,
    timber,
    brass,
    '7394ab b7e4ff e8fcff ffffff',
    '791949 eb3b21 ff722b ffd676',
    blue,
    '073336 0a6051 14905b 79cb79',
    aqua,
  ],
  mine: [
    ink,
    timber,
    brass,
    cream,
    '522e66 80659a b092ae f7dfbb',
    '701454 b62585 f255d5 ffc1e1',
    '004a54 058181 0cc1ae afffbc',
    lamp,
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'crossing_' + name,
    'Eight painted ramps for the ' + name + ' crossing. The face normal selects the light level.',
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
  'crossing_haze',
  'Contact shadow and soft bloom under the building',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);

paint(
  'crossing_star',
  'Four sharp points fading into a small bright core',
  (x, y) => {
    const r = abs(x) + abs(y) + 5.71 * abs(x * y);
    return clamp((0.91 - r) * 8.682) * (1 - clamp(r) * 0.391);
  },
  { side: 96 },
);
paint(
  'crossing_ring',
  'Checked docking ring with eight engraved diamonds',
  (x, y) => {
    const d = hypot(x, y),
      a = Math.atan2(y, x);
    const ticks = clamp((0.162 - abs(0.696 - d) - 0.828 * (1 - cos(a * 8))) * 19);
    return max(ticks, clamp((0.029 - abs(d - 0.508)) * 36), clamp((0.035 - abs(d - 0.873)) * 49));
  },
  { side: 112 },
);
paint(
  'crossing_puff',
  'Small steam cloud with a scalloped edge',
  (x, y) => {
    const a = Math.atan2(y, x),
      d = hypot(x, y);
    return clamp((0.79 - d + 0.114 * sin(5 * a) + 0.037 * cos(8 * a)) * 6);
  },
  { side: 92 },
);
function model(name, description, build) {
  shape('crossing_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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

// Each end block carries its own brass hinge. The leaves are copies
// of a single half-span. There is clear headroom through both gates.
model('maple_banks', 'Matched cedar gatehouses on stone piers with tiled eaves and brass lanterns', (f) => {
  const { plank, block, disc, turned, beam, ball, rail, emblem } = f;
  for (const s of sides) {
    const x = s * 1.787;
    block(0, [x, 0.126, 0], 0.97, 0.19, 1.89, 0.091);
    block(6, [x, 0.302, 0], 0.898, 0.211, 1.763, 0.064);
    block(0, [x, 0.469, 0], 0.859, 0.168, 1.711, 0.047);
    for (let i = 0; i < 3; i++) {
      plank(6, [x + (i - 1) * 0.276, 0.491, 0], 0.267, 0.163, 1.725, 1 + 0.134 * i);
    }
    block(6, [x, 0.627, 0], 0.932, 0.139, 1.804, 0.053);
    plank(2, [x, 0.705, 0], 0.977, 0.046, 1.83);
    for (let i = 0; i < 5; i++) {
      plank(1, [x + 0.168 * (i - 2), 0.779, 0], 0.163, 0.117, 1.323, i % 2 ? 1.28 : 1.11);
    }
    for (const z of sides) {
      const u = 0.687 * z,
        cap = [x, 0, u];
      plank(0, [x, 1.146, u], 0.183, 0.912, 0.188);
      plank(4, [x, 1.177, u], 0.158, 0.735, 0.214);
      plank(3, [x, 0.931, u], 0.21, 0.103, 0.235);
      plank(2, [x, 1.504, u], 0.222, 0.084, 0.254);
      rail(4, [x, 1.597, 0.521 * z], 0.097, 0.439, 0.163, 0);
      beam(2, [x, 1.226, u], [x, 1.69, z * 0.344], 0.047, 0.047, 5);
      turned(
        2,
        cap,
        [
          [1.565, 0.126],
          [1.642, 0.219],
          [1.68, 0.153],
        ],
        7,
      );
      const lx = x - s * 0.262;
      beam(0, [lx, 1.414, u], [lx, 1.815, u], 0.016);
      turned(
        4,
        [lx, 0, u],
        [
          [1.191, 0.069],
          [1.245, 0.112],
          [1.395, 0.106],
          [1.462, 0.061],
        ],
        7,
        1.12,
      );
      turned(
        7,
        [lx, 0, u],
        [
          [1.268, 0.117],
          [1.362, 0.117],
        ],
        7,
        1.186,
      );
      turned(
        2,
        [lx, 0, u],
        [
          [1.155, 0.043],
          [1.192, 0.06],
        ],
        6,
      );
      disc(0, s * 1.356, 0.765, z * 0.657, 0.184, 0.11, 10);
      disc(2, s * 1.356, 0.765, z * 0.731, 0.124, 0.072, 9);
      disc(3, s * 1.356, 0.765, z * 0.778, 0.051, 0.052, 7);
      const tip = 1.003 * z;
      plank(4, [x, 1.661, tip * 0.5], 0.322, 0.121, 1.008);
      beam(2, [x, 1.774, z * 0.682], [x, 1.922, tip], 0.052, 0.027);
      ball(2, [x, 1.918, tip], 0.061, 1.27, 6);
    }
    plank(2, [x, 1.746, 0], 0.745, 0.064, 1.918);
    // Tile ridges converge on the centre support along the local Z axis.
    for (let k = -5; k <= 5; k++) {
      const z = 0.167 * k;
      const h = 0.083 * (k / 5) ** 4;
      for (const w of sides) {
        const base = [x + w * 0.411, 1.777 + h, z],
          ridge = [x, 2.043 + h, z];
        beam(5, base, ridge, 0.089, 0.092, 6, 1.095 + 0.06 * (k % 3));
        if (k === 0 || abs(k) === 5) beam(2, [base[0], base[1] + 0.061, z], [x, ridge[1] + 0.068, z], 0.026);
      }
    }
    beam(2, [x, 2.107, -0.88], [x, 2.107, 0.88], 0.038, 0.038, 6, 1.19);
    disc(0, x, 1.836, 0.974, 0.149, 0.074, 8);
    emblem(2, x, 1.836, 1.026, 0.124, 0.598, 5, 1.271);
  }
});
model('maple_span', 'Counterbalanced red half bridge with raised balusters and brass end caps', (f) => {
  const { beam, plank, disc, ball, rail } = f;
  for (let i = 0; i < 9; i++) {
    const x = 0.072 + 0.151 * i;
    plank(1, [x, 0.016, 0], 0.147, 0.116, 1.045, i % 2 ? 1.247 : 1.038);
    if (!(i % 2)) for (const z of sides) plank(2, [x, 0.078, z * 0.365], 0.047, 0.017, 0.037);
  }
  plank(2, [1.323, 0.024, 0], 0.066, 0.127, 1.101, 1.158);
  for (const z of sides) {
    const h = z * 0.515;
    rail(0, [0.661, -0.053, h], 1.343, 0.126, 0.071);
    rail(4, [0.667, 0.039, h], 1.357, 0.121, 0.086);
    rail(4, [0.667, 0.326, h], 1.364, 0.061, 0.078);
    rail(2, [0.667, 0.372, h], 1.364, 0.033, 0.079);
    for (let i = 0; i < 5; i++) {
      const x = 0.041 + i * 0.313;
      plank(4, [x, 0.215, h], 0.051, 0.397, 0.081);
      if (i % 2 === 0) ball(2, [x, 0.439, h], 0.065, 1.162, 6);
      if (i < 4) beam(2, [x, 0.09, h], [x + 0.305, 0.304, h], 0.015, 0.015, 5);
    }
    disc(2, 0, 0.001, h, 0.134, 0.122, 9);
  }
});
// The warning drums turn on the same axle as the moving deck.
model('maple_drum', 'Vermilion collar, four ivory pins and a golden maple medallion', ({ disc, emblem }) => {
  disc(2, 0, 0, 0, 0.199, 0.089, 12);
  disc(4, 0, 0, 0.054, 0.168, 0.042, 12);
  emblem(3, 0, 0, 0.088, 0.141, 0.478, 5);
  orbit(4, (a) => disc(7, 0.137 * cos(a), 0.137 * sin(a), 0.093, 0.018, 0.018, 5));
});

// A circular bearing fits between two short railway spurs. The corners
// of the moving girder clear the spurs even as it swings through 90°.
model('sun_foundation', 'Cut stone pivot, enamel compass rose and short rail approaches', (f) => {
  const { plank, ball, beam, rail, turned, block, disc, emblem, railRing } = f;
  const p = [0, 0, 0];
  turned(
    0,
    p,
    [
      [0.012, 0.819],
      [0.115, 0.944],
      [0.184, 0.923],
    ],
    16,
  );
  turned(
    1,
    p,
    [
      [0.148, 0.829],
      [0.379, 0.756],
    ],
    16,
  );
  turned(
    2,
    p,
    [
      [0.303, 0.785],
      [0.394, 0.949],
      [0.454, 0.894],
    ],
    16,
    1.22,
  );
  turned(
    0,
    p,
    [
      [0.442, 0.842],
      [0.501, 0.879],
    ],
    16,
    1.04,
  );
  turned(
    5,
    p,
    [
      [0.494, 0.778],
      [0.549, 0.758],
    ],
    16,
  );
  railRing(2, 0.545, 0.73, 24, 0.022);
  orbit(16, (a, i) => {
    const [x, , z] = yRotate(a, [0, 0, 0.83]);
    beam(i % 2 ? 1 : 2, [x, 0.163, z], [0.919 * x, 0.336, 0.919 * z], 0.077, 0.064, 6);
    const end = yRotate(a, [0, 0.548, i % 2 ? 0.48 : 0.629]);
    beam(i % 2 ? 3 : 2, [0, 0.548, 0], end, 0.069, i % 2 ? 0.017 : 0.012, 5);
    if (i % 4 === 0) ball(3, [x, 0.523, z], 0.061, 1.18, 5);
  });
  for (const s of sides) {
    const x = 1.972 * s;
    block(0, [x, 0.112, 0], 0.986, 0.203, 1.768, 0.075);
    for (let j = -1; j <= 1; j++) {
      plank(1, [x, 0.319, j * 0.492], 0.841, 0.289, 0.471, 1.08 - 0.06 * j);
    }
    block(2, [x, 0.483, 0], 0.854, 0.114, 1.718, 0.049);
    plank(0, [x, 0.595, 0], 0.793, 0.148, 1.625);
    for (let i = 0; i < 4; i++) {
      const u = x + (i - 1.5) * 0.196;
      plank(1, [u, 0.709, 0], 0.186, 0.121, 1.051, 1 + (i % 2) * 0.157);
    }
    for (const z of sides) {
      const pivot = [x, 0, z * 0.639];
      plank(0, [x, 0.793, z * 0.29], 0.791, 0.069, 0.068);
      plank(3, [x, 0.839, z * 0.29], 0.811, 0.028, 0.072);
      turned(
        2,
        pivot,
        [
          [0.639, 0.137],
          [0.737, 0.171],
          [0.788, 0.126],
        ],
        7,
      );
      if (s !== z) {
        turned(
          4,
          pivot,
          [
            [0.751, 0.095],
            [1.069, 0.085],
          ],
          8,
        );
        turned(
          0,
          pivot,
          [
            [1.023, 0.131],
            [1.109, 0.163],
            [1.178, 0.091],
          ],
          8,
        );
        ball(7, [x, 1.183, z * 0.639], 0.102, 1.227);
      } else {
        turned(
          5,
          pivot,
          [
            [0.767, 0.107],
            [1.615, 0.078],
          ],
          8,
        );
        for (let j = 0; j < 3; j++)
          turned(
            2,
            pivot,
            [
              [0.891 + 0.211 * j, 0.111],
              [0.964 + 0.211 * j, 0.11],
            ],
            8,
          );
        disc(2, x, 1.59, z * 0.639, 0.201, 0.221, 12);
        disc(4, x, 1.59, z * 0.766, 0.166, 0.057, 12);
        disc(0, x, 1.59, z * 0.521, 0.154, 0.044, 12);
        emblem(7, x, 1.59, z * 0.492, 0.139, 0.638, 6);
        emblem(3, x, 1.59, z * 0.807, 0.121, 0.554, 6);
        ball(3, [x, 1.82, z * 0.639], 0.053);
      }
      rail(0, [x, 0.327, z * 0.762], 0.541, 0.054, 0.035, s * z * 0.389);
      rail(0, [x, 0.327, z * 0.762], 0.541, 0.054, 0.035, -s * z * 0.389);
    }
  }
});
model('sun_gear', 'Twelve brass teeth around an opposing blue index ring', ({ turned, block, beam }) => {
  const p = [0, 0, 0];
  turned(
    0,
    p,
    [
      [-0.107, 0.428],
      [0.028, 0.421],
    ],
    16,
  );
  turned(
    2,
    p,
    [
      [-0.014, 0.647],
      [0.061, 0.651],
    ],
    16,
  );
  turned(
    1,
    p,
    [
      [0.034, 0.606],
      [0.087, 0.568],
    ],
    16,
  );
  orbit(12, (a) => {
    block(2, yRotate(a, [0, 0.021, 0.676]), 0.164, 0.093, 0.129, 0.02, 1.12, a);
    beam(0, [0, 0.091, 0], yRotate(a, [0, 0.091, 0.512]), 0.014, 0.035, 5);
  });
});
// Two short links rise only after the span has stopped turning.
model('sun_link', 'Brass locking tongue and a pair of alignment rails', ({ plank }) => {
  plank(2, [0, -0.053, 0], 0.124, 0.237, 1.023);
  for (const z of sides) {
    plank(0, [0, 0.103, z * 0.29], 0.124, 0.077, 0.069);
    plank(3, [0, 0.14, z * 0.29], 0.124, 0.021, 0.071, 1.117);
  }
});
model('sun_deck', 'Double girder railway span with skylight arches and two filigree sun shields', (f) => {
  const { beam, plank, cut, disc, ball, emblem, rail } = f;
  plank(0, [0, -0.067, 0], 2.809, 0.097, 1.063);
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.1916;
    plank(i % 3 === 0 ? 1 : 5, [x, 0.012, 0], 0.18, 0.108, 1.022, 1.075 + 0.13 * (i % 2));
    for (const side of sides) plank(2, [x, 0.072, side * 0.371], 0.065, 0.023, 0.041, 1.085);
  }
  for (const z of sides) {
    plank(0, [0, 0.079, z * 0.29], 2.881, 0.075, 0.068);
    plank(3, [0, 0.135, z * 0.29], 2.884, 0.031, 0.072, 1.047);
    const edge = z * 0.532;
    for (const x of sides) {
      const h = x * 1.351;
      const a = [h, 0.122, edge],
        b = [0.739 * x, 0.407, edge],
        c = [0, 0.488, edge];
      beam(2, a, b, 0.049);
      beam(2, b, c, 0.044);
      beam(4, a, c, 0.033, 0.023);
      for (let i = 0; i < 6; i++) {
        const u = 0.221 * i * x;
        const y = 0.488 - 0.126 * abs(u) - 0.15 * Math.max(0, abs(u) - 0.781);
        beam(1, [u, 0.082, edge], [u, y, edge], 0.032, 0.029, 6);
      }
      ball(7, [h, 0.143, edge], 0.076, 1.213, 6);
      rail(2, [0.642 * x, -0.018, edge], 1.443, 0.086, 0.087);
    }
    disc(0, 0, 0.343, edge, 0.268, 0.093, 14);
    disc(2, 0, 0.343, z * 0.481, 0.209, 0.037, 11);
    disc(5, 0, 0.343, z * 0.451, 0.164, 0.051, 11);
    emblem(3, 0, 0.343, z * 0.411, 0.122, 0.423, 5);
    disc(2, 0, 0.343, z * 0.592, 0.244, 0.055, 14);
    disc(5, 0, 0.343, z * 0.631, 0.196, 0.055, 14);
    emblem(7, 0, 0.343, z * 0.684, 0.188, 0.62, 8, 1.351);
    disc(3, 0, 0.343, z * 0.702, 0.081, 0.021, 8);
  }
});
model('sun_arm', 'Red and ivory railway semaphore blade with a cut tip', ({ cut, disc }) => {
  cut(
    4,
    [
      [-0.12, -0.084],
      [0.508, -0.087],
      [0.595, 0],
      [0.508, 0.087],
      [-0.12, 0.084],
    ],
    0,
    0.088,
    1.153,
  );
  for (const s of sides)
    cut(
      3,
      [
        [0.219, -0.084],
        [0.328, -0.086],
        [0.328, 0.086],
        [0.219, 0.084],
      ],
      s * 0.051,
      0.018,
    );
  disc(0, 0, 0, 0, 0.109, 0.118, 10);
  disc(7, 0, 0, 0, 0.066, 0.149, 9, 1.139);
});

// The wheel centres and the cable share this shallow parabola. The two
// terminus pylons straddle the rope rather than piercing the moving cabin.
const height = (x) => 2.34 + 0.193 * x - 0.275 * (1 - (x / 2.005) ** 2);
model('pine_banks', 'Snowy tram stations, curved cable, twin pennants and six fir trees', (f) => {
  const { beam, plank, block, ball, disc, turned, cut, tube } = f;
  const points = all(41, (i) => {
    const x = 2.005 * (i / 20 - 1);
    return [x, height(x), 0];
  });
  tube(0, points, 0.028, 6);
  for (const s of sides) {
    const x = 2.005 * s,
      y = height(x),
      grade = height(1.415 * s) - (s === 1 ? 1.892 : 1.602);
    const platform = [1.876 * s, 0, 0];
    const rockHeight = grade - 0.215;
    turned(
      0,
      platform,
      [
        [0.009, 0.428, 0.715],
        [rockHeight * 0.316, 0.646, 0.824],
        [rockHeight, 0.538, 0.779],
      ],
      8,
    );
    turned(
      5,
      platform,
      [
        [rockHeight * 0.25, 0.619, 0.844],
        [rockHeight, 0.572, 0.836],
      ],
      8,
      0.771,
    );
    turned(
      3,
      platform,
      [
        [rockHeight - 0.035, 0.61, 0.868],
        [rockHeight + 0.085, 0.628, 0.892],
        [rockHeight + 0.127, 0.536, 0.82],
      ],
      8,
    );
    const landing = height(1.415 * s) - 1.255;
    block(5, [2.181 * s, (grade + landing) * 0.5, 0], 0.467, landing - grade, 0.802, 0.038);
    block(2, [2.17 * s, landing - 0.04, 0], 0.494, 0.079, 0.85, 0.021);
    for (let n = 0; n < 3; n++)
      plank(3, [2.024 * s, landing + 0.006, -0.216 + 0.216 * n], 0.111, 0.015, 0.076);
    block(1, [s * 1.85, grade - 0.108, 0], 1.111, 0.126, 1.044, 0.047);
    for (let i = 0; i < 7; i++)
      plank(i % 2 ? 3 : 1, [s * (1.375 + 0.148 * i), grade - 0.039, 0], 0.143, 0.073, 0.984);
    for (const z of sides) {
      const u = z * 0.517;
      beam(2, [x, grade, u], [x, y - 0.129, u], 0.081, 0.063);
      beam(0, [x, grade + 0.088, u], [x, y - 0.037, u], 0.053, 0.044);
      beam(5, [x, grade, u], [x + 0.339 * s, y - 0.177, u], 0.061, 0.049, 5);
      beam(0, [x, grade + 0.246, u], [x, y - 0.041, 0], 0.048, 0.032, 6);
      beam(1, [x + 0.339 * s, y - 0.177, u], [x, y - 0.177, u], 0.048, 0.046, 6, 1.156);
      for (let k = 1; k < 4; k++) {
        const dy = grade + (y - grade) * k * 0.2;
        const ox = (0.339 * s * (dy - grade)) / (y - 0.177 - grade);
        beam(2, [x, dy, u], [x + ox, dy, u], 0.021, 0.018, 5);
      }
      disc(0, x, y - 0.018, u, 0.16, 0.112, 9);
      disc(2, x, y - 0.018, u * 1.14, 0.101, 0.081, 8);
      ball(7, [x, y - 0.018, u * 1.23], 0.053, 1.16);
      for (let i = 0; i < 3; i++) {
        const h = 0.336 + 0.191 * ((i + (z > 0 ? 1 : 0)) % 3);
        const stem = [x + s * (0.228 - 0.202 * i), rockHeight + 0.053, z * (0.673 + 0.091 * (i % 2))];
        turned(
          1,
          stem,
          [
            [0, 0.033],
            [h * 0.421, 0.025],
          ],
          6,
        );
        for (let j = 0; j < 2; j++) {
          const a = h * 0.374 * j;
          turned(
            6,
            stem,
            [
              [a + h * 0.171, h * (0.33 - j * 0.049)],
              [a + h * 0.201, h * (0.323 - j * 0.049)],
              [a + h * 0.653, 0.016],
            ],
            7,
          );
          turned(
            3,
            stem,
            [
              [a + h * 0.365, h * (0.254 - 0.057 * j)],
              [a + h * 0.677, 0.014],
            ],
            7,
          );
        }
      }
    }
    beam(1, [x, y, -0.621], [x, y, 0.621], 0.066, 0.066, 7);
    beam(2, [x, y, 0.029], [x, y + 0.588, 0.029], 0.037, 0.022);
    ball(3, [x, y + 0.597, 0.029], 0.052, 1.29);
    cut(
      4,
      [
        [x, y + 0.31],
        [x + 0.358 * s, y + 0.36],
        [x + 0.146 * s, y + 0.533],
        [x, y + 0.55],
      ],
      0.057,
      0.024,
    );
  }
});

model('pine_cabin', 'Open mountain gondola with hand rails, split glazing and two alpine badges', (f) => {
  const { disc, emblem, plank, block, ball, beam, cut, rail } = f;
  block(0, [0, -1.31, 0], 0.875, 0.081, 0.739, 0.039);
  block(4, [0, -1.22, 0], 0.954, 0.143, 0.772, 0.061);
  block(2, [0, -1.15, 0], 0.936, 0.043, 0.776, 0.027);
  // The floor point is at (0,-1.123,0) below the swing pivot.
  plank(0, [0, -1.138, 0], 0.786, 0.03, 0.648);
  block(4, [0, -0.493, 0], 1.001, 0.16, 0.824, 0.069);
  block(3, [0, -0.415, 0], 0.886, 0.079, 0.727, 0.048);
  for (const z of sides) {
    const v = z * 0.362;
    plank(0, [0, -1.072, v], 0.926, 0.107, 0.048);
    plank(4, [0, -0.991, v], 0.937, 0.091, 0.054);
    rail(3, [0, -0.911, v], 0.944, 0.041, 0.053);
    for (const s of sides) {
      const x = 0.407 * s;
      beam(2, [x, -1.201, v], [x * 0.874, -0.546, v], 0.028, 0.032);
      beam(0, [0.202 * s, -0.393, z * 0.165], [0, -0.01, z * 0.134], 0.041, 0.029);
      const a = 0.078 * s,
        b = 0.341 * s;
      cut(
        5,
        [
          [a, -0.891],
          [b, -0.891],
          [b * 0.933, -0.563],
          [a, -0.563],
        ],
        v,
        0.035,
        1.027,
      );
      cut(
        7,
        [
          [a, -0.625],
          [b * 0.925, -0.811],
          [b * 0.925, -0.683],
          [a, -0.573],
        ],
        v + z * 0.02,
        0.009,
        1.188,
      );
      ball(3, [x, -1.044, v + z * 0.061], 0.041, 1.181);
    }
    disc(2, 0, -1.043, z * 0.397, 0.143, 0.08, 10);
    disc(5, 0, -1.043, z * 0.451, 0.106, 0.042, 9);
    emblem(3, 0, -1.043, z * 0.482, 0.089, 0.42, 6, 1.133);
  }
  for (const x of sides) {
    for (let j = 0; j < 5; j++)
      beam(0, [x * 0.442, -0.94, -0.27 + j * 0.137], [x * 0.441, -1.17, -0.27 + j * 0.137], 0.013);
    beam(2, [x * 0.442, -0.927, -0.381], [x * 0.442, -0.927, 0.381], 0.038);
  }
  disc(0, 0, 0, 0, 0.098, 0.398, 10);
  disc(2, 0, 0, 0, 0.063, 0.438, 10);
});
model('pine_roller', 'Grooved pulley and small radial spokes above the rope', ({ disc, beam }) => {
  disc(0, 0, 0, 0, 0.088, 0.146, 12);
  for (const z of sides) {
    disc(2, 0, 0, z * 0.092, 0.114, 0.037, 14);
    disc(0, 0, 0, z * 0.122, 0.086, 0.033, 14);
    orbit(4, (a) => beam(3, [0, 0, z * 0.138], [0.077 * cos(a), 0.077 * sin(a), z * 0.138], 0.011, 0.009, 5));
  }
  disc(4, 0, 0, 0, 0.034, 0.318, 8);
});

model('pine_yoke', 'Hanging clevis between the pulley and the swinging cabin', ({ beam, plank, disc }) => {
  for (const z of sides) {
    beam(0, [0, 0, z * 0.156], [0, -0.247, z * 0.156], 0.033, 0.029, 6);
    disc(3, 0, 0, z * 0.162, 0.047, 0.023, 9);
    plank(2, [0, -0.14, z * 0.156], 0.083, 0.082, 0.069);
  }
});
// A gold pinion on the car meshes with the fixed rack. The small
// turquoise counterweight runs on the opposite guide at equal speed.
model('mine_frame', 'Crystal outcrops, ironwork, two landings and a brass rack', (f) => {
  const { turned, plank, beam, disc, rail, ball, block, emblem, arch } = f;
  block(0, [0, 0.091, 0], 2.291, 0.147, 1.574, 0.081);
  block(1, [0, 0.172, 0], 2.204, 0.065, 1.436, 0.047);
  for (let i = -3; i <= 3; i++) {
    plank(0, [i * 0.19, 0.216, 0], 0.177, 0.035, 1.306, 1.039 + 0.32 * (i % 2));
  }
  for (const z of sides) {
    plank(2, [0, 0.229, 0.634 * z], 1.42, 0.039, 0.071);
    for (let i = 0; i < 3; i++) rail(2, [0.25 * z, 0.252, (i - 1) * 0.252], 0.121, 0.018, 0.136, 0.08);
  }
  for (const side of sides) {
    const x = 0.858 * side;
    for (const z of sides) {
      const anchor = [x, 0, 0.44 * z];
      turned(
        4,
        anchor,
        [
          [0.196, 0.164],
          [0.434, 0.179],
          [0.51, 0.103],
        ],
        7,
      );
      turned(
        0,
        anchor,
        [
          [0.471, 0.092],
          [2.822, 0.103],
        ],
        8,
      );
      for (let j = 0; j < 5; j++) {
        const h = 0.552 + j * 0.494;
        turned(
          2,
          anchor,
          [
            [h, 0.109],
            [h + 0.077, 0.108],
          ],
          7,
        );
      }
    }
    for (let i = 0; i < 4; i++) {
      const z = i % 2 ? 0.423 : -0.423;
      beam(1, [x, 0.584 + 0.493 * i, z], [x, 1.077 + 0.493 * i, -z], 0.045, 0.045, 6);
    }
    const station = side < 0 ? 0.471 : 1.811;
    const foot = [side * 1.274, 0, 0];
    for (let i = 0; i < 2; i++) {
      const h = station - 0.122;
      const at = [foot[0] + 0.084 * i * side, 0, i ? -0.375 : 0.293];
      turned(
        4,
        at,
        [
          [0.029, 0.394, 0.442],
          [h * 0.487, 0.414, 0.508],
          [h, 0.297, 0.423],
        ],
        6,
        i ? 1 : 0.829,
        0.488,
      );
    }
    for (let q = 0; q < 7; q++) {
      const u = q * 0.913;
      const r = 0.111 + 0.073 * (0.5 + 0.5 * sin(q * 14));
      const height = 0.277 + 0.563 * (0.5 + 0.5 * sin(13.93 * q));
      const p = [foot[0] + side * 0.419 * cos(u), 0, 0.699 + 0.148 * sin(u)];
      const h = side < 0 ? 0.061 : 0.776 - 0.596 * abs(cos(u));
      const base = [p[0], 0, p[2] - 0.062];
      turned(
        0,
        base,
        [
          [0.021, r * 1.17],
          [0.08 + h * 0.67, r * 1.45],
          [h + 0.092, r * 0.964],
        ],
        6,
        0.871,
        u + 0.211,
      );
      turned(
        4,
        base,
        [
          [h + 0.047, r * 0.942],
          [h + 0.1, r * 1.214],
          [h + 0.136, r * 0.96],
        ],
        6,
        1.136,
        u,
      );
      if (side > 0) {
        turned(
          2,
          base,
          [
            [h + 0.022, r * 1.031],
            [h + 0.041, r * 1.113],
          ],
          6,
          1.196,
          u,
        );
      }
      turned(
        q % 2 ? 5 : 6,
        p,
        [
          [h, r * 0.341],
          [h + 0.091, r],
          [h + height * 0.636, r * 0.754],
          [h + height, 0.017],
        ],
        5,
        1.1 + q * 0.068,
        u,
      );
    }
    block(0, [foot[0], station - 0.121, 0], 0.953, 0.132, 1.204, 0.047);
    plank(2, [foot[0], station - 0.053, 0], 0.942, 0.072, 1.161);
    for (let i = -2; i < 3; i++)
      plank(1, [foot[0] + i * 0.181, station - 0.019, 0], 0.174, 0.038, 1.128, i % 2 === 0 ? 1.057 : 1.189);
    disc(0, foot[0], station - 0.119, 0.627, 0.144, 0.088, 9);
    disc(2, foot[0], station - 0.119, 0.677, 0.109, 0.047, 9);
    emblem(4, foot[0], station - 0.119, 0.711, 0.084, 0.565, 4);
  }
  plank(0, [0, 2.804, 0], 2.131, 0.223, 1.179);
  block(2, [0, 2.926, 0], 2.245, 0.084, 1.32, 0.047);
  for (const s of sides) {
    rail(1, [s * 0.532, 3.108, 0], 1.164, 0.126, 1.389, -s * 0.282);
    rail(4, [s * 0.531, 3.171, 0], 1.161, 0.093, 1.419, -s * 0.282, 1.13);
    beam(2, [s * 0.371, 2.811, 0.553], [s * 0.978, 2.531, 0.553], 0.06, 0.06, 6);
  }
  disc(0, 0, 2.846, 0.646, 0.37, 0.159, 14);
  disc(2, 0, 2.846, 0.726, 0.321, 0.119, 14);
  disc(0, 0, 2.846, 0.797, 0.253, 0.063, 14);
  emblem(6, 0, 2.846, 0.851, 0.21, 0.404, 4);
  for (const s of sides) {
    disc(7, s * 0.613, 2.815, 0.611, 0.081, 0.07, 10, 1.101);
    beam(2, [s * 0.931, 2.949, -0.701], [s * 0.931, 2.949, 0.707], 0.047);
    for (let z = -3; z <= 3; z++) {
      const p = 0.201 * z;
      beam(1, [s * 1.094, 3.051, p], [s * 0.019, 3.362, p], 0.033, 0.024, 6, 1.266);
    }
  }
  beam(2, [0, 3.352, -0.733], [0, 3.352, 0.733], 0.063);
  for (let i = 0; i < 3; i++) {
    const h = 1.733 + 0.066 * (i % 2);
    arch(0, 1.32 - 0.068 * i, 0.19, 0.712 + i * 0.041, 0.547 - 0.121 * i, h - 1.298, 0.077, 1.24);
  }
  // Rack spacing and teeth agree with a 0.176 m pitch radius.
  plank(0, [-0.781, 1.522, 0.627], 0.093, 2.157, 0.122);
  plank(0, [0.841, 1.41, 0.617], 0.078, 2.451, 0.108);
  for (let i = 0; i < 4; i++) {
    const h = 0.491 + i * 0.515;
    block(2, [0.841, h, 0.624], 0.138, 0.066, 0.14, 0.007);
  }
  for (let i = 0; i < 20; i++) {
    const y = 0.471 + (i - 0.5) * ((tau * 0.176) / 10);
    plank(2, [-0.717, y, 0.648], 0.087, 0.048, 0.125);
  }
});
model('mine_car', 'Freight platform with arrow markings, crossed braces and safety rails', (f) => {
  const { plank, beam, ball, block, rail, disc } = f;
  block(0, [0, -0.112, 0], 1.543, 0.114, 1.11, 0.061);
  for (let i = 0; i < 8; i++)
    plank(1, [0.187 * (i - 3.5), -0.031, 0], 0.181, 0.062, 1.047, i % 2 ? 1.07 : 1.21);
  for (const z of sides) {
    const u = 0.501 * z;
    rail(2, [0, -0.061, u], 1.47, 0.082, 0.057);
    for (const x of [-0.623, 0, 0.623]) {
      beam(2, [x, 0, u], [x, 0.456, u], 0.029, 0.026, 6);
      ball(3, [x, 0.47, u], 0.042);
    }
    for (const s of sides) {
      beam(0, [s * 0.61, 0.413, u], [0, 0.11, u], 0.021);
      beam(0, [s * 0.61, 0.11, u], [0, 0.413, u], 0.021);
      block(6, [s * 0.414, 0.013, 0.115 * z], 0.06, 0.022, 0.314, 0.006, 1.117, 0.664 * z);
    }
    beam(2, [-0.706, 0.454, u], [0.706, 0.454, u], 0.028);
  }
  disc(0, -0.524, 0, 0.562, 0.098, 0.188, 9);
});
model('mine_gear', 'Ten tooth pinion with a turquoise hub and four bolts', ({ disc, rail, emblem }) => {
  disc(2, 0, 0, 0, 0.164, 0.063, 14);
  disc(0, 0, 0, 0.045, 0.133, 0.046, 14);
  disc(6, 0, 0, 0.075, 0.084, 0.023, 9);
  orbit(10, (a) => rail(2, [0.175 * cos(a), 0.175 * sin(a), 0], 0.052, 0.044, 0.085, a));
  emblem(3, 0, 0, 0.101, 0.071, 0.441, 4);
});
model('mine_weight', 'Sliding iron ballast with green enamel facing', ({ plank, block, disc, rail }) => {
  block(0, [0, 0, 0], 0.327, 0.414, 0.218, 0.037);
  plank(6, [0, 0, 0.121], 0.243, 0.292, 0.052);
  for (const s of sides) plank(2, [0, 0.169 * s, 0.033], 0.342, 0.067, 0.239);
  disc(3, 0, 0, 0.146, 0.067, 0.059, 6);
});
