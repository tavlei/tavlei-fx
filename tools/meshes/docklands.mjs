// Fifteen dockside landmarks. The moving part of every machine owns
// a pivot in its mesh, defined before placing it in its world.
// node tools/meshes/docklands.mjs [--check]
import { workshop, both, circle, front, xy, yz } from './workshop.mjs';
import { tau, all } from './solids.mjs';
const make = workshop(import.meta.url);
const { sin, cos, PI } = Math,
  O = [0, 0, 0],
  axle = (p) => xy(-PI / 2, p);
const round = (a, r, z = 0) => [r * cos(a), r * sin(a), z];
make('reeving', 'A vertical lift cable with a pivot at its top end', ({ tower }) =>
  tower(
    2,
    O,
    [
      [-1, 0.019],
      [0, 0.019],
    ],
    5,
    1.573,
  ),
);
function base(p, w, d, legs = true) {
  const { box, plate, tower } = p;
  plate(2, [0, 0.113, 0], w, 0.181, d, 0.132, 1.108);
  plate(0, [0, 0.239, 0], w - 0.02, 0.097, d - 0.026, 0.123, 1.064);
  for (const s of both) {
    box(1, [0, 0.182, s * (d / 2 - 0.019)], [w - 0.237, 0.061, 0.049], 1.416);
    if (legs)
      for (const d2 of both) {
        const post = [s * (w / 2 - 0.118), 0, d2 * (d / 2 - 0.119)];
        tower(
          2,
          post,
          [
            [0, 0.091],
            [0.4, 0.094],
          ],
          7,
          1.371,
        );
        tower(
          3,
          post,
          [
            [0.357, 0.098],
            [0.432, 0.098],
          ],
          7,
          1.261,
        );
      }
  }
}
function stall(p, x, y, z, w = 1, h = 0.861, d = 0.922, band = 1) {
  const { roof, box, windowAt } = p;
  box(0, [x, y + h / 2, z], [w, h, d], 1.29);
  box(2, [x, y + h - 0.036, z], [w + 0.042, 0.108, d + 0.073]);
  roof(band, [x, y + h, z], 0.583 * w, h * 0.594, d * 0.641, 0.049, 1.42);
  for (const s of both) {
    box(2, [x + s * w * 0.434, y + h * 0.5, z + d * 0.502], [0.055, h, 0.047]);
    windowAt(-PI / 2, [x + s * w * 0.502, y + h * 0.539, z], 0.297, 0.32);
    windowAt(0, [x + s * w * 0.187, y + h * 0.526, z + d * 0.516], 0.213 * w, 0.32 * h);
  }
  box(2, [x, y + h * 1.568, z], [0.123, 0.089, 1.363 * d]);
}
make('dock_jib', 'A timber quay with one high cantilever, pulley and glazed cabin', (p) => {
  const { rod, box, tower } = p;
  base(p, 2.746, 1.462);
  stall(p, -0.684, 0.32, -0.026, 0.942);
  for (const z of [-0.263, 0.263]) {
    rod(2, [-0.36, 0.288, z], [-0.236, 2.115, z], 0.105, 0.093);
    rod(2, [0.217, 0.288, z], [-0.229, 1.98, z], 0.082, 0.082);
    rod(1, [-0.619, 1.757, z], [1.111, 1.824, z], 0.166, 0.099, 1.337);
    rod(0, [-0.241, 2.122, z], [1.083, 1.854, z], 0.045, 0.051);
  }
  tower(
    3,
    [1.031, 1.815, 0],
    [
      [-0.326, 0.146],
      [0.327, 0.146],
    ],
    10,
    1.349,
    front,
  );
  tower(
    2,
    [1.031, 1.815, 0],
    [
      [-0.365, 0.076],
      [0.369, 0.076],
    ],
    8,
    1.371,
    front,
  );
  box(1, [-0.231, 2.112, 0], [0.239, 0.117, 0.733]);
  box(3, [0.102, 0.416, 0.319], [0.318, 0.251, 0.299], 1.234);
});
make('quay_load', 'A laced packing case, tied with a short sling', ({ rod, box }) => {
  box(0, O, [0.614, 0.49, 0.49], 1.306);
  for (const s of both) {
    box(2, [0, 0.216 * s, 0], [0.671, 0.067, 0.54]);
    box(1, [0.252 * s, 0, 0], [0.071, 0.54, 0.554], 1.118);
    rod(1, [0.254 * s, 0.212, 0.274], [-0.254 * s, -0.209, 0.274], 0.049, 0.044, 1.42);
    rod(2, [0.251 * s, 0.273, 0], [0, 0.42, 0], 0.036, 0.031);
  }
});
make('lock_piers', 'Indigo towers and silver masonry on the banks of a narrow lock', (p) => {
  const { box, rod, windowAt, roof } = p;
  for (const s of both) {
    box(0, [s * 1.139, 0.29, 0], [0.424, 0.583, 1.442], 1.179);
    box(1, [s * 1.15, 0.517, 0], [0.494, 0.103, 1.463], 1.326);
    for (const z of [-0.51, 0.51]) {
      box(2, [s * 1.054, 0.82, z], [0.184, 1.63, 0.193]);
      roof(1, [s * 1.054, 1.57, z], 0.197, 0.363, 0.213, 0.041, 1.39);
      windowAt(0, [s * 1.054, 1.396, z + 0.124], 0.086, 0.166);
    }
    for (let j = 0; j < 3; j++)
      rod(2, [s * 1.283, 0.527, j * 0.401 - 0.411], [s * 1.083, 1.241, j * 0.401 - 0.411], 0.074);
    box(0, [1.052 * s, 1.203, 0], [0.192, 0.156, 1.267]);
  }
  box(3, [0, 0.177, 0], [2.259, 0.125, 1.391], 0.86);
});
make('bridge_leaf', 'One lifting bridge leaf, eleven planks and low safety rails', ({ box, rod, tower }) => {
  all(11, (i) => box(0, [i * 0.168 + 0.061, 0, 0], [0.157, 0.106, 0.765], 1.126 + (i % 3) * 0.122));
  for (const d of both) {
    box(2, [0.912, -0.063, 0.331 * d], [1.861, 0.094, 0.063]);
    rod(1, [0.07, 0.264, 0.338 * d], [1.779, 0.264, 0.338 * d], 0.048, 0.05, 1.437);
    all(6, (i) => box(2, [0.074 + i * 0.339, 0.129, 0.355 * d], [0.04, 0.289, 0.039]));
  }
  tower(
    1,
    O,
    [
      [-0.615, 0.131],
      [0.616, 0.131],
    ],
    10,
    1.204,
    front,
  );
});
make('signal_shed', 'A tiled signal box on stilts over a curved bed of track', (p) => {
  const { rod, box, tower } = p;
  base(p, 2.327, 1.618);
  stall(p, -0.344, 0.732, -0.11, 1.136, 0.771, 0.964);
  for (const x of [-0.825, 0.136]) for (const z of [-0.472, 0.276]) box(2, [x, 0.513, z], [0.082, 0.747, 0.095]);
  for (let i = 0; i < 7; i++) box(1, [i * 0.108 - 0.019, 0.72 - i * 0.065, 0.438], [0.106, 0.064, 0.409], 1.397);
  box(2, [0.797, 1.131, 0], [0.085, 1.904, 0.105]);
  tower(
    0,
    [0.796, 1.771, 0.044],
    [
      [-0.164, 0.166],
      [0.146, 0.166],
    ],
    11,
    1.53,
    front,
  );
  for (const z of [-0.1, 0.16]) rod(2, [-1.019, 0.297, z - 0.521], [1.022, 0.297, z - 0.521], 0.061, 0.069, 1.46);
});
make('rail_arm', 'A jointed semaphore arm with reflective alternating bands', ({ box, tower }) => {
  box(1, [-0.414, 0, 0], [1.102, 0.206, 0.064], 1.384);
  tower(
    2,
    O,
    [
      [-0.094, 0.17],
      [0.093, 0.17],
    ],
    9,
    1.179,
    front,
  );
  tower(
    3,
    O,
    [
      [0.083, 0.111],
      [0.136, 0.108],
    ],
    7,
    1.776,
    front,
  );
  for (const x of [-0.466, -0.743]) box(0, [x, 0, 0], [0.129, 0.213, 0.082], 1.529);
});
make('saw_hut', 'A timber mill with a covered feed bed and stacked trunks', (p) => {
  const { rod, box, roof, tower } = p;
  base(p, 2.373, 1.626);
  for (const x of [-0.813, 0.813])
    for (const z of [-0.47, 0.276]) {
      box(2, [x, 0.944, z], [0.133, 1.413, 0.136]);
      rod(1, [x, 0.974, z], [x * 0.427, 1.641, z], 0.095, 0.092, 1.209);
    }
  roof(1, [0, 1.571, -0.096], 1.122, 0.59, 0.783, 0.058, 1.424);
  box(0, [0, 1.512, -0.106], [1.957, 0.182, 1.232]);
  box(2, [0, 0.674, 0.053], [1.879, 0.167, 0.773]);
  for (let i = 0; i < 3; i++)
    tower(
      i === 2 ? 1 : 0,
      [-0.156, 0.398 + (i === 2 ? 0.14 : 0), 0.532 + (i === 2 ? 0.092 : 0.184 * i)],
      [
        [-0.866, 0.098],
        [0.856, 0.098],
      ],
      7,
      1.378,
      axle,
    );
});
make('cutting_disc', 'A thin blade with thirteen hook teeth around a brass center', ({ tower, box }) => {
  tower(
    0,
    O,
    [
      [-0.029, 0.506],
      [0.029, 0.511],
    ],
    22,
    1.285,
    front,
  );
  circle(13, (a) => box(0, round(a, 0.518), [0.166, 0.07, 0.05], 1.67, (p) => xy(a + 0.646, p)));
  tower(
    2,
    O,
    [
      [-0.31, 0.152],
      [0.081, 0.154],
    ],
    11,
    1.337,
    front,
  );
  tower(
    3,
    O,
    [
      [0.064, 0.09],
      [0.107, 0.08],
    ],
    8,
    1.425,
    front,
  );
});
make('lift_frame', 'Ore shaft with a rail chute, headgear, cross braces and an amber warning light', (p) => {
  const { box, rod, tower } = p;
  base(p, 2.063, 1.42);
  for (const s of both) {
    for (const z of [-0.367, 0.353]) {
      rod(0, [s * 0.83, 0.281, z], [s * 0.462, 2.224, z], 0.11, 0.115, 1.178);
      for (let i = 0; i < 3; i++)
        rod(
          2,
          [s * (0.826 - i * 0.116), 0.384 + i * 0.56, z],
          [s * 0.46, 0.859 + i * 0.56, z],
          0.078,
          0.082,
          1.269,
        );
      box(2, [0.458 * s, 1.199, z], [0.074, 1.872, 0.068]);
    }
    box(1, [s * 0.477, 1.832, 0], [0.172, 0.109, 0.822]);
  }
  box(1, [0, 2.122, 0], [1.329, 0.188, 1.12], 1.307);
  tower(
    0,
    [0, 2.106, 0],
    [
      [-0.453, 0.316],
      [0.399, 0.314],
    ],
    10,
    1.3,
    front,
  );
  tower(
    3,
    [0, 2.107, 0.43],
    [
      [0, 0.15],
      [0.071, 0.141],
    ],
    9,
    1.763,
    front,
  );
});
make('pit_cage', 'An open lift car with roof hooks and three raw ore crystals', ({ box, rod, tower }) => {
  box(0, [0, -0.144, 0], [0.804, 0.118, 0.667], 1.018);
  box(1, [0, 0.314, 0], [0.807, 0.076, 0.641], 1.313);
  for (const d of both) {
    for (const s of both) box(2, [0.326 * d, 0.122, 0.256 * s], [0.043, 0.436, 0.039]);
    rod(0, [0.282 * d, 0.296, 0], [0, 0.456, 0], 0.049);
  }
  for (const i of [-1, 0, 1])
    tower(
      i === 0 ? 3 : 1,
      [i * 0.17, -0.111, 0],
      [
        [0, 0.088],
        [0.112, 0.134],
        [0.364 - 0.069 * i * i, 0.011],
      ],
      5,
      1.573,
      (p) => xy(-i * 0.346, p),
    );
});

