// Four festival stalls. +Z faces the line of customers. The iron,
// bamboo lid and kettle use local origins on their hinges.
// node tools/meshes/festival.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '07112c 1a2144 274563 5b8da4',
  brass = '643537 c16724 ffa82b fff190',
  cream = '824869 d39d8f ffe8bb fffff1',
  lemon = 'bd5d0b ec9022 ffd545 fff6a1',
  melon = '8a184c d92342 ff5955 ffb871';
const palettes = {
  waffle: [
    ink,
    '4a1b34 872934 b7472a f5a25b',
    brass,
    cream,
    '83113a cb1b33 ff5334 ffb647',
    '542239 b95317 e99021 fff071',
    '154457 148493 28cac2 baffdd',
    '402e73 4146c4 48a7df aedfff',
  ],
  ice: [
    ink,
    '341a5e 3c4590 176cc5 64beef',
    brass,
    cream,
    '1a508b 2387c0 3edceb e1ffff',
    '8a2755 e23879 ff7ca4 ffe8f1',
    melon,
    '524892 8387ef bce3ff f3fcff',
  ],
  bao: [
    ink,
    '4a1d30 904336 c67336 ffea9a',
    brass,
    cream,
    '0e434a 13615d 21a876 7de971',
    '5f6c16 aabe22 dcec55 fff391',
    melon,
    '661c43 a0422f e79244 fff4b0',
  ],
  corn: [
    ink,
    '4b1430 8e1e35 b63a32 f68d47',
    brass,
    cream,
    '812449 b4113b f52e34 ff8660',
    '134775 246ea5 4299db 6bffd4',
    lemon,
    '422965 673fa9 955ed5 d6aeff',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'festival_' + name,
    'Eight painted ramps for the ' + name + ' stall. The face normal selects the light level.',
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
  'festival_haze',
  'Contact shadow and soft bloom above the serving tray',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);

paint(
  'festival_steam',
  'Five round lobes with a ragged outer curl',
  (x, y) => {
    const a = Math.atan2(y, x);
    const r = 0.73 + 0.085 * cos(5 * a) + 0.032 * sin(8 * a) + 0.055 * (noise(6 * x, 7 * y, 87) - 0.45);
    return clamp((r - hypot(x, y)) * 6.89) * clamp(1 - 0.66 * hypot(x, y));
  },
  { side: 96 },
);
paint(
  'festival_star',
  'Four sharp points fading into a small bright core',
  (x, y) => {
    const r = abs(x) + abs(y) + 5.71 * abs(x * y);
    return clamp((0.91 - r) * 8.682) * (1 - clamp(r) * 0.391);
  },
  { side: 96 },
);
paint(
  'festival_band',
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
  'festival_crumb',
  'An angular sugar crystal',
  (x, y) => clamp((0.69 - abs(x) * 1.12 - abs(y) * 0.807) * 39),
  { side: 48 },
);

function model(name, description, build) {
  shape('festival_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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
    function face(x, y, z, s, patch = 0) {
      for (const side of sides) {
        const at = x + side * s;
        if (patch) disc(0, at, y, z, 0.582 * s, 0.068, 10, 0.89);
        disc(patch ? 3 : 0, at, y, z + 0.04, s * (patch ? 0.271 : 0.243), 0.077, 9, 1.03);
        disc(
          patch ? 0 : 3,
          at - 0.047 * s,
          y + 0.072 * s,
          z + 0.079,
          s * (patch ? 0.152 : 0.098),
          0.026,
          8,
          1.31,
        );
      }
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
      face,
    });
  });
}

const sides = [-1, 1];

