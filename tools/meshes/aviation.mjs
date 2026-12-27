// Lightweight equipment for movement effects. Front of the harness faces +Z.
// node tools/meshes/aviation.mjs [--check]
import { modelWriter, add, tau } from './solids.mjs';
const model = modelWriter(import.meta.url);
const move = (dx, dy, dz) => (p) => add(p, [dx, dy, dz]);
const alongX = ([x, y, z]) => [y, -x, z];
const front = ([x, y, z]) => [x, -z, y];
const { sin, cos } = Math;
model('backpack', 'Strapped propellant tank and twin flared exhaust bells', ({ material, lathe, bevel }) => {
  material(0);
  bevel(
    [
      [-0.164, 0.33, 0.17, 0.041],
      [0.282, 0.309, 0.17, 0.026],
      [0.409, 0.221, 0.138, 0.051],
    ],
    0.59,
  );
  material(2);
  for (const s of [-1, 1])
    bevel(
      [
        [-0.322, 0.047, 0.15, 0.018, s * 0.143],
        [0.288, 0.053, 0.186, 0.008, s * 0.124],
        [0.427, 0.051, 0.165, 0.027, s * 0.152],
      ],
      0.71,
    );
  for (const s of [-1, 1]) {
    const t = move(s * 0.341, 0, 0);
    material(3);
    lathe(
      [
        [-0.259, 0.121],
        [-0.182, 0.16],
        [0.313, 0.159],
        [0.414, 0.113],
        [0.451, 0.056],
      ],
      12,
      1.34,
      t,
    );
    material(0);
    for (const y of [-0.173, 0.228])
      lathe(
        [
          [y, 0.166],
          [y + 0.041, 0.179],
          [y + 0.077, 0.163],
        ],
        12,
        1.11,
        t,
      );
    lathe(
      [
        [-0.538, 0.198],
        [-0.5, 0.196],
        [-0.307, 0.107],
        [-0.255, 0.116],
      ],
      12,
      0.81,
      t,
    );
    material(1);
    lathe(
      [
        [-0.55, 0.199],
        [-0.518, 0.205],
      ],
      12,
      1.38,
      t,
    );
    lathe(
      [
        [-0.308, 0.096],
        [-0.266, 0.157],
        [-0.208, 0.147],
      ],
      12,
      1.037,
      t,
    );
  }
  material(1);
  for (let k = 0; k < 3; k++)
    bevel(
      [
        [0, 0.076, 0.009, 0.005],
        [0.026, 0.076, 0.021, 0.005],
      ],
      1.228,
      move(0, k * 0.102 - 0.06, 0.192),
    );
});
model(
  'grapnel',
  'Barbed steel hook with a wrapped shank, flukes and a faceted point',
  ({ material, lathe, bevel }) => {
    material(2);
    lathe(
      [
        [-0.544, 0.074],
        [-0.482, 0.117],
        [-0.153, 0.117],
      ],
      10,
      0.91,
      alongX,
    );
    material(1);
    for (let j = 0; j < 4; j++)
      lathe(
        [
          [-0.471 + j * 0.086, 0.118],
          [-0.429 + j * 0.086, 0.118],
        ],
        10,
        1.041,
        alongX,
      );
    material(0);
    lathe(
      [
        [-0.175, 0.086],
        [0.187, 0.098],
        [0.222, 0.173],
        [0.517, 0.007],
      ],
      8,
      1.317,
      alongX,
    );
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3;
      bevel(
        [
          [-0.282, 0.009, 0.009, 0.003, 0.329],
          [-0.139, 0.069, 0.058, 0.024, 0.315],
          [0.068, 0.082, 0.069, 0.028, 0.246],
          [0.168, 0.041, 0.071, 0.016, 0.108],
        ],
        1.318,
        ([x, y, z]) => alongX([x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)]),
      );
    }
  },
);
model(
  'canopy',
  'Folded delta wing with tapered battens and a suspended keel',
  ({ material, bevel, triangle, lathe }) => {
    material(1);
    lathe(
      [
        [-0.746, 0.021],
        [-0.309, 0.053],
        [0.452, 0.044],
        [0.742, 0.011],
      ],
      8,
      1.162,
      front,
    );
    for (const s of [-1, 1]) {
      const points = [
        [0, 0.087, 0.698],
        [0.415, 0.144, 0.372],
        [0.904, 0.125, -0.008],
        [1.461, -0.034, -0.519],
        [1.291, 0.021, -0.392],
        [0.763, -0.051, -0.433],
        [0.301, 0.014, -0.441],
        [0, -0.089, -0.691],
      ].map(([x, y, z]) => [s * x, y, z]);
      const panel = (a, b, c, k) => {
        const x = points[a],
          y = points[b],
          z = points[c];
        material(k);
        triangle(x, y, z, s === 1 ? 1.32 : 0.97);
        triangle(x, z, y, s === 1 ? 0.97 : 1.32);
      };
      panel(0, 1, 7, 3);
      panel(1, 6, 7, 1);
      panel(1, 2, 6, 3);
      panel(2, 5, 6, 0);
      panel(2, 4, 5, 3);
      panel(2, 3, 4, 1);
      material(0);
      bevel(
        [
          [-0.36, 0.009, 0.015, 0.004, s * 0.061],
          [0.031, 0.009, 0.013, 0.003, s * 0.629],
        ],
        1.24,
      );
      material(2);
      bevel(
        [
          [-0.413, 0.031, 0.176, 0.011, s * 0.04],
          [-0.338, 0.033, 0.214, 0.018, s * 0.047],
        ],
        0.953,
      );
    }
  },
);
model(
  'skimmer',
  'Hover platform with sloping nose, inlaid foot pads and ventral shrouds',
  ({ material, bevel, lathe }) => {
    material(0);
    bevel(
      [
        [-0.154, 0.699, 0.172, 0.044],
        [-0.091, 0.889, 0.201, 0.081],
        [0.059, 1.044, 0.24, 0.074],
        [0.122, 0.91, 0.194, 0.091],
      ],
      1.223,
    );
    material(3);
    bevel(
      [
        [0.019, 1.031, 0.239, 0.078],
        [0.059, 1.059, 0.249, 0.088],
      ],
      1.313,
    );
    for (const s of [-1, 1]) {
      material(2);
      bevel(
        [
          [0.119, 0.254, 0.179, 0.041, s * 0.373],
          [0.151, 0.231, 0.167, 0.028, s * 0.373],
        ],
        0.69,
      );
      material(1);
      lathe(
        [
          [-0.222, 0.181],
          [-0.183, 0.212],
          [-0.127, 0.143],
        ],
        12,
        1.16,
        move(s * 0.503, 0, 0),
      );
      for (let k = 0; k < 3; k++)
        bevel(
          [
            [0.139, 0.019, 0.155, 0.006, s * (0.45 - k * 0.081)],
            [0.167, 0.019, 0.148, 0.004, s * (0.45 - k * 0.081)],
          ],
          1.207,
        );
    }
  },
);
model('hub', 'Rolling wheel with a brass hub, dark tyre and chamfered spokes', ({ material, lathe, bevel }) => {
  material(2);
  lathe(
    [
      [-0.11, 0.391],
      [-0.084, 0.487],
      [0.091, 0.487],
      [0.128, 0.393],
    ],
    18,
    0.517,
    front,
  );
  material(0);
  lathe(
    [
      [0.124, 0.424],
      [0.156, 0.404],
      [0.16, 0.327],
    ],
    18,
    1.081,
    front,
  );
  material(1);
  lathe(
    [
      [0.156, 0.312],
      [0.183, 0.264],
      [0.195, 0.17],
      [0.297, 0.101],
    ],
    12,
    1.216,
    front,
  );
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5;
    material(0);
    bevel(
      [
        [0.026, 0.043, 0.046, 0.016],
        [0.325, 0.071, 0.032, 0.012],
      ],
      0.901,
      ([x, y, z]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z + 0.218],
    );
  }
});
