// Original stylized props. Local +Z is the front and +Y is up. Each
// moving part has its origin at a hinge, bearing or center of rotation.
// node tools/meshes/reveals.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise, sdBox } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29');
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];
const palettes = {
  coffer: [
    '201326 381d31 512238 7f3742',
    '592338 9d3b27 d96c27 fbaa49',
    '824023 d78025 fbbd39 fff8ad',
    '062944 006073 0dc6b5 8affdd',
  ],
  mimic: [
    '100d27 26113c 461342 720f49',
    '27154b 543480 8051af b688f9',
    '75474e d8ae87 ffe6a6 fffcec',
    'a22247 ff4c1e ffa11c ffff72',
  ],
  lotus: [
    '0e2339 153a59 236682 6ed6bc',
    '063838 007968 2ed391 aaffb7',
    '90582a cc8d3a f9d365 fffdb0',
    '691254 c42172 f151a5 ffd6f2',
  ],
  shrine: [
    '13172a 232644 37445e 596d82',
    '632429 a3351f d95620 f89642',
    '844025 dc8627 ffd45e fff7aa',
    '093e47 126369 1dbba7 b4ffef',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'reveal_' + name,
    'Four painted ramps for the ' + name + ' reveal. The face normal selects the light level.',
    () => 1,
    {
      side: 128,
      samples: 1,
      palette: (_l, u, v) => {
        const k = Math.min(3, Math.floor(v * 4)),
          row = bands[k];
        const wood = name === 'coffer' && k === 1;
        const grit = (noise(u * (wood ? 9 : 25), v * (wood ? 198 : 50), 39) - 0.5) * (wood ? 0.146 : 0.043);
        const m = 2.998 * clamp((u - 0.098) * 1.16 + grit),
          i = Math.floor(m);
        return row[i].map((x, j) => x + (row[i + 1][j] - x) * (m - i));
      },
    },
  );
}
paint(
  'reveal_haze',
  'Feathered ground contact and additive light pool',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);
paint(
  'reveal_glint',
  'Four long points with a small diamond at the center',
  (x, y) => {
    const r = hypot(x, y),
      main = Math.sqrt(abs(x)) + Math.sqrt(abs(y) * 0.82);
    return clamp((1 - main) * 18) * clamp(1 - r ** 3);
  },
  { side: 64 },
);
paint(
  'reveal_spark',
  'A chip of radiant dust with one chamfered tip',
  (x, y) => clamp(0.5 - 48 * sdBox(x * 0.94 + y * 0.13, y, 0.31, 0.84, 0.225)),
  { side: 48 },
);
paint(
  'reveal_ripple',
  'Faint inner rim and a narrow outer band',
  (x, y) => {
    const r = hypot(x, y);
    return clamp((0.045 - abs(r - 0.89)) * 38) + 0.32 * clamp((0.018 - abs(r - 0.807)) * 104);
  },
  { side: 128 },
);

function model(name, description, build) {
  shape('reveal_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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
    // A convex profile in the Z,Y plane extruded along X.
    function arch(k, x, w, center, r, h, y, gain = 1, n = 9) {
      material(k);
      stack(
        [x - w / 2, x + w / 2].map((u) => [
          [u, y, center - r],
          [u, y, center + r],
          ...all(n + 1, (i) => [u, y + 0.086 + h * sin((PI * i) / n), center + r * cos((PI * i) / n)]),
        ]),
        gain,
      );
    }
    // A tapered prism with its front face in XY. Vertices are CCW there.
    function plate(k, xy, z, depth, gain = 1) {
      material(k);
      stack(
        [z - depth * 0.5, z + depth * 0.5].map((p) => xy.map(([x, y]) => [x, y, p]).reverse()),
        gain,
      );
    }
    build({ material, bevel, triangle, stack, block, beam, disc, turned, arch, plate });
  });
}