// A low plinth with a separate serving counter. The front of every stall
// stays open so that its mechanism also reads from above in a city game.
function booth(kind, f) {
  const { block, plank, disc, beam, turned, rail } = f;
  const snow = kind === 'ice',
    bamboo = kind === 'bao',
    band = kind === 'corn';
  const trim = snow ? 7 : bamboo ? 5 : 3;
  const dark = snow ? 0 : 1;
  const board = bamboo ? 7 : band ? 4 : snow ? 1 : 5;
  block(0, [0, 0.067, 0.035], 2.414, 0.114, 2.104, 0.182, 0.97);
  block(dark, [0, 0.131, 0.037], 2.478, 0.104, 2.204, 0.167, 1.09);
  block(trim, [0, 0.193, 0.038], 2.427, 0.059, 2.118, 0.162, 0.96);
  block(1, [0, 0.431, 0.073], 2.051, 0.532, 1.756, 0.137, 0.884);
  block(4, [0, 0.301, 0.104], 2.102, 0.073, 1.806, 0.074, 1.07);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.202;
    plank(i % 2 ? board : bamboo ? 1 : 3, [x, 0.502, 0.961], 0.18, 0.338, 0.048, i % 2 ? 0.88 : 1.112);
  }
  plank(2, [0, 0.652, 0.989], 1.975, 0.052, 0.053);
  block(dark, [0, 0.709, 0.089], 2.278, 0.108, 1.983, 0.089);
  block(trim, [0, 0.782, 0.114], 2.294, 0.092, 2.055, 0.084, 1.075);
  block(1, [0, 1.194, -0.469], 1.916, 1.032, 0.861, 0.107, 0.883);
  plank(0, [0, 1.313, -0.031], 1.739, 0.804, 0.089);
  for (const s of sides) {
    const x = 0.905 * s;
    plank(4, [s * 0.965, 1.231, -0.472], 0.037, 0.835, 0.654, 1.13);
    plank(0, [s * 0.989, 1.342, -0.462], 0.049, 0.47, 0.486, 0.88);
    plank(snow ? 4 : bamboo ? 5 : 2, [s * 1.013, 1.342, -0.462], 0.037, 0.356, 0.367, 1.171);
    for (let j = -1; j <= 1; j++) plank(dark, [1.031 * s, 1.342, -0.46 + j * 0.118], 0.029, 0.406, 0.026);
    for (const z of [-0.557, -0.004, 0.539]) {
      plank(board, [1.031 * s, 0.497, z], 0.047, 0.317, 0.53, 0.984);
      plank(dark, [1.064 * s, 0.492, z], 0.023, 0.338, 0.033, 0.89);
    }
    const post = [x, 0, 0.03];
    turned(
      bamboo ? 4 : band ? 5 : dark,
      post,
      [
        [0.822, 0.12],
        [0.907, 0.125],
        [0.976, 0.092],
        [1.609, 0.098],
        [1.749, 0.134],
      ],
      8,
      1.056,
    );
    for (const y of [0.943, 1.59])
      turned(
        2,
        post,
        [
          [y - 0.032, 0.112],
          [y + 0.032, 0.113],
        ],
        8,
      );
    if (bamboo)
      for (let j = 0; j < 2; j++)
        turned(
          5,
          post,
          [
            [1.1 + j * 0.234, 0.111],
            [1.14 + j * 0.234, 0.096],
          ],
          7,
        );
    beam(0, [1.109 * s, 0.216, 0.969], [1.109 * s, 0.311, 0.969], 0.081, 0.067, 7);
    rail(2, [s * 0.871, 0.504, 1.002], 0.046, 0.319, 0.035, s * 0.139);
    disc(2, 0.748 * s, 0.492, 1.011, 0.042, 0.041, 7);
    for (let j = 0; j < 2; j++) {
      const p = [s * (0.851 + j * 0.106), 0, 0.654 + j * 0.214];
      const h = j ? 0.172 : 0.272;
      turned(
        j ? 4 : board,
        p,
        [
          [0.824, 0.095],
          [0.887, 0.104],
          [0.838 + h, 0.08],
        ],
        8,
      );
      turned(
        2,
        p,
        [
          [0.826 + h, 0.091],
          [0.869 + h, 0.065],
        ],
        7,
      );
    }
  }
  plank(2, [0, 1.626, 0.055], 1.741, 0.045, 0.058, 1.112);
  // A shallow shelf of supplies behind the moving tools.
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.278;
    const h = 1.291 + 0.14 * (j % 2);
    turned(
      j % 2 ? 4 : trim,
      [x, 0, 0.023],
      [
        [0.875, 0.088],
        [h - 0.102, 0.092],
        [h - 0.051, 0.055],
      ],
      6,
      0.849,
    );
    plank(2, [x, h - 0.03, 0.033], 0.139, 0.044, 0.131, 0.822);
  }
  plank(dark, [0, 0.894, 0.046], 1.478, 0.112, 0.108);
}
function eave(f, k, r, accent) {
  const { block, plank } = f;
  block(k, [0, -0.024, -0.016], 2.272, 0.153, 1.174, 0.101, 0.931);
  block(2, [0, 0.059, -0.021], 2.305, 0.04, 1.223, 0.061);
  block(r, [0, 0.113, 0.009], 2.389, 0.081, 1.281, 0.079);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.257;
    const h = i % 2 ? 0.189 : 0.219;
    block(i % 2 ? accent : r, [x, 0.031, 0.643], 0.253, h, 0.094, 0.033, 1.034);
    plank(2, [x, 0.043 - h * 0.462, 0.702], 0.234, 0.022, 0.026);
  }
}