make('tide_pump', 'A crank pump on a stone intake with two rising pipes', (p) => {
  const { box, tower, rod } = p;
  base(p, 2.126, 1.177);
  for (const d of both) {
    const x = d * 0.719;
    tower(
      1,
      [x, 0, -0.127],
      [
        [0.281, 0.201],
        [0.425, 0.211],
        [0.513, 0.184],
        [1.253, 0.153],
        [1.421, 0.109],
      ],
      10,
      1.398,
    );
    for (const h of [0.543, 0.992, 1.17])
      tower(
        3,
        [x, h, -0.127],
        [
          [0, 0.207],
          [0.077, 0.205],
        ],
        9,
        1.34,
      );
    rod(2, [x, 0.886, -0.101], [0.288 * d, 1.064, -0.117], 0.141, 0.166);
    tower(
      0,
      [x, 0.696, 0],
      [
        [0, 0.11],
        [0.52, 0.117],
        [0.531, 0.151],
        [0.591, 0.151],
      ],
      9,
      1.191,
      front,
    );
    tower(
      2,
      [x, 0.696, 0.58],
      [
        [0, 0.101],
        [0.025, 0.106],
      ],
      9,
      1.059,
      front,
    );
  }
  box(0, [0, 0.914, 0], [0.584, 1.23, 0.42], 1.281);
  tower(
    2,
    [0, 1.269, 0],
    [
      [-0.316, 0.203],
      [0.322, 0.204],
    ],
    9,
    1.182,
    front,
  );
});
make('pump_beam', 'A walking beam with two hanging rams pivoting at the hub', ({ rod, box, tower }) => {
  box(2, O, [1.729, 0.137, 0.317], 1.198);
  for (const d of both) {
    rod(3, [0, 0.247, 0.05], [0.722 * d, 0.074, 0.05], 0.033, 0.031, 1.61);
    box(1, [0.731 * d, -0.228, -0.122], [0.131, 0.526, 0.122], 1.365);
    box(0, [0.738 * d, -0.382, -0.122], [0.201, 0.203, 0.234], 1.336);
  }
  tower(
    3,
    O,
    [
      [-0.139, 0.186],
      [0.231, 0.173],
    ],
    10,
    1.493,
    front,
  );
});
make('dye_work', 'A red tiled dye shop, two glazed indigo tanks and a steaming copper kettle', (p) => {
  const { tower, box } = p;
  base(p, 2.322, 1.317);
  stall(p, -0.532, 0.28, -0.076, 0.976, 1.264);
  for (const i of [0, 1]) {
    const x = 0.339 + i * 0.497;
    tower(
      2,
      [x, 0, 0.13],
      [
        [0.284, 0.193],
        [0.611, 0.277],
        [0.799, 0.25],
      ],
      10,
      1.381,
    );
    for (const h of [0.409, 0.681])
      tower(
        1,
        [x, h, 0.13],
        [
          [0, 0.277],
          [0.038, 0.276],
        ],
        10,
        1.466,
      );
    tower(
      3,
      [x, 0.786, 0.13],
      [
        [0, 0.201],
        [0.013, 0.217],
      ],
      10,
      1.394,
    );
  }
  tower(
    0,
    [-0.937, 0, -0.348],
    [
      [1.296, 0.098],
      [2.06, 0.104],
      [2.073, 0.139],
      [2.147, 0.136],
    ],
    7,
    1.178,
  );
  box(1, [-0.423, 0.618, 0.497], [0.669, 0.574, 0.071], 1.263);
});
make('dipping_rack', 'A pair of coloured coils with a lowering lifting yoke', ({ box, tower }) => {
  box(1, O, [0.906, 0.114, 0.154], 1.221);
  for (const d of both) {
    box(2, [0.252 * d, -0.23, 0], [0.052, 0.517, 0.051]);
    tower(
      0,
      [0.252 * d, -0.536, 0],
      [
        [0, 0.157],
        [0.316, 0.176],
      ],
      9,
      1.196,
    );
    for (let i = 0; i < 3; i++)
      tower(
        3,
        [0.252 * d, -0.493 + i * 0.087, 0],
        [
          [0, 0.168],
          [0.036, 0.17],
        ],
        10,
        1.29,
      );
  }
});
make('bakery_corner', 'A small bakery with a timber awning, ovens and a sign post', (p) => {
  const { roof, windowAt, box, tower } = p;
  base(p, 2.441, 1.689);
  stall(p, -0.188, 0.301, -0.258, 1.562, 1.098);
  for (let i = 0; i < 7; i++)
    box(i % 2 ? 0 : 1, [-0.934 + 0.248 * i, 1.132, 0.48], [0.236, 0.094, 0.68], 1.412, (q) => yz(0.279, q));
  for (const s of both) box(2, [-0.191 + s * 0.779, 0.686, 0.637], [0.073, 0.812, 0.071]);
  box(2, [-0.163, 0.471, 0.546], [1.369, 0.239, 0.448]);
  windowAt(0, [-0.156, 0.489, 0.781], 0.966, 0.106);
  tower(
    1,
    [-0.751, 0, -0.418],
    [
      [1.417, 0.154],
      [2.013, 0.128],
      [2.11, 0.161],
    ],
    7,
    1.147,
  );
  box(2, [0.927, 1.096, -0.034], [0.077, 1.727, 0.078]);
  box(2, [0.679, 1.911, -0.031], [0.891, 0.094, 0.116]);
  for (let i = 0; i < 4; i++)
    tower(
      3,
      [-0.638 + 0.303 * i, 0.669, 0.552],
      [
        [-0.07, 0.119],
        [0, 0.122],
        [0.077, 0.043],
      ],
      7,
      1.34,
    );
});
make('pretzel_sign', 'Knotted pastry hanging from the shop beam', ({ box, rod }) => {
  box(2, [0, -0.09, 0], [0.029, 0.181, 0.028]);
  const P = (a, s) => [s * (0.117 + 0.164 * cos(a)), -0.34 + 0.186 * sin(a), s * 0.034];
  for (const s of both) {
    circle(11, (a) => rod(3, P(a, s), P(a + tau / 11, s), 0.076, 0.067, 1.361));
    rod(0, [s * 0.063, -0.294, 0.041], [-s * 0.192, -0.494, 0.077], 0.049, 0.071, 1.51);
  }
});
make('cliff_post', 'Blue relay station with a hilltop radome, tiled roof and antenna rail', (p) => {
  const { box, tower, rod } = p;
  base(p, 2.067, 1.412, false);
  stall(p, -0.418, 0.271, -0.022, 0.977, 0.926, 0.947);
  tower(
    2,
    [0.554, 0, 0],
    [
      [0.228, 0.198],
      [0.314, 0.151],
      [1.748, 0.114],
    ],
    8,
    1.4,
  );
  for (const s of both) rod(0, [0.498 + s * 0.446, 0.311, -0.084], [0.554, 1.369, 0], 0.085);
  for (const h of [0.921, 1.264, 1.619]) box(1, [0.552, h, -0.029], [0.535, 0.091, 0.447], 1.186);
  tower(
    3,
    [0.553, 0, 0],
    [
      [1.717, 0.163],
      [1.836, 0.159],
    ],
    9,
    1.363,
  );
});
make('radio_dish', 'A dished antenna with a three-legged pickup and blue ceramic strips', ({ tower, rod }) => {
  const turn = (q) => yz(1.041, q);
  tower(
    0,
    O,
    [
      [-0.141, 0.097],
      [-0.067, 0.341],
      [0.063, 0.553],
      [0.089, 0.556],
    ],
    16,
    1.372,
    turn,
  );
  tower(
    1,
    O,
    [
      [0.091, 0.418],
      [0.107, 0.412],
    ],
    14,
    1.318,
    turn,
  );
  const pick = turn([0, 0.451, 0]);
  circle(3, (a) => rod(2, turn([0.424 * cos(a), 0.092, 0.424 * sin(a)]), pick, 0.029, 0.03));
  tower(
    3,
    O,
    [
      [0.394, 0.094],
      [0.519, 0.073],
    ],
    8,
    1.655,
    turn,
  );
});
make('greenhouse', 'A glass growing house with three vented bays and warm light inside', (p) => {
  const { box, roof, rod, windowAt } = p;
  base(p, 2.466, 1.397);
  box(1, [0, 0.736, 0], [2.132, 0.847, 1.067], 0.923);
  roof(0, [0, 1.127, 0], 1.146, 0.686, 0.63, 0.046, 1.121);
  for (let i = -2; i <= 2; i++) windowAt(0, [i * 0.405, 0.759, 0.557], 0.269, 0.608);
  for (const d of both) {
    rod(2, [-1.151, 1.17, d * 0.622], [0, 1.845, d * 0.622], 0.062);
    rod(2, [0, 1.845, d * 0.622], [1.151, 1.17, d * 0.622], 0.062);
    for (const s of both) windowAt((PI / 2) * s, [1.086 * d, 0.814, 0.269 * s], 0.292, 0.467);
  }
  for (let i = -1; i <= 1; i++)
    box(3, [i * 0.406, 1.42, 0.26], [0.283, 0.079, 0.681], 1.139, (q) => xy(-0.547, q));
  box(1, [0, 1.793, -0.03], [0.344, 0.144, 0.91], 1.213);
});
make('sprout_vane', 'A brass hall vane with a swallow tail and two green leaves', ({ box, tower, rod }) => {
  tower(
    2,
    O,
    [
      [0, 0.031],
      [0.452, 0.022],
    ],
    7,
  );
  rod(3, [-0.58, 0.271, 0], [0.591, 0.271, 0], 0.053, 0.048, 1.613);
  tower(
    3,
    [0.403, 0.272, 0],
    [
      [0, 0.138],
      [0.24, 0.004],
    ],
    4,
    1.579,
    axle,
  );
  for (const s of both) {
    tower(
      1,
      [-0.269, 0.269, 0],
      [
        [0, 0.011],
        [0.233, 0.091],
        [0.458, 0.005],
      ],
      6,
      1.473,
      (p) => xy(PI * 0.5 + s * 0.38, p),
    );
  }
  box(3, [0, 0.27, 0], [0.121, 0.121, 0.112], 1.218, (p) => xy(0.777, p));
});