model(
  'coffer_base',
  'Ironwood boards, brass feet, a keyhole and a shallow bed of coins',
  ({ block, beam, disc, turned }) => {
    block(0, [0, 0.38, 0], 1.89, 0.63, 1.17, 0.058, 0.78);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const y = 0.208 + 0.176 * j;
        block(1, [0, y, side * 0.587], 1.88, 0.164, 0.052, 0.012, 0.91 + j * 0.036);
        block(1, [side * 0.942, y, 0], 0.048, 0.164, 1.17, 0.012, 0.98);
      }
      for (const x of [-0.66, 0.66]) {
        block(2, [x, 0.382, side * 0.622], 0.154, 0.571, 0.06, 0.016, 1.07);
        for (const y of [0.252, 0.54]) disc(0, x, y, side * 0.657, 0.041, 0.024, 7, 0.92);
        block(2, [x, 0.081, side * 0.458], 0.34, 0.16, 0.29, 0.048);
      }
      // Side carry handles are independent closed octagons.
      for (const z of [-0.19, 0.19])
        beam(2, [side * 0.963, 0.47, z], [side * 1.039, 0.47, z], 0.084, 0.064, 8, 1.12);
      for (let i = 0; i < 5; i++) {
        const p = (a) => [side * 1.04, 0.47 - 0.165 * sin(a), 0.181 * cos(a)];
        beam(2, p((i * PI) / 5), p(((i + 1) * PI) / 5), 0.035, 0.035, 6, 1.1);
      }
    }
    for (const y of [0.137, 0.653]) block(2, [0, y, 0], 1.998, 0.094, 1.303, 0.036);
    block(0, [0, 0.703, 0], 1.745, 0.017, 1.014, 0.003, 0.71);
    block(0, [0, 0.543, 0.664], 0.404, 0.368, 0.072, 0.064, 0.8);
    disc(2, 0, 0.543, 0.716, 0.188, 0.049, 8, 1.098, PI / 8);
    disc(0, 0, 0.581, 0.753, 0.056, 0.032, 8);
    block(0, [0, 0.505, 0.755], 0.063, 0.094, 0.028, 0.008);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8; i++) {
        const x = -0.731 + i * 0.206 + 0.035 * sin(i * 4 + j),
          z = -0.351 + 0.236 * j + 0.025 * sin(j + 3 * i);
        turned(
          2,
          [x, 0.716, z],
          [
            [0, 0.114],
            [0.022 + 0.009 * sin(i + j * 2), 0.114],
          ],
          8,
          0.85 + 0.12 * cos(3 * i + j),
          i + j,
        );
      }
  },
);
model(
  'coffer_lid',
  'Arched plank lid with raised gold ribs and a turquoise lock plate',
  ({ block, arch, disc, beam }) => {
    arch(0, 0, 1.892, 0.638, 0.609, 0.407, 0.019);
    for (let i = 0; i < 7; i++)
      arch(1, -0.786 + i * 0.262, 0.247, 0.638, 0.62, 0.415, 0.025, 1 - 0.054 * (i % 3));
    for (const x of [-0.887, -0.646, 0.646, 0.887]) {
      arch(2, x, abs(x) > 0.8 ? 0.103 : 0.137, 0.638, 0.646, 0.449, 0.005, 1.12);
      // The curve of the band continues onto the front.
      for (const a of [0.16, 0.94, 1.74, 2.53]) {
        const p = (r) => [x, 0.104 + (0.448 + r) * sin(a), 0.638 + (0.647 + r) * cos(a)];
        beam(0, p(-0.011), p(0.014), 0.035, 0.026, 6, 0.8);
      }
    }
    block(2, [0, 0.052, 0.632], 1.978, 0.102, 1.333, 0.035, 1.02);
    for (const side of [-1, 1]) beam(2, [side * 0.51, 0, 0], [side * 0.8, 0, 0], 0.064, 0.064, 9);
    disc(0, 0, 0.185, 1.247, 0.25, 0.078, 4, 1.03);
    disc(2, 0, 0.185, 1.305, 0.205, 0.052, 4, 1.11);
    disc(3, 0, 0.185, 1.342, 0.134, 0.052, 4, 1.24);
    // The dark underside leaves a contrasting border around the lining.
    block(0, [0, -0.004, 0.636], 1.76, 0.03, 1.028, 0.01);
    block(1, [0, -0.026, 0.636], 1.622, 0.024, 0.91, 0.008, 0.72);
    // Inlay is just proud of the inner panel. Keep the frame and the
    // underside on different planes, even when seen almost edge-on.
    for (const side of [-1, 1]) {
      for (const z of [0.233, 1.039]) {
        const end = z < 0.5 ? 0.438 : 0.834;
        beam(2, [side * 0.496, -0.049, z], [side * 0.771, -0.049, end], 0.018, 0.018, 6, 1.04);
        beam(2, [side * 0.706, -0.052, z], [side * 0.706, -0.081, z], 0.045, 0.038, 7, 1.31);
      }
      beam(2, [side * 0.136, -0.041, 0.636], [side * 0.617, -0.041, 0.636], 0.047, 0.008, 5, 1.51);
    }
    beam(2, [0, -0.038, 0.636], [0, -0.063, 0.636], 0.243, 0.201, 4, 1.22);
    beam(3, [0, -0.064, 0.636], [0, -0.105, 0.636], 0.166, 0.097, 4, 1.38);
  },
);
model('coffer_coin', 'Gold piece with a raised center and an inset diamond stamp', ({ disc }) => {
  disc(2, 0, 0, 0, 0.115, 0.038, 12, 1.06);
  for (const side of [-1, 1]) {
    disc(1, 0, 0, 0.022 * side, 0.087, 0.009, 12, 1.24);
    disc(2, 0, 0, 0.029 * side, 0.065, 0.01, 4, 1.29);
  }
});