model('waffle_counter', 'Caramel counter with a brass hinge and a cast iron cooking plate', (f) => {
  booth('waffle', f);
  const { turned, beam, plank, disc, emblem } = f;
  const center = [0, 0, 0.728];
  turned(
    1,
    center,
    [
      [0.824, 0.477],
      [0.862, 0.526],
      [0.911, 0.517],
    ],
    16,
    1.163,
  );
  turned(
    2,
    center,
    [
      [0.886, 0.522],
      [0.924, 0.51],
    ],
    16,
  );
  turned(
    0,
    center,
    [
      [0.923, 0.502],
      [0.956, 0.479],
    ],
    16,
    1.074,
  );
  for (const s of sides) {
    beam(2, [s * 0.261, 0.974, 0.223], [s * 0.448, 0.974, 0.223], 0.074, 0.072, 8);
    plank(0, [s * 0.34, 0.905, 0.223], 0.162, 0.161, 0.128);
  }
  disc(1, 0, 0.481, 1.037, 0.22, 0.055, 12);
  emblem(2, 0, 0.483, 1.071, 0.178, 0.62, 7);
});
model('waffle_roof', 'Rooster sign above a red tile roof with a cyan weather vane', (f) => {
  eave(f, 1, 4, 3);
  const { material, bevel, plank, rail, ball, disc, face, beam, block, cut } = f;
  material(4);
  bevel(
    [
      [0.14, 1.135, 0.569, 0.096],
      [0.22, 1.021, 0.535, 0.095],
      [0.51, 0.68, 0.362, 0.061],
      [0.56, 0.562, 0.32, 0.047],
    ],
    1.01,
  );
  for (const s of sides) {
    for (let j = 0; j < 2; j++)
      rail(6, [0.86 * s, 0.41 - j * 0.144, 0.328], 0.566, 0.082, 0.171, -s * (0.583 - j * 0.234));
    rail(2, [0.887 * s, 0.193, 0.385], 0.338, 0.051, 0.073, 0.141 * s);
  }
  block(6, [0, 0.562, -0.152], 1.218, 0.081, 0.462, 0.07);
  // Crest, cheek feathers and beak stay readable from both sides.
  ball(3, [0, 0.524, 0.253], [0.562, 0.499, 0.433], 1.032, 12);
  for (let i = -1; i <= 1; i++)
    ball(4, [i * 0.182, 1.05 - 0.09 * abs(i), 0.288], [0.144, i ? 0.187 : 0.234, 0.137], 1.097);
  face(0, 0.57, 0.637, 0.226);
  for (const s of sides) {
    disc(4, s * 0.303, 0.414, 0.641, 0.069, 0.044, 9);
    rail(1, [s * 0.24, 0.692, 0.679], 0.184, 0.042, 0.04, -s * 0.228);
  }
  ball(4, [0, 0.303, 0.645], [0.109, 0.129, 0.059]);
  cut(
    2,
    [
      [-0.155, 0.512],
      [0.155, 0.512],
      [0, 0.323],
    ],
    0.717,
    0.19,
    1.21,
  );
  for (const s of sides) {
    beam(6, [s * 1.031, 0.173, -0.27], [s * 1.031, 0.557, -0.27], 0.093, 0.084);
    ball(2, [s * 1.031, 0.56, -0.27], 0.101);
  }
});
model('waffle_iron', 'Top plate rotating around its rear axle with a grid on the underside', (f) => {
  const { turned, beam, block, plank } = f;
  const c = [0, 0, 0.505];
  beam(0, [-0.269, 0, 0], [0.269, 0, 0], 0.079, 0.08, 9);
  turned(
    0,
    c,
    [
      [-0.014, 0.488],
      [0.083, 0.508],
      [0.129, 0.488],
    ],
    16,
  );
  turned(
    2,
    c,
    [
      [0.087, 0.512],
      [0.143, 0.49],
    ],
    16,
  );
  turned(
    4,
    c,
    [
      [0.139, 0.482],
      [0.182, 0.424],
      [0.218, 0.212],
    ],
    16,
  );
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.158,
      l = 2 * Math.sqrt(0.207 - x * x);
    plank(0, [x, -0.028, 0.505], 0.031, 0.048, l, 1.236);
    plank(0, [0, -0.029, 0.505 + x], l, 0.052, 0.032, 1.164);
  }
  for (const s of sides) {
    plank(2, [s * 0.166, 0.086, 1.013], 0.055, 0.079, 0.159);
  }
  block(6, [0, 0.095, 1.12], 0.477, 0.11, 0.119, 0.035);
});
model(
  'waffle_cake',
  'Golden baked waffle with a real raised grid, syrup and two berries',
  ({ turned, plank, ball }) => {
    turned(
      1,
      [0, 0, 0],
      [
        [0, 0.387],
        [0.05, 0.44],
        [0.096, 0.414],
      ],
      16,
      1.146,
    );
    for (let i = -2; i < 3; i++) {
      const v = i * 0.14,
        l = 2 * Math.sqrt(0.162 - v * v);
      plank(5, [v, 0.123, 0], 0.046, 0.073, l, 1.127);
      plank(5, [0, 0.121, v], l, 0.066, 0.045, 1.168);
    }
    for (let j = 0; j < 2; j++) {
      ball(7, [0.216 + j * 0.057, 0.17, 0.182 - 0.163 * j], 0.098, 1.035, 8);
      ball(4, [-0.258 - j * 0.046, 0.154, -0.1 + 0.146 * j], 0.084, 0.992, 7);
    }
  },
);
model('waffle_butter', 'A square of butter with two mint leaves', ({ block, rail }) => {
  block(5, [0, 0.036, 0], 0.273, 0.088, 0.218, 0.025, 1.41);
  block(3, [0, 0.069, 0], 0.234, 0.032, 0.19, 0.021, 1.086);
  for (const s of sides) rail(6, [s * 0.057, 0.112, 0], 0.136, 0.058, 0.078, s * 0.372);
});

