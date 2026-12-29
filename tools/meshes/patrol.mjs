// Four clockwork practice targets. +Z faces the player. Moving parts
// are modelled at their mechanical pivots.
// node tools/meshes/patrol.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise, sdBox } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '07112c 1a2144 274563 5b8da4',
  aubergine = '260f2b 4c2140 824045 cc7560',
  brass = '643537 c16724 ffa82b fff190',
  cream = '824869 d39d8f ffe8bb fffff1',
  lemon = 'bd5d0b ec9022 ffd545 fff6a1',
  mint = '134c73 128d9a 28d6bd a6fff3',
  glow = '2b557e 23b9f6 69fdf5 e2ffff',
  melon = '8a184c d92342 ff5955 ffb871';
const palettes = {
  crab: [ink, aubergine, brass, cream, '7c073d b71931 ff4035 ff9957', mint, melon, glow],
  puff: [ink, '3a1733 92433c c86d34 ffbd66', brass, cream, lemon, '19307a 1c67bd 14aceb 65e9ff', melon, glow],
  ram: [
    ink,
    aubergine,
    brass,
    cream,
    '7f1531 cf3536 fc7343 ffc468',
    '25215b 574389 8361ca f7affe',
    melon,
    'af2a35 fc7028 ffa143 fff6a9',
  ],
  snail: [
    ink,
    '352045 692e42 ae5b3c f9a162',
    brass,
    cream,
    '0b4c67 028d7f 16ca89 b2fd7e',
    '192d70 42379b a761dd e7baff',
    melon,
    glow,
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'patrol_' + name,
    'Eight painted ramps for the ' + name + ' target. The face normal selects the light level.',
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
  'patrol_haze',
  'Contact shadow under a moving target and bloom around a hit',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);

paint(
  'patrol_star',
  'Star-shaped impact and tracer glints',
  (x, y) => {
    const radius = 0.765 + 0.196 * cos(5 * Math.atan2(x, y));
    return clamp((radius - hypot(x, y)) * 32);
  },
  { side: 64 },
);
paint(
  'patrol_chip',
  'A narrow bevelled confetti flake with a chamfered end',
  (x, y) => clamp(0.494 - 42 * sdBox(x + 0.08 * y, y, 0.26, 0.691, 0.127)),
  { side: 48 },
);
paint(
  'patrol_pulse',
  'Hollow burst with eight long petals and a faint outer rim',
  (x, y) => {
    const r = hypot(x, y),
      a = Math.atan2(y, x);
    const edge = 0.75 + 0.166 * Math.pow(max(0, cos(a * 8)), 4);
    return clamp((0.047 - abs(r - edge)) * 33) + 0.224 * clamp((0.019 - abs(r - 0.955)) * 71);
  },
  { side: 128 },
);
paint(
  'patrol_dot',
  'A bright airborne droplet with a broad edge',
  (x, y) => clamp((0.792 - hypot(x, y)) * 17),
  { side: 48 },
);

function model(name, description, build) {
  shape('patrol_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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

function dial({ disc, emblem }, x, y, z, r) {
  // The central brass bullseye is also the hit marker.
  disc(0, x, y, z - 0.065, r * 1.095, 0.136, 16);
  disc(2, x, y, z, r, 0.062, 16, 1.072);
  disc(6, x, y, z + 0.047, r * 0.873, 0.055, 16, 1.093);
  disc(3, x, y, z + 0.076, r * 0.68, 0.047, 16, 1.137);
  disc(6, x, y, z + 0.105, r * 0.433, 0.041, 14, 1.149);
  disc(2, x, y, z + 0.129, r * 0.244, 0.027, 10, 1.29);
}
function orb({ turned }, k, pos, [x, y, z], gain = 1, n = 12, levels = 9, spin = 0) {
  const profile = all(levels, (i) => {
    const a = PI * (0.029 + (0.942 * i) / (levels - 1));
    return [-cos(a) * y, sin(a) * x, sin(a) * z];
  });
  turned(k, pos, profile, n, gain, spin);
}
// Eye, enamel rim, pupil and catch light.
function buttonEye(o, x, y, z, r) {
  const { disc } = o;
  orb(o, 3, [x, y, z], [r, r, r * 0.859], 1.151, 9, 6);
  disc(0, x, y, z + r * 0.721, r * 0.681, r * 0.337, 10, 0.512);
  disc(3, x - r * 0.169, y + r * 0.249, z + r * 0.941, r * 0.207, r * 0.137, 7, 1.28);
}
function key({ tube, beam, disc }, x, y, z, r) {
  beam(2, [x, y - r * 0.75, z], [x, y, z], r * 0.168, r * 0.133, 7);
  for (const s of sides)
    tube(
      2,
      all(15, (i) => {
        const a = (tau * i) / 14;
        return [x + s * r * (0.45 + 0.416 * sin(a)), y + r * 0.524 * (0.912 + cos(a)), z];
      }),
      r * 0.127,
      5,
    );
  disc(1, x, y, z, r * 0.29, 0.148, 9);
  disc(2, x, y, z + 0.07, r * 0.183, 0.063, 9);
}

model('crab_body', 'A lacquered clockwork crab with enamel eye stalks and a red and ivory target', (o) => {
  const { turned, disc, beam, block } = o;
  turned(
    1,
    [0, 0, 0],
    [
      [-0.342, 0.417, 0.343],
      [-0.294, 0.686, 0.489],
      [-0.121, 0.826, 0.559],
      [0.195, 0.774, 0.51],
    ],
    12,
    1.125,
  );
  turned(
    4,
    [0, 0, 0],
    [
      [-0.149, 0.846, 0.586],
      [0.001, 0.923, 0.626],
      [0.256, 0.841, 0.573],
      [0.373, 0.593, 0.404],
      [0.413, 0.314, 0.208],
    ],
    12,
    1.117,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [-0.083, 0.915, 0.64],
      [-0.036, 0.937, 0.64],
    ],
    12,
    1.029,
  );
  for (const s of sides) {
    beam(1, [s * 0.281, 0.266, 0.251], [s * 0.388, 0.508, 0.342], 0.097, 0.113, 7);
    orb(o, 4, [s * 0.392, 0.574, 0.333], [0.223, 0.218, 0.211], 1.071, 10, 7);
    buttonEye(o, s * 0.384, 0.585, 0.453, 0.188);
    disc(3, s * 0.46, 0.16, 0.511, 0.08, 0.032, 7, 1.244);
    for (let j = 0; j < 2; j++)
      disc(6, s * (0.469 + 0.083 * j), 0.046, 0.553 - 0.043 * j, 0.036, 0.035, 6, 1.24);
    beam(2, [s * 0.689, 0.096, 0.239], [s * 0.729, 0.052, 0.777], 0.11, 0.082, 8, 1.093);
    // A brass seam across the carapace, also visible from the back.
    beam(2, [s * 0.126, 0.389, 0.118], [s * 0.632, 0.259, -0.296], 0.049, 0.013, 5);
    disc(5, s * 0.434, 0.055, -0.479, 0.127, 0.058);
    for (const z of [-0.294, 0, 0.294]) block(1, [s * 0.646, -0.201, z], 0.172, 0.154, 0.131);
  }
  key(o, 0, 0.721, -0.264, 0.283);
  dial(o, 0, 0.018, 0.665, 0.336);
});
model('crab_claw', 'Hooked pincer with an open jaw, ivory biting tips and a turquoise pin', (o) => {
  const { beam, disc, cut } = o;
  beam(1, [0, 0, 0], [0.047, 0.362, 0], 0.109, 0.174, 7);
  for (const s of sides) {
    disc(2, 0, 0, s * 0.071, 0.162, 0.144, 10);
    disc(5, 0, 0, s * 0.148, 0.094, 0.055, 8, 1.126);
  }
  orb(o, 4, [0.037, 0.487, 0], [0.337, 0.33, 0.238], 1.124, 12, 7);
  cut(
    4,
    [
      [0.097, 0.57],
      [0.326, 0.414],
      [0.44, 0.731],
      [0.399, 0.937],
      [0.207, 1.061],
      [0.129, 0.905],
    ],
    0,
    0.325,
    1.175,
  );
  cut(
    4,
    [
      [-0.302, 0.507],
      [-0.17, 0.503],
      [-0.06, 0.708],
      [-0.092, 0.923],
      [-0.281, 0.828],
    ],
    0,
    0.284,
    1.085,
  );
  cut(
    3,
    [
      [0.111, 0.85],
      [0.32, 1.014],
      [0.121, 1.11],
      [-0.02, 1.052],
    ],
    0,
    0.278,
    1.194,
  );
  cut(
    3,
    [
      [-0.181, 0.848],
      [-0.086, 0.746],
      [0.003, 0.92],
      [-0.1, 0.955],
    ],
    0,
    0.222,
  );
  for (const s of sides) {
    disc(2, 0.051, 0.472, s * 0.213, 0.128, 0.064, 10);
    disc(4, 0.051, 0.472, s * 0.252, 0.081, 0.037, 8);
    disc(6, 0.221, 0.722, s * 0.164, 0.059, 0.032, 7, 1.205);
  }
});
model('crab_leg', 'A bent tin leg with a small brass shoe', (o) => {
  const { beam, disc } = o;
  beam(1, [0, 0, 0], [0.383, -0.083, 0], 0.097, 0.117);
  beam(4, [0.353, -0.074, 0], [0.587, -0.321, 0], 0.126, 0.081, 7, 1.14);
  beam(1, [0.587, -0.321, 0], [0.647, -0.531, 0], 0.073, 0.062);
  beam(2, [0.647, -0.522, 0], [0.588, -0.597, 0], 0.078, 0.071, 6, 1.178);
  for (const s of sides) {
    disc(2, 0.347, -0.095, 0.099 * s, 0.091, 0.084, 8, 1.143);
    disc(1, 0.347, -0.095, 0.149 * s, 0.055, 0.031, 7);
  }
});

model(
  'puff_body',
  'Wind-up airship with a striped balloon, two cabin windows and a round bow target',
  (o) => {
    const { turned, beam, disc, block, cut } = o;
    const p = [0, 0, 0];
    turned(
      3,
      p,
      [
        [-0.633, 0.277, 0.299],
        [-0.597, 0.449, 0.562],
        [-0.341, 0.677, 0.758],
        [-0.126, 0.759, 0.831],
      ],
      16,
      1.062,
    );
    turned(
      4,
      p,
      [
        [-0.139, 0.762, 0.837],
        [0.137, 0.791, 0.861],
        [0.35, 0.72, 0.736],
        [0.526, 0.538, 0.564],
        [0.668, 0.253, 0.232],
        [0.688, 0.11, 0.105],
      ],
      16,
      1.027,
    );
    turned(
      5,
      p,
      [
        [-0.212, 0.759, 0.838],
        [-0.15, 0.801, 0.866],
        [-0.073, 0.8, 0.869],
      ],
      16,
      0.96,
    );
    turned(
      2,
      p,
      [
        [-0.218, 0.777, 0.844],
        [-0.203, 0.783, 0.851],
      ],
      16,
      1.129,
    );
    for (const s of sides) {
      buttonEye(o, s * 0.456, 0.234, 0.656, 0.173);
      orb(o, 6, [s * 0.571, 0.042, 0.614], [0.099, 0.044, 0.07], 1.082, 10, 4);
      for (let i = 0; i < 3; i++) {
        const a = i * 0.388 + 0.85;
        orb(
          o,
          1,
          [s * 0.752 * sin(a), 0.183 + 0.097 * (i % 2), -0.82 * cos(a)],
          [0.086, 0.075, 0.092],
          0.773,
          8,
          5,
        );
      }
      orb(o, 5, [s * 0.397, 0.417, -0.452], [0.178, 0.091, 0.146], 1.084, 8, 5);
      orb(o, 5, [s * 0.217, 0.445, -0.536], [0.111, 0.083, 0.123], 1.02, 7, 4);
      for (let i = 0; i < 2; i++) {
        const a = [s * (0.549 - i * 0.069), -0.362, -0.441 + 0.811 * i];
        beam(2, a, [a[0] + s * 0.067, -0.461, a[2]], 0.071, 0.042, 7, 1.096);
      }
      // Portholes in the cream underside.
      for (let i = 0; i < 2; i++) {
        const z = -0.313 + 0.572 * i;
        beam(2, [s * 0.456, -0.394, z], [s * 0.647, -0.394, z], 0.109, 0.094, 9, 1.02);
        beam(0, [s * 0.578, -0.394, z], [s * 0.658, -0.394, z], 0.067, 0.061, 8);
      }
    }
    beam(5, [0, 0, -0.596], [0, 0, -1.047], 0.38, 0.123, 9, 1.161);
    disc(2, 0, 0, -0.974, 0.216, 0.106, 11);
    disc(1, 0, 0, -1.081, 0.091, 0.127);
    cut(
      5,
      [
        [-0.131, 0.557],
        [0.136, 0.554],
        [0.103, 0.829],
        [0, 0.938],
        [-0.113, 0.798],
      ],
      -0.373,
      0.184,
    );
    dial(o, 0, -0.007, 0.884, 0.257);
  },
);
model('puff_spike', 'A tipped air valve that swings out as the envelope expands', ({ turned }) => {
  turned(
    1,
    [0, 0, 0],
    [
      [-0.043, 0.109],
      [0.011, 0.141],
      [0.067, 0.134],
    ],
    7,
    1.089,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.028, 0.131],
      [0.063, 0.119],
      [0.104, 0.116],
    ],
    7,
    1.15,
  );
  turned(
    3,
    [0, 0, 0],
    [
      [0.091, 0.114],
      [0.346, 0.055],
      [0.427, 0.01],
    ],
    7,
    1.107,
  );
});
model('puff_fin', 'Scalloped lapis stabilizer with bands of gold', (o) => {
  const { cut, beam, disc } = o;
  cut(
    5,
    [
      [-0.024, -0.054],
      [0.279, -0.218],
      [0.61, -0.168],
      [0.767, 0.135],
      [0.612, 0.362],
      [0.307, 0.23],
      [0.017, 0.091],
    ],
    0,
    0.125,
    1.076,
  );
  for (const s of sides) {
    for (const i of [0, 1, 2])
      beam(2, [0.069, 0.009, s * 0.079], [0.648, -0.087 + 0.181 * i, s * 0.077], 0.032, 0.017, 5, 1.126);
    disc(1, 0, 0, s * 0.078, 0.126, 0.083);
    disc(2, 0, 0, s * 0.137, 0.083, 0.046);
  }
});
model('puff_basket', 'Wicker gondola with its own pivot and a tiny brass rail', (o) => {
  const { beam, block, disc, plank } = o;
  for (const s of sides)
    for (const d of sides) {
      beam(1, [s * 0.338, 0.042, 0.219 * d], [s * 0.275, -0.421, d * 0.214], 0.023, 0.024, 6, 1.134);
      beam(2, [s * 0.338, 0.042, 0.219 * d], [s * 0.331, -0.062, d * 0.217], 0.039, 0.033, 6, 1.101);
    }
  block(1, [0, -0.523, 0], 0.63, 0.289, 0.529, 0.068, 1.028);
  for (const [h, w] of [
    [-0.438, 0.683],
    [-0.573, 0.645],
    [-0.659, 0.568],
  ])
    block(2, [0, h, 0], w, 0.045, w * 0.865, 0.021);
  block(5, [0, -0.497, 0.259], 0.228, 0.219, 0.054, 0.026, 1.106);
  disc(3, 0, -0.493, 0.306, 0.066, 0.032, 8, 1.21);
  for (const s of sides) plank(0, [s * 0.189, -0.501, 0.274], 0.037, 0.211, 0.021, 0.851);
});
model('puff_fan', 'Three painted propeller blades behind the balloon', (o) => {
  const { beam, disc } = o;
  orbit(3, (a) => {
    const tip = (r, z) => [r * sin(a), r * cos(a), z];
    beam(5, tip(0.027, 0), tip(0.403, 0), 0.036, 0.105, 7, 1.127);
    beam(3, tip(0.385, 0), tip(0.467, 0), 0.109, 0.092, 7, 1.171);
  });
  disc(2, 0, 0, 0, 0.132, 0.224, 9);
  disc(6, 0, 0, -0.118, 0.092, 0.102);
});