// The eye lives on the stationary lower half, behind a sliding brow.
// The opposing teeth are staggered so the tips pass in the closed pose.
model(
  'mimic_base',
  'A violet travelling trunk with talons, fangs and a single amber eye',
  ({ block, beam, disc, turned }) => {
    // The rear of the mouth rises all the way to the jaw axle.
    block(0, [0, 0.719, -0.505], 1.738, 0.307, 0.136, 0.022, 0.65);
    beam(1, [-0.829, 0.824, -0.552], [0.829, 0.824, -0.552], 0.094, 0.094, 9, 0.83);
    for (const side of [-1, 1]) {
      beam(1, [side * 0.814, 0.562, -0.375], [side * 0.825, 0.839, -0.512], 0.105, 0.088, 7, 0.92);
      beam(3, [side * 0.581, 0.597, -0.137], [side * 0.596, 0.661, -0.303], 0.149, 0.095, 7, 0.41);
    }
    block(0, [0, 0.344, 0], 1.748, 0.546, 1.12, 0.081, 0.61);
    block(1, [0, 0.298, 0], 1.816, 0.364, 1.155, 0.078, 1.12);
    block(0, [0, 0.472, 0], 1.91, 0.108, 1.218, 0.034);
    block(1, [0, 0.532, 0], 1.85, 0.072, 1.18, 0.029);
    block(0, [0, 0.573, 0], 1.674, 0.094, 1.036, 0.034, 0.35);
    for (const x of [-0.7, 0.7])
      for (const z of [-0.416, 0.416]) {
        turned(
          1,
          [x, 0, z],
          [
            [0.001, 0.149],
            [0.08, 0.18],
            [0.2, 0.124],
          ],
          7,
        );
        for (const i of [-1, 0, 1])
          beam(2, [x + i * 0.074, 0.076, z + 0.063], [x + i * 0.098, 0.022, z + 0.226], 0.066, 0.009, 5);
      }
    for (const s of [-1, 1]) {
      for (const z of [-0.34, 0, 0.34])
        beam(2, [s * 0.846, 0.566, z], [s * 0.85, 0.764, z - 0.051], 0.064, 0.005, 6, 1.13);
      for (let j = 0; j < 3; j++) {
        const x = s * (0.126 + j * 0.263);
        beam(2, [x, 0.543, 0.529], [x - 0.017 * s, 0.75 + 0.059 * (j % 2), 0.552], 0.086, 0.008, 7, 1.17);
      }
      for (let i = 0; i < 2; i++)
        beam(
          1,
          [s * (0.47 + i * 0.222), 0.234, 0.576],
          [s * (0.6 + i * 0.222), 0.411, 0.624],
          0.054,
          0.04,
          5,
          1.44,
        );
    }
    disc(0, 0, 0.311, 0.61, 0.268, 0.132, 12, 0.81);
    disc(1, 0, 0.311, 0.689, 0.23, 0.049, 12);
    disc(3, 0, 0.311, 0.724, 0.191, 0.065, 12, 1.39);
    // Cat-like pupil with a sharp reflection.
    for (const s of [-1, 1]) beam(0, [0, 0.311, 0.748], [0, 0.311 + s * 0.162, 0.771], 0.073, 0.004, 8, 0.36);
    disc(2, -0.065, 0.393, 0.804, 0.045, 0.021, 8, 1.3);
  },
);
model('mimic_brow', 'Violet eyelid sliding up into the forehead', ({ block, disc }) => {
  disc(0, 0, 0, 0, 0.228, 0.078, 12, 0.71);
  block(1, [0, -0.004, 0.045], 0.35, 0.052, 0.054, 0.017, 1.3);
});
model('mimic_jaw', 'Striped upper jaw with swept ears and uneven fangs', ({ arch, beam, block, disc }) => {
  arch(0, 0, 1.835, 0.562, 0.585, 0.476, 0.005, 0.52);
  arch(1, 0, 1.74, 0.562, 0.592, 0.495, 0.049, 0.94);
  for (const x of [-0.735, 0.735]) {
    arch(0, x, 0.156, 0.562, 0.62, 0.562, 0.027, 0.91);
    for (const a of [0.26, 0.83, 1.4, 2.07, 2.71]) {
      const p = (d) => [x, 0.101 + sin(a) * (0.56 + d), 0.562 + cos(a) * (0.621 + d)];
      beam(2, p(-0.018), p(0.041), 0.049, 0.036, 7, 1.14);
    }
    const s = Math.sign(x);
    beam(1, [x, 0.422, 0.602], [s * 1.064, 0.731, 0.401], 0.205, 0.081, 7, 1.17);
    beam(2, [s * 1.038, 0.705, 0.419], [s * 1.073, 0.904, 0.19], 0.096, 0.007, 7);
    for (const z of [0.037, 0.392, 0.733, 1.065])
      beam(2, [s * 0.872, 0.018, z], [s * 0.865, -0.17, z - 0.018], 0.077, 0.008, 7, 1.11);
    disc(1, x, 0.012, 0.003, 0.129, 0.181, 10);
  }
  block(0, [0, 0.047, 0.574], 1.926, 0.126, 1.261, 0.045, 0.73);
  block(1, [0, 0.093, 0.569], 1.954, 0.081, 1.274, 0.026, 1.08);
  const tooth = (i) => (i === 0 ? 0.224 : abs(i) === 2 ? 0.261 : 0.167);
  for (let i = -3; i <= 3; i++)
    beam(2, [i * 0.257, -0.012, 1.136], [i * 0.256, -tooth(i), 1.114], 0.085, 0.009, 7, 1.25);
  for (const s of [-1, 1]) beam(3, [s * 0.066, 0.205, 1.162], [s * 0.468, 0.344, 1.083], 0.048, 0.01, 6, 1.1);
});
model('mimic_tongue', 'A forked coral tongue with a ridge along its center', ({ beam, block }) => {
  block(3, [0, 0, 0.224], 0.294, 0.084, 0.445, 0.036, 0.467);
  for (const s of [-1, 1]) beam(3, [s * 0.069, 0, 0.377], [s * 0.194, -0.103, 0.681], 0.089, 0.011, 6, 0.508);
  beam(3, [0, 0.043, 0.067], [0, 0.042, 0.401], 0.019, 0.011, 5, 0.814);
});