model('ice_counter', 'Frosted counter with an ice shaver mount and a round enamel tray', (f) => {
  booth('ice', f);
  const { disc, emblem, beam, turned, plank, block } = f;
  disc(0, 0, 0.48, 1.028, 0.22, 0.052, 10);
  emblem(7, 0, 0.49, 1.076, 0.185, 0.341, 6);
  turned(
    1,
    [0, 0, 0.699],
    [
      [0.826, 0.49],
      [0.868, 0.481],
      [0.893, 0.41],
    ],
    14,
  );
  turned(
    4,
    [0, 0, 0.699],
    [
      [0.882, 0.418],
      [0.909, 0.39],
    ],
    14,
    1.19,
  );
  for (const s of sides) {
    beam(0, [0.539 * s, 0.828, 0.553], [0.539 * s, 1.804, 0.553], 0.069, 0.067, 8);
    for (const y of [0.865, 1.612, 1.721])
      beam(2, [0.539 * s, y, 0.553], [0.539 * s, y + 0.054, 0.553], 0.089, 0.089, 8);
    block(4, [0.539 * s, 1.795, 0.304], 0.148, 0.161, 0.796);
  }
  block(0, [0, 1.801, 0.449], 1.242, 0.143, 0.274, 0.055);
  turned(
    2,
    [0, 0, 0.465],
    [
      [1.743, 0.16],
      [1.892, 0.167],
    ],
    10,
    1.157,
  );
  plank(7, [0, 1.818, 0.591], 0.816, 0.034, 0.038);
  turned(
    0,
    [0, 0, 0.465],
    [
      [1.864, 0.138],
      [2.094, 0.123],
    ],
    10,
    1.153,
  );
  turned(
    5,
    [0, 0, 0.465],
    [
      [2.066, 0.146],
      [2.14, 0.128],
    ],
    10,
  );
});
model('ice_roof', 'A scarfed penguin on a snowy roof with a row of short icicles', (f) => {
  eave(f, 1, 4, 7);
  const { turned, ball, disc, beam, rail, cut, face } = f;
  turned(
    7,
    [0, 0, 0.006],
    [
      [0.116, 1.172, 0.661],
      [0.237, 1.082, 0.601],
      [0.298, 0.913, 0.565],
    ],
    14,
    1.129,
  );
  for (let i = -4; i <= 4; i++)
    beam(7, [i * 0.236, 0.035, 0.704], [i * 0.236, -0.062 - ((i % 3) + 1) * 0.071, 0.704], 0.072, 0.009, 5);
  ball(0, [0, 0.644, 0.091], [0.634, 0.548, 0.51], 1.123, 12);
  for (const s of sides) {
    ball(3, [s * 0.203, 0.671, 0.477], [0.287, 0.292, 0.146], 1.26, 10);
    rail(0, [s * 0.658, 0.613, 0.167], 0.457, 0.168, 0.328, s * 0.638, 1.147);
    ball(2, [s * 0.272, 0.307, 0.549], [0.203, 0.098, 0.145], 1.081);
    disc(5, 0.32 * s, 0.593, 0.598, 0.068, 0.071, 8);
  }
  face(0, 0.704, 0.581, 0.214);
  cut(
    2,
    [
      [-0.125, 0.647],
      [0.125, 0.647],
      [0, 0.482],
    ],
    0.655,
    0.132,
    1.12,
  );
  turned(
    6,
    [0, 0, 0.134],
    [
      [0.359, 0.604, 0.488],
      [0.457, 0.633, 0.503],
      [0.523, 0.592, 0.475],
    ],
    13,
    1.161,
  );
  rail(6, [-0.491, 0.336, 0.545], 0.185, 0.311, 0.087, -0.297);
  for (const s of sides) {
    const at = [s * 0.877, 0, -0.182];
    turned(
      4,
      at,
      [
        [0.202, 0.146],
        [0.462, 0.152],
        [0.693, 0.022],
      ],
      5,
      1.214,
    );
    turned(
      7,
      [s * 1.044, 0, -0.041],
      [
        [0.222, 0.092],
        [0.466, 0.034],
      ],
      6,
      1.11,
    );
  }
});
model(
  'ice_blade',
  'A rotating striped ice plane with a metal rim and three flutes',
  ({ turned, plank, beam }) => {
    const c = [0, 0, 0];
    turned(
      1,
      c,
      [
        [0, 0.152],
        [0.064, 0.284],
        [0.162, 0.282],
        [0.223, 0.19],
        [0.272, 0.081],
        [0.409, 0.068],
      ],
      12,
      1.059,
    );
    turned(
      2,
      c,
      [
        [0.037, 0.247],
        [0.074, 0.292],
        [0.088, 0.287],
      ],
      12,
    );
    turned(
      4,
      c,
      [
        [0.106, 0.292],
        [0.149, 0.292],
      ],
      12,
      1.234,
    );
    for (const a of orbit(3, (k) => k)) {
      beam(3, yRotate(a, [0, 0.077, 0.286]), yRotate(a + 0.481, [0, 0.174, 0.27]), 0.031, 0.036, 6, 1.061);
    }
    turned(
      7,
      c,
      [
        [-0.042, 0.057],
        [0.008, 0.126],
      ],
      9,
      1.27,
    );
  },
);
model('ice_cup', 'A pink and white footed bowl with a frozen blue rim', ({ turned, disc, emblem }) => {
  const c = [0, 0, 0];
  turned(
    5,
    c,
    [
      [0, 0.18],
      [0.055, 0.191],
      [0.09, 0.138],
      [0.217, 0.294],
      [0.318, 0.337],
    ],
    14,
  );
  turned(
    3,
    c,
    [
      [0.122, 0.181],
      [0.167, 0.234],
    ],
    14,
    1.223,
  );
  turned(
    0,
    c,
    [
      [0.294, 0.335],
      [0.32, 0.36],
    ],
    14,
    1.042,
  );
  turned(
    4,
    c,
    [
      [0.316, 0.366],
      [0.373, 0.351],
    ],
    14,
    1.147,
  );
  disc(1, 0, 0.216, 0.284, 0.092, 0.09, 9);
  emblem(3, 0, 0.213, 0.341, 0.078, 0.56);
});
model('ice_scoop', 'Overlapping bands of shaved ice with blueberry and rose syrup', ({ turned, ball }) => {
  const c = [0, 0, 0];
  turned(
    4,
    c,
    [
      [0, 0.297],
      [0.053, 0.346],
      [0.146, 0.277],
      [0.23, 0.207],
      [0.366, 0.062],
    ],
    13,
    1.17,
  );
  for (let i = 0; i < 18; i++) {
    const a = i * 1.222,
      r = 0.275 - 0.0128 * i,
      size = 0.106 - 0.0024 * i;
    ball(
      i < 5 ? 4 : i < 12 ? 5 : 7,
      [r * cos(a), 0.071 + 0.0169 * i, r * sin(a)],
      [size, size * 0.827, size],
      1.119,
      6,
    );
  }
});
model('ice_cherry', 'Red cherry with a curved fruit stem and a green-blue leaf', ({ ball, beam, rail }) => {
  ball(6, [0, 0.07, 0], [0.113, 0.103, 0.112], 1.109, 9);
  beam(1, [0.014, 0.141, 0], [0.03, 0.231, -0.014], 0.016, 0.016, 5);
  beam(1, [0.03, 0.231, -0.014], [0.078, 0.276, -0.022], 0.016, 0.011, 5);
  rail(4, [-0.032, 0.217, -0.007], 0.125, 0.056, 0.081, -0.345);
  ball(3, [-0.045, 0.122, 0.069], 0.025, 1.45, 6);
});