model(
  'ram_cart',
  'A low wind-up trolley with two axles, racing stripes, a brass winding key and double spring guides',
  (o) => {
    const { beam, block, disc, emblem, plank } = o;
    block(1, [0, 0.103, 0], 1.304, 0.266, 1.653, 0.064);
    block(2, [0, 0.233, 0], 1.345, 0.103, 1.663, 0.038);
    block(4, [0, 0.362, -0.044], 1.243, 0.211, 1.514, 0.03, 1.078);
    block(5, [0, 0.639, -0.491], 1.096, 0.596, 0.554, 0.097, 1.013);
    block(1, [0, 0.912, -0.512], 1.136, 0.152, 0.584, 0.048, 0.923);
    for (const d of sides) beam(0, [-0.779, 0, 0.506 * d], [0.779, 0, 0.506 * d], 0.113, 0.113, 10);
    for (const s of sides) {
      const x = 0.37 * s;
      beam(0, [x, 0.843, -0.547], [x, 0.843, 0.604], 0.104, 0.101, 8);
      disc(2, x, 0.843, -0.126, 0.231, 0.17, 10);
      block(1, [s * 0.467, 0.207, 0.776], 0.187, 0.372, 0.15, 0.039, 0.914);
      disc(2, s * 0.466, 0.211, 0.859, 0.087, 0.079);
      plank(0, [0.337 * s, 0.584, -0.78], 0.186, 0.436, 0.069, 1.076);
      for (let i = 0; i < 4; i++)
        plank(2, [0.337 * s, 0.468 + i * 0.087, -0.831], 0.156, 0.053, 0.053, 1.172);
      block(2, [s * 0.539, 0.657, -0.466], 0.079, 0.483, 0.106, 0.015, 1.027);
    }
    key(o, 0, 1.199, -0.647, 0.336);
    disc(0, 0, 0.641, -0.818, 0.177, 0.069);
    emblem(7, 0, 0.641, -0.862, 0.143, 0.546, 6);
    block(5, [0, 0.199, 0.832], 0.559, 0.24, 0.126, 0.024);
    for (let i = 0; i < 3; i++) plank(2, [-0.157 + 0.157 * i, 0.214, 0.901], 0.074, 0.143, 0.033, 1.18);
  },
);
model('ram_wheel', 'A knobby tire with six spokes. The axle is local Z.', (o) => {
  const { disc, beam } = o;
  disc(0, 0, 0, 0, 0.387, 0.223, 18, 0.8);
  disc(1, 0, 0, 0.114, 0.324, 0.078, 15);
  disc(2, 0, 0, 0.15, 0.284, 0.057, 15, 1.113);
  disc(5, 0, 0, 0.175, 0.229, 0.021, 12);
  orbit(6, (a) => beam(2, [0, 0, 0.182], [0.248 * sin(a), 0.248 * cos(a), 0.182], 0.026, 0.047, 5, 1.165));
  disc(1, 0, 0, 0.207, 0.119, 0.104, 10);
  disc(3, 0, 0, 0.266, 0.061, 0.026, 6, 1.149);
});
model('ram_springs', 'A paired bronze spring turn around the rods below the helmet', ({ disc }) => {
  for (const s of sides) {
    disc(1, 0.37 * s, 0, 0, 0.152, 0.08, 9, 0.911);
    disc(2, 0.37 * s, 0, 0, 0.213, 0.062, 10, 1.171);
  }
});
model('ram_head', 'Purple curls and a white racing stripe on a running ram helmet', (o) => {
  const { beam, tube, block, disc, cut } = o;
  orb(o, 3, [0, 0.015, 0], [0.666, 0.633, 0.503], 1.046, 14, 9);
  for (const s of sides) {
    const horn = all(19, (i) => {
      const u = i / 18,
        r = 0.476 - 0.351 * u,
        a = 2.05 - u * tau * 0.918;
      return [s * (0.766 + r * cos(a)), 0.153 + r * sin(a), 0.019 + 0.306 * u];
    });
    tube(5, horn, (u) => 0.239 - 0.149 * u, 9);
    for (const i of [3, 6, 9, 12, 15]) {
      const r = 0.242 - (0.146 * i) / 18;
      beam(2, horn[i], add(horn[i], mul(add(horn[i + 1], mul(horn[i], -1)), 0.244)), r, r, 9, 1.094);
    }
    buttonEye(o, s * 0.391, 0.039, 0.392, 0.126);
    beam(0, [s * 0.233, 0.14, 0.482], [s * 0.524, 0.269, 0.422], 0.048, 0.064, 5, 0.808);
    orb(o, 1, [s * 0.316, -0.194, 0.224], [0.24, 0.24, 0.258], 1.157, 8, 6);
  }
  // Spherical cap with one white center band.
  const { turned } = o;
  turned(
    4,
    [0, 0, 0],
    [
      [0.213, 0.627, 0.548],
      [0.331, 0.632, 0.552],
      [0.582, 0.485, 0.419],
      [0.712, 0.266, 0.236],
      [0.759, 0.1, 0.096],
    ],
    14,
    1.112,
  );
  turned(
    1,
    [0, 0, 0],
    [
      [0.201, 0.663, 0.572],
      [0.268, 0.677, 0.567],
    ],
    14,
    0.901,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.251, 0.689, 0.574],
      [0.291, 0.68, 0.561],
    ],
    14,
    1.108,
  );
  const cap = [
    [-0.496, 0.312],
    [-0.398, 0.587],
    [-0.222, 0.713],
    [0, 0.77],
    [0.221, 0.711],
    [0.409, 0.582],
    [0.527, 0.318],
  ];
  for (let i = 1; i < cap.length; i++) {
    const [z, y] = cap[i],
      [a, b] = cap[i - 1];
    beam(3, [0, b, a], [0, y, z], 0.092, 0.094, 8, 1.156);
  }
  block(2, [0, 0.342, 0.515], 0.203, 0.117, 0.13, 0.021);
  orb(o, 1, [0, -0.257, 0.467], [0.379, 0.289, 0.287], 1.183, 10, 7);
  dial(o, 0, -0.222, 0.718, 0.29);
});