// Hinges are spaced at 60 degrees. Each blade is modeled along +Y.
// Local +X is the outward radial direction.
model('lotus_base', 'A lacquered carved stand, golden hinge pins and a jade seed cup', ({ turned, beam }) => {
  turned(
    0,
    [0, 0, 0],
    [
      [0, 0.667],
      [0.082, 0.743],
      [0.18, 0.667],
      [0.27, 0.488],
      [0.312, 0.503],
    ],
    12,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.074, 0.746],
      [0.118, 0.747],
      [0.139, 0.72],
    ],
    12,
    1.04,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.275, 0.53],
      [0.311, 0.585],
      [0.362, 0.588],
      [0.403, 0.494],
    ],
    12,
  );
  turned(
    1,
    [0, 0, 0],
    [
      [0.344, 0.369],
      [0.448, 0.413],
      [0.488, 0.28],
    ],
    12,
    1.2,
  );
  turned(
    2,
    [0, 0.482, 0],
    [
      [0, 0.262],
      [0.041, 0.225],
      [0.054, 0.17],
    ],
    12,
    0.966,
  );
  turned(
    0,
    [0, 0.532, 0],
    [
      [0, 0.151],
      [0.013, 0.151],
    ],
    8,
  );
  turned(
    3,
    [0, 0.545, 0],
    [
      [0, 0.086],
      [0.053, 0.012],
    ],
    6,
    1.36,
  );
  orbit(12, (a, i) => {
    const p = (v) => yRotate(a, v);
    beam(1, p([0.21, 0.47, 0]), p([0.293, 0.576, 0]), 0.029, 0.018, 5, 0.88);
    beam(2, p([0.293, 0.554, 0]), p([0.317, 0.614 + 0.018 * (i % 2), 0]), 0.048, 0.036, 6, 1.23);
  });
  orbit(6, (a) => {
    const p = (v) => yRotate(a, v);
    beam(0, p([0.442, 0.408, -0.102]), p([0.442, 0.408, 0.102]), 0.068, 0.068, 8, 0.82);
    beam(2, p([0.442, 0.408, -0.12]), p([0.442, 0.408, 0.12]), 0.05, 0.05, 7, 1.12);
    beam(1, p([0.48, 0.172, 0.268]), p([0.85, 0.248, 0.491]), 0.181, 0.018, 6, 0.82);
  });
});
model(
  'lotus_petal',
  'Curved jade blade with a central ridge, fine gold piping and a seed of rose quartz',
  ({ stack, material, beam }) => {
    // Each loop is convex. A narrow amber spine remains bright as the blade
    // rotates back and exposes its paler inner face to the camera.
    const sections = [
      [0, 0.0, 0.091, 0.04],
      [0.287, 0.052, 0.226, 0.078],
      [0.587, 0.044, 0.25, 0.093],
      [0.835, -0.018, 0.203, 0.083],
      [1.066, -0.148, 0.119, 0.052],
      [1.234, -0.34, 0.021, 0.018],
    ];
    material(1);
    stack(
      sections.map(([y, x, w, r]) => [
        [x + r, y, 0],
        [x, y, w],
        [x - r, y, 0],
        [x, y, -w],
      ]),
      1.114,
    );
    for (const s of [-1, 1])
      for (let j = 1; j < sections.length; j++) {
        const edge = ([y, x, w]) => [x, y, s * w];
        beam(2, edge(sections[j - 1]), edge(sections[j]), 0.014, 0.014, 5, 1.16);
      }
    const vein = ([y, x, , r]) => [x + r, y, 0];
    for (let j = 1; j < sections.length; j++)
      beam(2, vein(sections[j - 1]), vein(sections[j]), 0.023, 0.012, 5, 1.22);
    beam(3, [0.132, 0.464, 0], [0.182, 0.554, 0], 0.069, 0.099, 6, 1.1);
    beam(3, [0.182, 0.554, 0], [0.148, 0.741, 0], 0.099, 0.005, 6, 1.25);
  },
);
model('lotus_heart', 'Double-cut ruby suspended between two gold caps', ({ turned, beam }) => {
  turned(
    3,
    [0, 0, 0],
    [
      [-0.432, 0.042],
      [-0.095, 0.284],
      [0.021, 0.308],
      [0.319, 0.132],
      [0.392, 0.013],
    ],
    7,
    1.22,
    0.52,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [-0.061, 0.302],
      [-0.022, 0.323],
      [0.015, 0.316],
    ],
    7,
    1.16,
    0.52,
  );
  for (const s of [-1, 1]) beam(2, [0, s * 0.307, 0], [0, s * 0.459, 0], 0.129, 0.006, 7, 1.21);
});

