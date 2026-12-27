// Fourteen training-room hazards. Moving parts use local pivot origins,
// with stationary surfaces resting on y = 0. Geometry uses baked materials.
// node tools/meshes/dungeon.mjs [--check]
import { workshop, xy, yaw, yz, both, circle, front } from './workshop.mjs';
import { tau } from './solids.mjs';
const make = workshop(import.meta.url);
const { sin, cos, PI } = Math;
const O = [0, 0, 0],
  axle = (p) => xy(-PI / 2, p);
make('trap_slab', 'A stone pressure slab with bronze trim and nine recessed sockets', ({ plate, tower, box }) => {
  plate(2, [0, 0.087, 0], 2.337, 0.179, 2.337, 0.193);
  plate(1, [0, 0.174, 0], 2.196, 0.043, 2.196, 0.234, 1.2);
  plate(0, [0, 0.227, 0], 2.094, 0.082, 2.094, 0.125, 1.117);
  for (const x of [-0.683, 0, 0.683])
    for (const z of [-0.683, 0, 0.683]) {
      tower(
        2,
        [x, 0.269, z],
        [
          [0, 0.249],
          [0.042, 0.199],
        ],
        7,
        1.13,
      );
      tower(
        3,
        [x, 0.301, z],
        [
          [0, 0.117],
          [0.018, 0.119],
        ],
        7,
        1.674,
      );
    }
  for (const x of both)
    for (const z of both)
      box(1, [x * 0.963, 0.284, z * 0.971], [0.209, 0.095, 0.119], 1.379, (p) => yaw(x * z * 0.775, p));
});
make('iron_teeth', 'A steel pressure tooth with bronze collar and a bright carbide point', ({ tower }) => {
  tower(
    2,
    O,
    [
      [0, 0.128],
      [0.64, 0.131],
    ],
    8,
    1.291,
  );
  tower(
    1,
    O,
    [
      [0.57, 0.182],
      [0.669, 0.151],
    ],
    8,
    1.295,
  );
  tower(
    0,
    O,
    [
      [0.649, 0.159],
      [1, 0.006],
    ],
    6,
    1.518,
  );
});
make('grinder', 'A carbide saw blade with alternating silver and copper teeth', ({ tower, box }) => {
  tower(
    2,
    O,
    [
      [-0.081, 0.564],
      [0.086, 0.564],
    ],
    18,
    1.328,
    front,
  );
  tower(
    1,
    O,
    [
      [-0.123, 0.318],
      [0.129, 0.318],
    ],
    12,
    1.38,
    front,
  );
  tower(
    3,
    O,
    [
      [-0.139, 0.144],
      [0.142, 0.144],
    ],
    10,
    1.766,
    front,
  );
  circle(16, (a, i) => {
    box(i % 2 ? 0 : 1, xy(a, [0, 0.538, 0]), [0.181, 0.296, 0.085], 1.432, (p) => xy(a + 0.565, p));
    box(0, xy(a, [0, 0.431, 0.087]), [0.041, 0.173, 0.046], 1.289, (p) => xy(a + 0.401, p));
  });
});
make('mill_track', 'Parallel iron runners with rivets and end stops', ({ box, plate }) => {
  plate(2, [0, 0.053, 0], 3.042, 0.127, 1.08, 0.132, 1.224);
  for (const s of both) {
    box(1, [0, 0.152, s * 0.373], [2.954, 0.139, 0.137], 1.358);
    for (let i = -3; i <= 3; i++) box(0, [i * 0.436, 0.208, s * 0.377], [0.067, 0.079, 0.094], 1.252);
    box(2, [s * 1.43, 0.267, 0], [0.16, 0.419, 0.942], 1.369);
    box(3, [s * 1.429, 0.467, 0], [0.175, 0.079, 0.919], 1.561);
  }
});
make('shredder', 'Two rotating crescent blades on a low capstan', ({ tower, rod, box }) => {
  tower(
    2,
    O,
    [
      [0, 0.251],
      [0.213, 0.266],
      [0.274, 0.141],
    ],
    10,
    1.156,
  );
  tower(
    3,
    O,
    [
      [0.207, 0.226],
      [0.284, 0.186],
      [0.319, 0.055],
    ],
    10,
    1.728,
  );
  for (const s of both) {
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.283;
      box(
        i % 3 ? 0 : 1,
        [s * (0.741 + 0.632 * cos(a)), 0.114, s * 0.669 * sin(a)],
        [0.172, 0.092, 0.261],
        1.517,
        (p) => yaw(a + 0.191, p),
      );
    }
    rod(2, [0, 0.117, 0], [s * 1.359, 0.115, 0], 0.12, 0.131, 1.379);
    for (let j = 0; j < 3; j++) box(1, [(0.369 + j * 0.295) * s, 0.117, 0], [0.111, 0.167, 0.151], 1.286);
  }
});
make('ratchet', 'A tiered circular pivot with luminous tick marks', ({ tower, box }) => {
  tower(
    2,
    O,
    [
      [0, 0.627],
      [0.127, 0.699],
      [0.236, 0.473],
      [0.303, 0.374],
    ],
    16,
    1.354,
  );
  tower(
    1,
    O,
    [
      [0.18, 0.586],
      [0.23, 0.481],
    ],
    16,
    1.365,
  );
  circle(12, (a) => box(3, yaw(a, [0, 0.149, 0.648]), [0.053, 0.056, 0.117], 1.63, (p) => yaw(a, p)));
});
make('flail', 'Spiked iron ball with a link above every other chain segment', ({ tower, rod, box }) => {
  rod(2, O, [0, -1.238, 0], 0.052, 0.05, 1.38);
  for (let j = 0; j < 9; j++)
    box(j % 2 ? 0 : 1, [0, -0.142 * j, 0], [0.115, 0.091, 0.069], 1.337, (p) => yaw(j * 1.571, p));
  tower(
    2,
    O,
    [
      [-1.861, 0.131],
      [-1.738, 0.318],
      [-1.531, 0.413],
      [-1.239, 0.291],
      [-1.197, 0.14],
    ],
    12,
    1.328,
  );
  tower(
    1,
    O,
    [
      [-1.591, 0.427],
      [-1.487, 0.426],
    ],
    12,
    1.538,
  );
  circle(8, (a) =>
    tower(
      0,
      [0, -1.545, 0],
      [
        [0.379, 0.103],
        [0.717, 0.012],
      ],
      6,
      1.473,
      (p) => yaw(a, xy(PI / 2, p)),
    ),
  );
  tower(
    3,
    O,
    [
      [-1.923, 0.042],
      [-1.804, 0.142],
    ],
    8,
    1.43,
  );
});
make(
  'sliding_press',
  'A square crusher block with a striped caution band and four teeth',
  ({ plate, box, tower }) => {
    plate(2, [0, 0.33, 0], 1.521, 0.561, 1.516, 0.112, 1.431);
    for (const y of [0.071, 0.583]) plate(0, [0, y, 0], 1.641, 0.149, 1.618, 0.128, 1.374);
    for (let i = -3; i <= 3; i++)
      box(1, [i * 0.188, 0.338, 0.765], [0.103, 0.267, 0.043], 1.58, (p) => xy(-0.411, p));
    tower(
      2,
      [0, 0.53, 0],
      [
        [0, 0.321],
        [0.526, 0.272],
      ],
      8,
      1.356,
    );
    for (const x of both)
      for (const z of both)
        tower(
          3,
          [x * 0.516, 0, z * 0.513],
          [
            [-0.161, 0.019],
            [0.033, 0.129],
          ],
          6,
          1.438,
        );
  },
);
make(
  'stone_arch',
  'Granite machine arch with two vertical rails and a suspended crosspiece',
  ({ plate, box, tower }) => {
    plate(2, [0, 0.06, 0], 2.382, 0.118, 1.993, 0.141);
    plate(1, [0, 0.131, 0], 1.824, 0.056, 1.724, 0.132, 1.212);
    plate(2, [0, 2.321, 0], 2.351, 0.213, 0.763, 0.123);
    for (const s of both) {
      tower(
        2,
        [s * 0.959, 0, 0],
        [
          [0.083, 0.214],
          [0.288, 0.188],
          [0.363, 0.127],
          [2.268, 0.129],
        ],
        8,
        1.283,
      );
      for (const h of [0.241, 2.041]) box(1, [s * 0.962, h, 0], [0.289, 0.163, 0.339], 1.46);
      box(3, [s * 0.958, 1.139, 0.126], [0.058, 1.558, 0.046], 1.631);
    }
  },
);
make('spiked_drum', 'A revolving barrel studded with alternating rows of iron studs', ({ tower }) => {
  tower(
    2,
    O,
    [
      [-1.047, 0.429],
      [1.047, 0.429],
    ],
    12,
    1.458,
    axle,
  );
  for (const x of [-1.003, -0.517, 0, 0.517, 1.003])
    tower(
      1,
      [x, 0, 0],
      [
        [-0.04, 0.462],
        [0.04, 0.46],
      ],
      10,
      1.237,
      axle,
    );
  for (let j = 0; j < 4; j++)
    circle(
      8,
      (a) =>
        tower(
          0,
          [-0.769 + j * 0.509, 0, 0],
          [
            [0.411, 0.113],
            [0.691, 0.01],
          ],
          6,
          1.338,
          (p) => yz(a, p),
        ),
      j * 0.3927,
    );
});
make('dart_head', 'A brass launcher carved as a stone serpent with two fangs', ({ tower, box, plate }) => {
  plate(2, [0, 0.128, 0], 0.887, 0.277, 0.871, 0.109, 1.263);
  tower(
    0,
    O,
    [
      [0.163, 0.321],
      [0.739, 0.318],
      [1.217, 0.436],
      [1.485, 0.209],
    ],
    6,
    1.22,
  );
  plate(2, [0, 1.298, 0.284], 0.797, 0.524, 0.652, 0.127, 1.234);
  tower(
    1,
    [0, 1.207, 0.558],
    [
      [0, 0.224],
      [0.099, 0.231],
    ],
    10,
    1.137,
    front,
  );
  tower(
    2,
    [0, 1.207, 0.646],
    [
      [0, 0.134],
      [0.039, 0.136],
    ],
    10,
    1.118,
    front,
  );
  for (const s of both) {
    box(3, [s * 0.218, 1.462, 0.611], [0.189, 0.071, 0.039], 1.864, (p) => xy(s * 0.196, p));
    tower(
      0,
      [0.253 * s, 0, 0.479],
      [
        [0.697, 0.013],
        [1.053, 0.081],
      ],
      6,
      1.613,
    );
  }
});
make('stinger_dart', 'A short finned projectile pointing along local positive Z', ({ tower, box }) => {
  tower(
    1,
    O,
    [
      [-0.341, 0.039],
      [0.189, 0.039],
    ],
    7,
    1.321,
    front,
  );
  tower(
    3,
    O,
    [
      [0.097, 0.089],
      [0.316, 0.009],
    ],
    6,
    1.461,
    front,
  );
  for (const s of both) box(0, O, [0.042, 0.214, 0.109], 1.429, (p) => xy(s * 0.741, [p[0], p[1], p[2] - 0.301]));
});
make('laser_cross', 'Four warning lenses mounted on a rotating drone turret', ({ box, tower }) => {
  tower(
    2,
    O,
    [
      [-0.057, 0.283],
      [0.141, 0.323],
      [0.359, 0.243],
      [0.434, 0.164],
    ],
    8,
    1.287,
  );
  tower(
    3,
    O,
    [
      [0.36, 0.158],
      [0.448, 0.112],
    ],
    10,
    1.721,
  );
  circle(4, (a) => {
    const at = (p) => yaw(a, front(p));
    tower(
      0,
      [0, 0.199, 0],
      [
        [0.23, 0.116],
        [0.436, 0.141],
      ],
      8,
      1.163,
      at,
    );
    tower(
      3,
      [0, 0.199, 0],
      [
        [0.417, 0.138],
        [0.493, 0.096],
      ],
      8,
      1.638,
      at,
    );
  });
});
make('coil_pair', 'Paired ceramic insulators and stepped electrode terminals', ({ tower, box }) => {
  for (const s of both) {
    const p = [s * 0.996, 0, 0];
    tower(
      2,
      p,
      [
        [0, 0.379],
        [0.124, 0.336],
        [0.297, 0.194],
        [1.438, 0.137],
      ],
      10,
      1.321,
    );
    for (let j = 0; j < 5; j++)
      tower(
        j % 2 ? 1 : 0,
        [s * 0.996, 0.417 + j * 0.19, 0],
        [
          [0, 0.234],
          [0.094, 0.241],
        ],
        10,
        1.336,
      );
    tower(
      3,
      p,
      [
        [1.249, 0.113],
        [1.377, 0.25],
        [1.586, 0.198],
        [1.719, 0.061],
      ],
      8,
      1.573,
    );
    box(1, [s * 0.996, 0.147, 0], [0.677, 0.164, 0.647], 1.232);
  }
});
make('open_valve', 'Recessed release valve with six bronze bars and a red actuator', ({ tower, box }) => {
  tower(
    2,
    O,
    [
      [0, 0.923],
      [0.177, 0.889],
      [0.297, 0.743],
    ],
    12,
    1.483,
  );
  tower(
    1,
    O,
    [
      [0.231, 0.818],
      [0.334, 0.729],
    ],
    12,
  );
  tower(
    2,
    O,
    [
      [0.294, 0.669],
      [0.351, 0.666],
    ],
    16,
    1.104,
  );
  for (let j = -2; j <= 2; j++) {
    const x = 0.204 * j;
    box(3, [x, 0.352, 0], [0.119, 0.033, 1.06 - x * x], 1.43);
  }
  circle(8, (a) =>
    tower(
      0,
      [0.794 * cos(a), 0.211, 0.794 * sin(a)],
      [
        [0, 0.069],
        [0.119, 0.071],
      ],
      7,
      1.288,
    ),
  );
});
make('frost_pillar', 'A faceted blue ice spire leaning outward from its base', ({ tower, rod }) => {
  tower(
    3,
    O,
    [
      [0, 0.242],
      [0.947, 0.157],
      [1.277, 0.026],
    ],
    6,
    1.216,
    (p) => xy(-0.257, p),
  );
  tower(
    0,
    [0.134, 0, 0.006],
    [
      [0, 0.117],
      [0.441, 0.128],
      [0.739, 0.009],
    ],
    6,
    1.342,
    (p) => xy(-0.621, p),
  );
  rod(2, [-0.262, 0.012, 0.021], [0.289, 0.027, 0.157], 0.117, 0.1, 1.21);
  rod(0, [0.156, 0.162, 0], [0.521, 0.539, 0.024], 0.063, 0.057, 1.25);
});
make('chomper', 'A circular steel jaw with a line of alternating triangular teeth', ({ tower, box, rod }) => {
  circle(12, (a, i) => {
    const z = 0.559 * sin(a),
      x = 0.756 * cos(a);
    rod(2, [x, 0, z], [0.756 * cos(a + PI / 6), 0, 0.559 * sin(a + PI / 6)], 0.17, 0.142, 1.299);
    tower(
      i % 2 ? 0 : 3,
      [x, 0, z],
      [
        [0.046, 0.114],
        [0.302, 0.008],
      ],
      5,
      1.332,
    );
  });
  tower(
    1,
    O,
    [
      [-0.087, 0.637, 0.473],
      [0.039, 0.647, 0.478],
    ],
    12,
    1.279,
  );
  box(2, [0, 0.011, 0], [0.489, 0.118, 0.381], 1.386);
});
make('fire_nozzle', 'Rotary flame head with a two-stage horn and riveted tank', ({ tower, box }) => {
  tower(
    2,
    O,
    [
      [0, 0.251],
      [0.224, 0.293],
      [0.487, 0.224],
      [0.561, 0.107],
    ],
    10,
    1.422,
  );
  tower(
    0,
    [0, 0.337, 0],
    [
      [0.13, 0.149],
      [0.319, 0.097],
      [0.559, 0.199],
    ],
    9,
    1.37,
    front,
  );
  tower(
    1,
    [0, 0.337, 0],
    [
      [0.483, 0.18],
      [0.584, 0.244],
    ],
    9,
    1.464,
    front,
  );
  tower(
    3,
    [0, 0.337, 0],
    [
      [0.577, 0.182],
      [0.611, 0.174],
    ],
    9,
    1.923,
    front,
  );
  for (const s of both) box(1, [s * 0.23, 0.224, 0.036], [0.121, 0.164, 0.143], 1.271);
});
make('horseshoe', 'A U-shaped electromagnet with ceramic poles and amber indicators', ({ box, rod, tower }) => {
  for (const s of both) {
    box(1, [s * 0.401, 0.479, 0], [0.278, 0.658, 0.301], 1.324);
    box(0, [s * 0.401, 0.876, 0], [0.276, 0.188, 0.296], 1.359);
    box(3, [s * 0.401, 0.973, 0], [0.231, 0.047, 0.224], 1.762);
  }
  for (let j = 0; j < 10; j++) {
    const p = (n) => [0.401 * cos((n * PI) / 10), 0.241 - 0.398 * sin((n * PI) / 10), 0];
    rod(1, p(j), p(j + 1), 0.275, 0.27, 1.361);
  }
  tower(
    2,
    [0, -0.126, 0],
    [
      [0, 0.321],
      [0.238, 0.242],
    ],
    10,
    1.231,
  );
});
make('lodestone', 'Octagonal chunk of iron with a bronze band and grooves', ({ tower, box }) => {
  tower(
    2,
    O,
    [
      [-0.417, 0.226],
      [-0.231, 0.437],
      [0.237, 0.451],
      [0.458, 0.246],
    ],
    8,
    1.526,
  );
  tower(
    1,
    O,
    [
      [-0.083, 0.491],
      [0.087, 0.501],
    ],
    8,
    1.354,
  );
  circle(4, (a) => box(3, yaw(a, [0, 0, 0.447]), [0.156, 0.142, 0.107], 1.473, (p) => yaw(a, xy(0.783, p))));
});