model('bao_counter', 'Bamboo kitchen with a brass clasp and a double-deck steamer', (f) => {
  booth('bao', f);
  const { turned, plank, ball, beam, disc, emblem, rail } = f;
  disc(1, 0, 0.476, 1.026, 0.204, 0.046, 10);
  disc(4, 0, 0.476, 1.055, 0.186, 0.037, 10);
  for (const s of sides) rail(5, [s * 0.057, 0.49, 1.086], 0.132, 0.067, 0.031, s * 0.63, 1.239);
  const c = [0, 0, 0.678];
  turned(
    1,
    c,
    [
      [0.822, 0.53],
      [0.892, 0.571],
      [1.117, 0.571],
    ],
    16,
    1.187,
  );
  for (let i = 0; i < 2; i++) {
    const y = 0.889 + i * 0.162;
    turned(
      7,
      c,
      [
        [y - 0.054, 0.584],
        [y + 0.051, 0.583],
      ],
      16,
      1.185,
    );
    turned(
      2,
      c,
      [
        [y + 0.046, 0.592],
        [y + 0.069, 0.594],
      ],
      16,
      1.042,
    );
    for (const s of sides) plank(1, [s * (0.147 + i * 0.031), y, 1.232], 0.038, 0.104, 0.043);
  }
  turned(
    1,
    c,
    [
      [1.108, 0.545],
      [1.135, 0.562],
    ],
    16,
    0.836,
  );
  turned(
    4,
    c,
    [
      [1.124, 0.494],
      [1.136, 0.494],
    ],
    15,
    1.19,
  );
  for (const s of sides) {
    beam(2, [0.548 * s, 1.043, 0.676], [0.677 * s, 1.043, 0.676], 0.042, 0.048, 7);
    ball(4, [0.692 * s, 1.043, 0.676], [0.061, 0.075, 0.148], 1.133);
  }
});
model('bao_roof', 'Panda with round ears and a red collar riding a swept jade roof', (f) => {
  const { cut, plank, rail, beam, ball, face, disc, block } = f;
  block(1, [0, -0.014, -0.046], 2.114, 0.211, 1.157, 0.104, 0.94);
  cut(
    4,
    [
      [-1.181, 0.036],
      [1.181, 0.036],
      [0.733, 0.344],
      [-0.733, 0.344],
    ],
    0,
    1.221,
    1.147,
  );
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.258;
    beam(4, [x, 0.124 + 0.016 * i * i, 0.635], [x * 0.731, 0.351, -0.416], 0.071, 0.081, 7, 0.998);
    disc(2, x, 0.093 + 0.018 * i * i, 0.647, 0.077, 0.093, 8);
  }
  for (const s of sides) {
    rail(4, [s * 0.975, 0.239, 0.028], 0.591, 0.116, 1.341, 0.47 * s);
    rail(5, [s * 0.975, 0.317, 0.028], 0.604, 0.062, 1.348, 0.47 * s);
    ball(2, [s * 1.213, 0.416, 0.405], 0.087);
    const lamp = [s * 0.901, 0.116, 0.513];
    beam(1, lamp, [lamp[0], -0.16, 0.513], 0.015);
    ball(6, [s * 0.901, -0.196, 0.513], [0.151, 0.193, 0.152], 1.127, 8);
    for (const dy of [-0.37, -0.042]) plank(2, [s * 0.901, dy, 0.513], 0.178, 0.054, 0.174);
    rail(6, [s * 0.901, -0.473, 0.513], 0.029, 0.178, 0.029, 0, 1.186);
  }
  for (const s of sides) disc(0, s * 0.419, 0.933, -0.052, 0.196, 0.194, 12);
  ball(3, [0, 0.67, 0.109], [0.623, 0.506, 0.515], 1.133, 13);
  face(0, 0.693, 0.559, 0.236, 1);
  ball(0, [0, 0.574, 0.602], [0.079, 0.052, 0.056]);
  for (const s of sides) {
    disc(6, s * 0.342, 0.562, 0.568, 0.062, 0.025, 8);
    ball(0, [0.472 * s, 0.412, 0.436], [0.136, 0.121, 0.118]);
  }
  block(6, [0, 0.31, 0.402], 0.621, 0.141, 0.099);
  disc(2, 0, 0.295, 0.496, 0.099, 0.07);
});
model('bao_lid', 'A split cane handle and interlaced slats on a bamboo lid', ({ turned, plank, beam }) => {
  // The pivot is at the back edge. All distances are local to that edge.
  const c = [0, 0, 0.588];
  turned(
    1,
    c,
    [
      [0, 0.594],
      [0.09, 0.605],
      [0.125, 0.564],
    ],
    16,
    1.128,
  );
  turned(
    2,
    c,
    [
      [0.01, 0.606],
      [0.04, 0.606],
    ],
    16,
  );
  turned(
    7,
    c,
    [
      [0.119, 0.568],
      [0.17, 0.512],
    ],
    16,
    1.026,
  );
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.136,
      len = 2 * Math.sqrt(0.23 - x * x);
    plank(7, [x, 0.175, 0.588], 0.103, 0.037, len, i % 2 ? 1.198 : 1.085);
    plank(1, [0, 0.191, 0.588 + x], len, 0.022, 0.031, 0.898);
  }
  for (const s of sides) beam(4, [s * 0.183, 0.199, 0.588], [s * 0.145, 0.32, 0.588], 0.045, 0.046, 7);
  beam(4, [-0.168, 0.312, 0.588], [0.168, 0.312, 0.588], 0.053, 0.051, 7);
});
model('bao_tray', 'Jade platter with a raised rim for the three buns', ({ turned, material, stack }) => {
  const c = [0, 0, 0];
  turned(
    4,
    c,
    [
      [-0.012, 0.379],
      [-0.004, 0.482],
      [0.038, 0.509],
      [0.044, 0.478],
      [0, 0.441],
    ],
    19,
    1.042,
  );
  material(5);
  stack(
    [
      [0.021, 0.505],
      [0.031, 0.508],
      [0.035, 0.501],
      [0.022, 0.498],
      [0.021, 0.505],
    ].map(([y, r]) => orbit(19, (a) => [r * cos(a), y, r * sin(a)])),
    1.109,
    (p) => p,
    false,
  );
});
model(
  'bao_bun',
  'Pleated steamed bun with black sesame eyes and a folded crown',
  ({ turned, plank, disc, ball, beam, rail }) => {
    turned(
      3,
      [0, 0, 0],
      [
        [0, 0.132],
        [0.042, 0.192],
        [0.134, 0.205],
        [0.207, 0.171],
        [0.271, 0.071],
      ],
      11,
      1.162,
    );
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7;
      beam(
        3,
        [0.149 * sin(a), 0.187, 0.149 * cos(a)],
        [0.05 * sin(a + 0.754), 0.277, 0.05 * cos(a + 0.754)],
        0.044,
        0.035,
        6,
        1.08 + 0.064 * (i % 2),
      );
    }
    turned(
      7,
      [0, 0, 0],
      [
        [0.261, 0.072],
        [0.293, 0.044],
      ],
      7,
      1.178,
    );
    for (const s of sides) {
      disc(0, s * 0.064, 0.134, 0.182, 0.023, 0.051, 7);
      disc(6, s * 0.119, 0.108, 0.16, 0.022, 0.047, 6, 1.22);
    }
    rail(1, [0, 0.103, 0.207], 0.039, 0.012, 0.014);
  },
);