// The doors close over a second mechanism. The sun clears the side
// pylons before the two fans of feathers spread.
model(
  'shrine_base',
  'Stepped stone shrine with a deep recess and gold-capped pylons',
  ({ block, turned, disc, beam }) => {
    for (const [y, w, d, h, k] of [
      [0.061, 1.994, 1.24, 0.122, 0],
      [0.15, 1.89, 1.146, 0.064, 2],
      [0.222, 1.827, 1.083, 0.093, 0],
    ])
      block(k, [0, y, 0], w, h, d, 0.025);
    block(0, [0, 0.917, -0.367], 1.426, 1.328, 0.258, 0.043, 0.715);
    block(2, [0, 1.549, -0.372], 1.472, 0.083, 0.297, 0.021);
    // The seal remaining in the niche is hidden by the rising sun.
    for (const s of [-1, 1]) {
      block(3, [s * 0.394, 0.887, -0.217], 0.031, 0.918, 0.047, 0.006, 0.76);
      for (const y of [0.513, 1.266]) disc(2, s * 0.392, y, -0.182, 0.065, 0.036, 4, 1.061);
    }
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      const at = (r) => [r * cos(a), 0.938 + r * sin(a), -0.173];
      beam(2, at(0.181), at(0.315), 0.037, 0.009, 6, 1.13);
    }
    disc(2, 0, 0.938, -0.206, 0.166, 0.11, 10, 1.13);
    disc(3, 0, 0.938, -0.141, 0.122, 0.04, 10, 1.14);
    for (const s of [-1, 1]) block(2, [s * 0.278, 0.27, 0.127], 0.036, 0.017, 0.653, 0.004, 0.98);
    for (const s of [-1, 1]) {
      const x = s * 0.731;
      turned(
        0,
        [x, 0, 0],
        [
          [0.231, 0.274, 0.471],
          [0.4, 0.259, 0.46],
          [1.311, 0.166, 0.403],
          [1.578, 0.239, 0.435],
        ],
        4,
        0.961,
        PI / 4,
      );
      for (const y of [0.43, 1.309, 1.504]) block(2, [x, y, 0], 0.41, 0.069, 0.796, 0.022, 1.099);
      block(0, [x, 1.408, 0], 0.464, 0.121, 0.84, 0.031);
      block(3, [x, 0.869, 0.325], 0.118, 0.682, 0.064, 0.023, 1.022);
      for (const y of [0.629, 0.864, 1.099]) disc(2, x, y, 0.385, 0.078, 0.052, 4, 1.24);
      block(2, [x, 1.56, 0], 0.385, 0.083, 0.668, 0.032);
      turned(
        3,
        [x, 1.601, 0],
        [
          [0, 0.187],
          [0.187, 0.042],
          [0.2, 0.016],
        ],
        4,
        1.22,
        PI / 4,
      );
      beam(2, [s * 0.555, 0.264, 0.425], [s * 0.555, 1.479, 0.425], 0.053, 0.053, 8);
    }
  },
);
for (const s of [-1, 1]) {
  const side = s < 0 ? 'left' : 'right';
  model(
    'shrine_' + side,
    'Half of a carved bronze door and the split solar glyph',
    ({ block, disc, beam }) => {
      const x = -s * 0.277;
      block(1, [x, 0.614, 0], 0.544, 1.227, 0.096, 0.036, 0.93);
      for (const i of [-1, 1]) {
        block(2, [x + i * 0.223, 0.614, 0.061], 0.051, 1.209, 0.052, 0.014, 1.061);
        for (const y of [0.109, 1.119]) disc(3, x + i * 0.223, y, 0.101, 0.039, 0.034, 4, 1.44);
      }
      block(0, [x, 0.614, 0.063], 0.344, 0.913, 0.044, 0.012, 0.921);
      for (const y of [0.16, 1.064]) block(2, [x, y, 0.092], 0.407, 0.052, 0.031, 0.009, 1.193);
      for (const y of [0.185, 0.986]) disc(2, 0, y, 0.06, 0.084, 0.11, 8, 1.022);
      const p = (a) => [-s * 0.538 + s * 0.326 * cos(a), 0.612 + 0.326 * sin(a), 0.102];
      for (let i = -4; i < 4; i++) beam(2, p((PI * i) / 8), p((PI * (i + 1)) / 8), 0.037, 0.037, 6, 1.198);
      disc(3, x, 0.615, 0.133, 0.113, 0.048, 4, 1.329);
    },
  );
  model('shrine_fan_' + side, 'Five overlapping copper flight feathers with gold tips', ({ plate, disc }) => {
    for (let i = 0; i < 5; i++) {
      const a = -0.438 + 0.218 * i,
        w = 0.648 + 0.057 * i,
        h = 0.105,
        center = 0.12;
      const row = [
        [0, -0.038],
        [w * 0.68, -h],
        [w * 0.891, -h * 0.555],
        [w, 0.054],
        [w * 0.721, h],
        [0, 0.059],
      ];
      const rotate = ([u, v]) => [s * (u * cos(a) - v * sin(a)), u * sin(a) + v * cos(a) + center * u];
      const face = (k, poly, z, gain) => {
        const area = poly.reduce((sum, p, i) => {
          const q = poly[(i + 1) % poly.length];
          return sum + p[0] * q[1] - p[1] * q[0];
        }, 0);
        plate(k, area * s > 0 ? poly.map(rotate) : poly.map(rotate).reverse(), z, 0.038, gain);
      };
      face(i % 2 ? 1 : 2, row, 0.042 * i, 1.064);
      face(
        i % 2 ? 2 : 3,
        [
          [w * 0.568, 0],
          [w * 0.695, -0.045],
          [w * 0.875, 0.02],
          [w * 0.681, 0.048],
        ],
        0.042 * i + 0.023,
        1.273,
      );
    }
    disc(2, 0, 0, 0.12, 0.142, 0.196, 10, 1.12);
    disc(3, 0, 0, 0.222, 0.101, 0.037, 8, 1.331);
  });
}
model('shrine_sun', 'Gilded sun disc with fluted points and an amber center', ({ disc, beam }) => {
  disc(1, 0, 0, 0.092, 0.326, 0.131, 14, 1.096);
  disc(2, 0, 0, 0.196, 0.289, 0.096, 14, 1.16);
  disc(1, 0, 0, 0.264, 0.212, 0.054, 12, 1.414);
  disc(2, 0, 0, 0.302, 0.156, 0.055, 8, 1.294);
  disc(1, 0, 0, 0.334, 0.116, 0.02, 4, 1.15);
  disc(3, 0, 0, 0.351, 0.071, 0.026, 4, 1.43);
  orbit(14, (a) =>
    beam(
      2,
      [0.306 * cos(a), 0.306 * sin(a), 0.102],
      [0.424 * cos(a), 0.424 * sin(a), 0.097],
      0.049,
      0.005,
      5,
      1.224,
    ),
  );
});