make('foundry_tank', 'An open furnace pot with knee braces, two staggered chimneys and a pouring spout', (p) => {
  const { box, rod, tower } = p;
  base(p, 2.408, 1.462);
  for (const d of both) {
    const x = 0.812 * d,
      h = 1.891 + 0.253 * d;
    tower(
      2,
      [x, 0, -0.258],
      [
        [0.266, 0.296],
        [0.883, 0.284],
        [1.119, 0.15],
        [h, 0.136],
      ],
      9,
      1.196,
    );
    for (const a of [0.623, 0.99, h - 0.237, h])
      tower(
        1,
        [x, a, -0.26],
        [
          [0, 0.204],
          [0.071, 0.202],
        ],
        8,
        1.444,
      );
    box(0, [x, 0.841, 0.168], [0.147, 1.039, 0.141]);
    rod(2, [x, 0.355, 0.493], [x, 1.257, 0.211], 0.087, 0.092);
    tower(
      1,
      [0.708 * d, 1.178, 0.167],
      [
        [0, 0.133],
        [d * 0.255, 0.116],
      ].sort((a, b) => a[0] - b[0]),
      8,
      1.221,
      axle,
    );
  }
  tower(
    0,
    [0, 0.215, 0.393],
    [
      [0.069, 0.439],
      [0.351, 0.494],
      [0.456, 0.508],
    ],
    10,
    1.214,
  );
  tower(
    2,
    [0, 0.671, 0.393],
    [
      [0, 0.417],
      [0.006, 0.416],
    ],
    10,
    1.379,
  );
});
make('kiln_ladle', 'A pivoted ladle with luminous metal and two pouring lips', ({ box, tower }) => {
  tower(
    0,
    O,
    [
      [-0.323, 0.284],
      [-0.242, 0.399],
      [0.298, 0.523],
      [0.391, 0.548],
    ],
    10,
    1.22,
  );
  tower(
    2,
    O,
    [
      [0.214, 0.538],
      [0.299, 0.557],
    ],
    10,
    1.223,
  );
  tower(
    3,
    O,
    [
      [0.382, 0.48],
      [0.418, 0.485],
    ],
    10,
    1.927,
  );
  for (const d of both) box(3, [0.433 * d, 0.129, 0.022], [0.221, 0.089, 0.108], 1.439);
  box(0, [0, 0.319, 0.468], [0.211, 0.144, 0.378], 1.162);
  box(3, [0, 0.406, 0.466], [0.117, 0.047, 0.381], 1.917);
});
make('spring_tower', 'A three-storey shrine with eaves spilling into two stone basins', (p) => {
  const { box, windowAt, plate, tower } = p;
  base(p, 2.473, 1.591, false);
  for (let i = 0; i < 3; i++) {
    const w = 1.039 - 0.19 * i,
      h = 0.307 + 0.633 * i;
    plate(0, [0, h + 0.244, 0], w, 0.519, w, 0.12, 1.341);
    tower(
      1,
      [0, h + 0.475, 0],
      [
        [0, w * 0.988],
        [0.055, w * 1.061],
        [0.222, w * 0.481],
      ],
      4,
      1.54,
      void 0,
      PI * 0.25,
    );
    windowAt(0, [0, h + 0.241, w * 0.494], w * 0.377, 0.227);
    windowAt(-PI / 2, [w * 0.502, h + 0.241, 0], w * 0.276, 0.217);
  }
  for (const s of both) {
    tower(
      2,
      [0.778 * s, 0.273, 0.298],
      [
        [0, 0.287],
        [0.198, 0.386],
        [0.248, 0.387],
      ],
      9,
      1.41,
    );
    tower(
      3,
      [0.778 * s, 0.517, 0.298],
      [
        [0, 0.329],
        [0.024, 0.343],
      ],
      10,
      1.569,
    );
  }
  tower(
    3,
    [0, 2.221, 0],
    [
      [0, 0.093],
      [0.137, 0.163],
      [0.209, 0.084],
      [0.437, 0.014],
    ],
    8,
    1.291,
  );
});
make('ferry_dock', 'Two quiet slate piers across a turquoise passage with a lantern house', (p) => {
  const { rod, box, tower } = p;
  for (const s of both) {
    box(0, [s * 1.137, 0.236, -0.209], [0.634, 0.413, 1.286], 1.062);
    box(2, [s * 1.134, 0.411, -0.208], [0.704, 0.137, 1.322]);
    for (const z of [-0.71, 0.312]) {
      tower(
        1,
        [s * 0.861, 0, z],
        [
          [0.031, 0.078],
          [0.744, 0.073],
        ],
        8,
        1.336,
      );
      tower(
        3,
        [s * 0.861, 0.738, z],
        [
          [0, 0.083],
          [0.064, 0.079],
        ],
        7,
        1.721,
      );
    }
    rod(2, [0.898 * s, 0.647, -0.68], [1.31 * s, 0.69, -0.71], 0.041, 0.039, 1.117);
  }
  stall(p, -1.171, 0.452, -0.246, 0.589, 0.877, 0.848);
  box(1, [0, 0.13, 0], [2.696, 0.153, 1.728], 0.756);
  tower(
    0,
    [1.17, 0.421, -0.411],
    [
      [0, 0.049],
      [0.393, 0.048],
      [0.427, 0.127],
      [0.516, 0.146],
      [0.538, 0.043],
    ],
    8,
    1.326,
  );
});
make(
  'river_ferry',
  'A short covered boat with a red hull, railings and two lanterns',
  ({ box, roof, rod, tower }) => {
    box(1, [0, 0.133, 0], [0.404, 0.184, 1.218], 1.336);
    box(0, [0, 0.21, 0], [0.463, 0.054, 1.327], 1.221);
    roof(1, [0, 0.581, 0], 0.314, 0.179, 0.379, 0.043, 1.106);
    for (const x of both)
      for (const z of both) {
        box(2, [x * 0.191, 0.397, z * 0.262], [0.034, 0.389, 0.037]);
        rod(2, [0.209 * x, 0.316, 0.281 * z], [0.21 * x, 0.303, 0.542 * z], 0.026);
        tower(
          3,
          [0.126 * x, 0.243, 0.543 * z],
          [
            [0, 0.04],
            [0.124, 0.057],
          ],
          6,
          1.679,
        );
      }
  },
);
make('dock_arch', 'A sheltered market quay with a lantern board and a high central arch', (p) => {
  const { box, rod, tower } = p;
  base(p, 2.665, 1.28);
  for (const x of [-0.988, 0.988]) {
    stall(p, x, 0.312, -0.163, 0.621, 1.065, 0.826);
    for (const d of both) box(1, [x + 0.118 * d, 0.528, 0.519], [0.209, 0.401, 0.336], 1.462);
  }
  const loc = (a) => [0.926 * cos(a), 1.042 + 0.932 * sin(a), -0.142];
  all(14, (i) => rod(i % 2 ? 0 : 1, loc((i * PI) / 14), loc(((i + 1) * PI) / 14), 0.147, 0.478, 1.429));
  for (let i = -2; i <= 2; i++) {
    const y = 1.663 - Math.abs(i) * 0.079;
    box(2, [0.239 * i, y + 0.13, -0.046], [0.022, 0.237, 0.025]);
    tower(
      3,
      [0.239 * i, y, 0.038],
      [
        [-0.107, 0.076],
        [0, 0.096],
        [0.107, 0.071],
      ],
      7,
      1.689,
    );
  }
});
make(
  'flyer',
  'A little sailplane with a high wing, a red nose, wheels and a glass cockpit',
  ({ box, tower, rod }) => {
    tower(
      0,
      O,
      [
        [-1.098, 0.059],
        [-0.286, 0.155],
        [0.296, 0.211],
        [0.696, 0.158],
      ],
      9,
      1.326,
      axle,
    );
    tower(
      1,
      O,
      [
        [0.683, 0.165],
        [0.755, 0.159],
        [0.857, 0.043],
      ],
      8,
      1.435,
      axle,
    );
    tower(
      3,
      [0.066, 0.126, 0],
      [
        [0, 0.148],
        [0.134, 0.127],
        [0.193, 0.055],
      ],
      8,
      1.472,
    );
    box(1, [-0.895, 0.153, 0], [0.301, 0.394, 0.089], 1.392, (p) => xy(0.291, p));
    box(0, [-0.897, 0, 0], [0.247, 0.067, 0.791], 1.31);
    for (const d of both) {
      box(1, [0.136, 0.314, d * 0.616], [0.508, 0.077, 1.237], 1.318);
      box(0, [0.136, 0.31, d * 0.961], [0.513, 0.083, 0.144], 1.301);
      rod(2, [0.118, -0.053, d * 0.127], [0.159, 0.286, d * 0.702], 0.037, 0.037);
      rod(2, [0.111, 0.031, 0], [0.164, -0.287, d * 0.264], 0.063, 0.063);
      tower(
        2,
        [0.172, -0.289, d * 0.27],
        [
          [-0.049, 0.131],
          [0.047, 0.131],
        ],
        10,
        1.687,
        front,
      );
      tower(
        3,
        [0.172, -0.289, d * 0.27],
        [
          [-0.057, 0.063],
          [0.058, 0.063],
        ],
        8,
        1.445,
        front,
      );
    }
  },
);
make('nose_rotor', 'A two-bladed oak airscrew with a brass hub', ({ box, tower }) => {
  tower(
    3,
    O,
    [
      [-0.044, 0.083],
      [0.094, 0.053],
    ],
    9,
    1.612,
    axle,
  );
  for (const d of both) box(2, [0, d * 0.278, 0], [0.068, 0.476, 0.094], 1.476, (p) => xy(0.093 * d, p));
});