model('corn_counter', 'Candy striped popcorn cart on two lacquered wheels', (f) => {
  booth('corn', f);
  const { turned, disc, emblem, beam, plank, rail, block } = f;
  for (const s of sides) {
    const x = s * 0.936;
    disc(0, x, 0.347, 1.004, 0.334, 0.177, 14);
    disc(5, x, 0.347, 1.096, 0.277, 0.045, 14);
    for (let i = 0; i < 4; i++) rail(3, [x, 0.347, 1.13], 0.496, 0.039, 0.037, i * 0.7854);
    disc(2, x, 0.347, 1.17, 0.099, 0.099, 10);
  }
  block(4, [0, 0.498, 1.021], 0.994, 0.247, 0.082, 0.054);
  for (let i = -1; i <= 1; i++) emblem(6, i * 0.28, 0.499, 1.073, 0.121, 0.5);
  for (const side of sides) {
    beam(1, [side * 0.903, 1.69, 0.028], [side * 0.903, 2.057, 0.028], 0.106, 0.103, 8);
    block(2, [side * 0.903, 1.876, 0.028], 0.227, 0.054, 0.203);
  }
  block(4, [0, 1.763, -0.42], 1.903, 0.306, 0.793, 0.077, 0.931);
  // Kettle trunnion.
  beam(0, [-0.446, 1.637, 0.013], [-0.446, 1.637, 0.651], 0.082, 0.082, 8);
  block(2, [-0.446, 1.638, 0.261], 0.258, 0.192, 0.241, 0.046);
  block(0, [0.403, 0.872, 0.698], 0.758, 0.104, 0.69, 0.056);
  block(5, [0.403, 0.933, 0.698], 0.653, 0.052, 0.613, 0.042, 1.186);
});
model('corn_roof', 'Striped canopy with a crown of theatre lamps', (f) => {
  const { block, plank, rail, disc, ball, emblem, beam, cut } = f;
  block(5, [0, -0.013, 0], 2.344, 0.151, 1.189, 0.078);
  for (let i = -4; i <= 4; i++) {
    const x = 0.253 * i;
    const k = i % 2 ? 3 : 4;
    const h = 0.45 - 0.075 * abs(i);
    plank(k, [x, 0.139, 0.199], 0.251, 0.158, 1.587, 1.11, ([x, y, z]) => [
      x,
      y * 0.982 - z * 0.187,
      y * 0.187 + z * 0.982,
    ]);
    rail(k, [x, 0.087 + h / 2, -0.383], 0.251, h, 0.416);
    disc(k, x, -0.016, 0.984, 0.125, 0.081, 10);
    disc(i % 2 ? 4 : 3, x, -0.026, 1.026, 0.044, 0.036, 8, 1.174);
  }
  plank(2, [0, 0.071, 1.012], 2.318, 0.062, 0.059);
  cut(
    1,
    [
      [-0.911, 0.187],
      [0.911, 0.187],
      [0.734, 0.544],
      [0, 0.801],
      [-0.734, 0.544],
    ],
    0.239,
    0.27,
  );
  for (const s of sides) {
    cut(
      5,
      [
        [s * 0.204, 0.229],
        [s * 0.958, 0.254],
        [s * 0.813, 0.488],
        [s * 0.224, 0.642],
      ],
      0.395,
      0.17,
      1.089,
    );
    for (let i = 0; i < 3; i++) ball(6, [s * (0.446 + i * 0.19), 0.425 - i * 0.047, 0.508], 0.073, 1.334, 7);
    rail(2, [s * 0.533, 0.621, 0.423], 0.763, 0.061, 0.08, -s * 0.295, 1.154);
    beam(2, [s * 1.043, 0.123, -0.18], [s * 1.043, 0.689, -0.18], 0.047, 0.044, 7);
    cut(
      4,
      [
        [s * 1.033, 0.678],
        [s * 1.321, 0.584],
        [s * 1.046, 0.498],
      ],
      -0.175,
      0.049,
    );
    ball(6, [s * 1.043, 0.694, -0.18], 0.068);
  }
  disc(0, 0, 0.567, 0.463, 0.428, 0.149, 15);
  disc(4, 0, 0.567, 0.553, 0.388, 0.083, 16);
});
model('corn_star', 'A rotating five-point marquee with two inset stars', ({ emblem, disc }) => {
  emblem(2, 0, 0, 0, 0.45, 0.591, 5);
  emblem(6, 0, 0, 0.03, 0.38, 0.527, 5, 1.213);
  disc(4, 0, 0, 0.068, 0.129, 0.048, 8);
});
model(
  'corn_kettle',
  'A copper kettle on a rear pivot with a brass rim and an insulated handle',
  ({ turned, disc, beam, block, material, stack }) => {
    const c = [0, 0, 0];
    turned(
      2,
      c,
      [
        [-0.255, 0.167],
        [-0.221, 0.271],
        [-0.115, 0.334],
        [0.134, 0.361],
        [0.193, 0.349],
        [0.193, 0.312],
        [0.052, 0.292],
        [-0.16, 0.228],
      ],
      15,
      0.956,
    );
    turned(
      1,
      c,
      [
        [-0.185, 0.304],
        [0.04, 0.355],
        [0.103, 0.359],
        [0.103, 0.338],
        [-0.135, 0.286],
      ],
      15,
      1.228,
    );
    // Leave the center open. Kernels emerge from the inner lip.
    material(0);
    stack(
      [
        [0.178, 0.374],
        [0.213, 0.369],
        [0.213, 0.311],
        [0.178, 0.309],
        [0.178, 0.374],
      ].map(([y, r]) => orbit(15, (a) => [r * cos(a), y, r * sin(a)])),
      1,
      (p) => p,
      false,
    );
    turned(
      1,
      c,
      [
        [-0.077, 0.259],
        [-0.066, 0.253],
      ],
      15,
      0.741,
    );
    disc(0, 0, 0, 0.338, 0.115, 0.095, 10);
    disc(2, 0, 0, 0.392, 0.081, 0.044, 10);
    for (const x of [-0.161, 0.161]) disc(2, x, -0.026, 0.304, 0.032, 0.058, 6);
    // The handle sweeps forward of the canopy during a pour.
    beam(2, [-0.209, -0.026, 0.192], [-0.299, 0.004, 0.416], 0.037, 0.05, 7);
    block(5, [-0.308, 0.014, 0.419], 0.124, 0.113, 0.214, 0.029);
  },
);
model(
  'corn_box',
  'Blue paper popcorn tub with red and cream stripes and a gold star',
  ({ material, bevel, rail, plank, emblem, block }) => {
    material(4);
    bevel(
      [
        [0, 0.216, 0.18, 0.046],
        [0.03, 0.226, 0.19, 0.052],
        [0.358, 0.303, 0.251, 0.038],
        [0.358, 0.275, 0.222, 0.031],
        [0.069, 0.184, 0.164, 0.031],
      ],
      1.068,
    );
    for (let i = -2; i < 3; i++) {
      const x = i * 0.118;
      if (i % 2 === 0)
        plank(3, [x * 0.88, 0.187, 0.217], 0.054, 0.363, 0.025, 1.15, ([x, y, z]) => [
          x + 0.081 * i * y,
          y * 0.986 - 0.171 * z,
          z * 0.986 + 0.171 * y,
        ]);
    }
    // Wrap the rim with four separate strips, leaving the top open.
    for (const side of sides) {
      plank(5, [0, 0.348, side * 0.238], 0.604, 0.057, 0.049, 1.097);
      plank(5, [side * 0.286, 0.347, 0], 0.054, 0.059, 0.447, 1.06);
    }
    block(5, [0, 0.063, 0], 0.475, 0.066, 0.421);
    emblem(6, 0, 0.201, 0.264, 0.119, 0.488, 5, 1.186);
  },
);
model('corn_kernel', 'A popped kernel with three lobes around a golden center', ({ ball }) => {
  ball(2, [0, 0, 0], 0.062);
  for (let i = 0; i < 3; i++)
    ball(
      i === 2 ? 6 : 3,
      [0.039 * cos((i * tau) / 3), 0.038 * sin((i * tau) / 3), i % 2 ? 0.018 : -0.022],
      0.059,
      1.212,
      6,
    );
});
model('corn_pile', 'A mound of popcorn with toasted tips for the front of the carton', ({ ball, block }) => {
  block(6, [0, 0.011, 0], 0.536, 0.12, 0.406, 0.064);
  for (let j = -1; j < 2; j++)
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.108,
        z = j * 0.123;
      ball(
        (i + j) % 3 === 0 ? 6 : 3,
        [x, 0.104 - 0.024 * (abs(j) + abs(i)) + 0.013 * cos(i * 2.781 + j), z],
        [0.092, 0.096, 0.095],
        1.132 + 0.058 * sin(i * 3.7 + j),
        6,
      );
    }
});