model('snail_boot', 'Long leaf-shaped foot with a copper rim and two rows of brass studs', (o) => {
  const { turned, disc, beam } = o;
  turned(
    0,
    [0, 0, 0],
    [
      [0.013, 0.461, 1.188],
      [0.046, 0.513, 1.281],
      [0.131, 0.544, 1.31],
      [0.194, 0.518, 1.254],
    ],
    14,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.113, 0.554, 1.317],
      [0.164, 0.556, 1.313],
    ],
    14,
    1.094,
  );
  turned(
    4,
    [0, 0, 0],
    [
      [0.144, 0.535, 1.271],
      [0.288, 0.541, 1.214],
      [0.414, 0.455, 1.04],
      [0.534, 0.313, 0.704],
    ],
    14,
    1.093,
  );
  for (const s of sides)
    for (let i = 0; i < 6; i++) {
      const a = 0.458 + i * 0.453;
      orb(o, 2, [s * 0.514 * sin(a), 0.234, 1.252 * cos(a)], [0.088, 0.062, 0.066], 1.139, 7, 4);
    }
  for (const s of sides) beam(4, [0, 0.23, -0.826], [s * 0.22, 0.547, -1.236], 0.15, 0.049, 7);
});
model('snail_shell', 'Enamel spiral on both sides of a deep violet shell with a brass winding key', (o) => {
  const { beam, disc, tube, block } = o;
  orb(o, 5, [0, 0, 0], [0.636, 0.879, 0.892], 1.046, 16, 12);
  for (const s of sides) {
    const v = (x, y, z) => [x * s, y, z];
    const axle = (k, x, r, d, g) => beam(k, v(x - d / 2, 0, 0), v(x + d / 2, 0, 0), r, r, 17, g);
    axle(0, 0.336, 0.789, 0.289, 0.91);
    axle(2, 0.482, 0.747, 0.098, 1.078);
    axle(1, 0.544, 0.674, 0.099, 1.186);
    const spiral = all(33, (i) => {
      const a = 1.126 + i * 0.279,
        r = 0.083 + 0.017 * i;
      return v(0.608, 0.021 + r * cos(a), -0.051 + r * sin(a));
    });
    tube(2, spiral, (u) => 0.049 + 0.029 * u, 6, [1, 0, 0]);
    for (let i = 0; i < 11; i++) {
      const a = (i * tau) / 11;
      beam(
        3,
        v(0.496, 0.697 * cos(a), 0.697 * sin(a)),
        v(0.55, 0.697 * cos(a), 0.697 * sin(a)),
        0.023,
        0.02,
        6,
        1.16,
      );
    }
    axle(4, 0.621, 0.125, 0.112, 1.231);
  }
  key(o, 0, 1.013, -0.142, 0.326);
  // The reinforced opening accepts the head as it retracts.
  disc(1, 0, -0.266, 0.672, 0.542, 0.329, 13, 1.119);
  disc(2, 0, -0.266, 0.833, 0.556, 0.119, 13, 1.132);
  disc(0, 0, -0.266, 0.899, 0.457, 0.065, 13, 0.852);
  block(6, [0, 0.019, -0.883], 0.482, 0.194, 0.114, 0.047);
});
model('snail_face', 'A green round head under a curled copper visor', (o) => {
  const { turned, disc, beam } = o;
  orb(o, 4, [0, 0, 0], [0.481, 0.432, 0.427], 1.082, 13, 9);
  turned(
    2,
    [0, 0, 0],
    [
      [0.153, 0.414, 0.415],
      [0.204, 0.428, 0.426],
      [0.254, 0.39, 0.391],
    ],
    12,
    1.006,
  );
  for (const s of sides) {
    orb(o, 6, [0.306 * s, 0.056, 0.326], [0.097, 0.049, 0.042], 1.127, 7, 5);
    beam(4, [s * 0.181, 0.156, -0.053], [s * 0.226, 0.384, -0.008], 0.116, 0.099, 7);
    disc(2, 0.298 * s, -0.132, 0.33, 0.052, 0.042);
  }
  dial(o, 0, -0.079, 0.411, 0.269);
});
model('snail_eye', 'Single sprung eyestalk with a glossy catch light', (o) => {
  const { beam, disc } = o;
  beam(1, [0, 0, 0], [0, 0.531, 0], 0.061, 0.043, 7);
  beam(2, [0, 0.089, 0], [0, 0.149, 0], 0.079, 0.074, 7);
  orb(o, 4, [0, 0.532, 0], [0.201, 0.203, 0.192], 1.12, 10, 7);
  buttonEye(o, 0, 0.543, 0.103, 0.154);
});
