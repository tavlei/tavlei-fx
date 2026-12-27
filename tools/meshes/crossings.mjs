// Transport dioramas. Vehicles have a pivot on the axle or waterline.
// node tools/meshes/crossings.mjs [--check]
import { both, circle, xy, yaw, yz, front } from './workshop.mjs';
import { building } from './building.mjs';
import { add, tau, all } from './solids.mjs';
const craft = building(import.meta.url, 'trip_');
const { PI, sin: S, cos: C } = Math,
  O = [0, 0, 0],
  pt = (a, r, y = 0) => [r * C(a), y, r * S(a)],
  pos = (a, r, z = 0) => [r * C(a), r * S(a), z];

function monument(key, desc, build) {
  craft(key, desc, (p) => {
    const { floor, deck, coin, r, drum, b, tower, fin, light } = p;
    const wheel = (x, y, R = 0.125, z = 0.274) => {
      for (const s of both) {
        coin(2, x, y, s * z, R, 0.089, 10);
        coin(0, x, y, s * (z + 0.052), R * 0.489, 0.047, 7);
      }
    };
    const road = (c = 2) => {
      deck(3.112, 1.759, c);
      for (const s of both) b(0, [0, 0.224, s * 0.379 + 0.327], [3.054, 0.028, 0.051], 1.313);
      all(8, (i) => b(3, [-1.254 + i * 0.353, 0.223, 0.811], [0.181, 0.031, 0.046], 1.346));
    };
    const rail = () => {
      deck(3.112, 1.969, 2);
      all(13, (i) => b(1, [-1.414 + i * 0.236, 0.234, 0.394], [0.126, 0.074, 0.732], 1.312));
      for (const s of both) b(0, [0, 0.284, 0.394 + s * 0.198], [3.051, 0.048, 0.063], 1.288);
    };
    const bay = () => {
      deck(3.013, 1.974, 1);
      all(12, (i) => {
        const a = i * 2.391;
        b(0, [1.311 * C(a), 0.213, 0.294 + 0.493 * S(a)], [0.165 + 0.07 * C(i), 0.016, 0.031], 1.452);
      });
    };
    const hull = (w = 1.34, c = 1) => {
      tower(
        c,
        O,
        [
          [-0.119, w * 0.374, 0.173],
          [0.136, w * 0.487, 0.269],
          [0.219, w * 0.511, 0.292],
        ],
        8,
        1.338,
      );
      floor(0, 0.219, 0, w, 0.057, 0.512, 0);
    };
    const pine = (x, y, z, h) => {
      drum(2, x, y, z, 0.041, h * 0.78, 7);
      for (const a of [0.257, 0.467, 0.66]) fin(x, y + h * a, z, h * (0.371 - 0.24 * a), h * 0.49, 1, 7);
    };
    const block = (x, z, w, h, c = 0) => {
      floor(x, 0.206, z, w, h, 0.494, c);
      floor(x, 0.204 + h, z, w + 0.041, 0.071, 0.566, 2);
      for (let i = 0.442; i < h + 0.023; i += 0.319) light(x, i, z + 0.248, w * 0.423, 0.148);
    };
    const bollard = (x, z, h = 0.434) => {
      drum(2, x, 0.174, z, 0.074, h, 7);
      drum(0, x, h + 0.149, z, 0.091, 0.049, 7);
    };
    const cloud = (x, y, z, R) => {
      for (const i of [-1, 0, 1])
        tower(
          0,
          [x + R * i * 0.659, y, z],
          [
            [-R * 0.18, R * 0.371],
            [0, R * 0.716],
            [R * (i ? 0.594 : 0.832), 0.031],
          ],
          8,
          1.393,
        );
    };
    build({ ...p, road, rail, bay, hull, wheel, pine, block, bollard, cloud });
  });
}
monument(
  'hill_tram',
  'A single-car tram glides past a station clock on a red tiled platform.',
  ({ r, roof, floor, coin, pole, rail, block }) => {
    rail();
    block(-0.91, -0.37, 0.869, 1.268);
    floor(-0.226, 1.478, -0.361, 2.169, 0.118, 0.81, 1);
    pole(0.714, 0.196, -0.392, 1.243, 0.058);
    roof(1, [-0.927, 1.537, -0.37], 0.563, 0.405, 0.439, 0.032, 1.393);
    coin(2, -0.891, 1.284, -0.032, 0.232, 0.119);
    coin(3, -0.891, 1.284, 0.043, 0.192, 0.058);
    r(2, [-0.891, 1.284, 0.087], [-0.891, 1.419, 0.087], 0.032);
  },
);
monument('hill_tram_joint', 'Moving detail for the hill tram', ({ r, floor, light, wheel }) => {
  for (const s of both) wheel(0.37 * s, 0.04, 0.114, 0.183);
  floor(0, 0.031, 0, 1.219, 0.587, 0.492, 1);
  floor(0, 0.18, 0, 1.167, 0.39, 0.511, 0);
  for (const x of [-0.383, -0.126, 0.126, 0.383]) light(x, 0.396, 0.253, 0.15, 0.184);
  floor(0, 0.602, 0, 1.256, 0.077, 0.541, 2);
  for (const s of both) r(2, [s * 0.233, 0.658, 0], [0, 0.93, 0], 0.033);
});
monument(
  'forest_express',
  'A forest engine shuttles between an evergreen stand and a red signal light.',
  ({ coin, pole, rail, pine }) => {
    rail();
    for (const [x, h] of [
      [-1.212, 1.213],
      [-0.872, 1.831],
      [-0.318, 1.338],
      [0.191, 0.947],
      [0.671, 1.413],
    ])
      pine(x, 0.176, -0.362, h);
    pole(1.133, 0.202, -0.143, 1.553, 0.049);
    coin(2, 1.133, 1.536, -0.101, 0.198, 0.132);
    coin(3, 1.133, 1.536, -0.011, 0.118, 0.073);
  },
);
monument(
  'forest_express_joint',
  'Moving detail for the forest express',
  ({ tower, floor, light, drum, wheel }) => {
    for (const x of [-0.362, -0.016, 0.316]) wheel(x, 0, 0.153, 0.219);
    floor(0, 0.107, 0, 1.234, 0.119, 0.558, 2);
    tower(
      1,
      [0.152, 0.429, 0],
      [
        [-0.414, 0.241],
        [0.368, 0.241],
      ],
      10,
      1.363,
      (q) => xy(PI / 2, q),
    );
    floor(-0.343, 0.193, 0, 0.437, 0.662, 0.484);
    light(-0.355, 0.603, 0.247, 0.219, 0.261);
    floor(-0.347, 0.832, 0, 0.578, 0.093, 0.573, 1);
    drum(2, 0.297, 0.626, 0, 0.079, 0.243);
    drum(3, 0.293, 0.812, 0, 0.107, 0.089);
  },
);
monument(
  'harbor_bus',
  'A bright commuter bus passes three high-rise buildings and a covered stop.',
  ({ floor, pole, road, block }) => {
    road();
    for (const [x, w, h] of [
      [-0.962, 0.71, 1.124],
      [-0.247, 0.598, 1.957],
      [0.361, 0.539, 1.389],
    ])
      block(x, -0.439, w, h);
    for (const x of [0.843, 1.332]) pole(x, 0.206, -0.312, 0.94, 0.038);
    floor(1.074, 1.158, -0.324, 0.714, 0.077, 0.54, 1);
  },
);
monument('harbor_bus_joint', 'Moving detail for the harbor bus', ({ b, floor, light, wheel }) => {
  floor(0, 0, 0, 1.292, 0.584, 0.521, 1);
  for (const s of both) wheel(s * 0.433, 0.018, 0.146, 0.279);
  for (const x of [-0.431, -0.143, 0.143, 0.431]) light(x, 0.376, 0.262, 0.198, 0.207);
  floor(0, 0.572, 0, 1.192, 0.061, 0.533, 0);
  b(0, [0, 0.179, 0.266], [1.163, 0.054, 0.051], 1.459);
});
monument(
  'snow_rescue',
  'A gold plough clears the road beneath a pair of snowy peaks.',
  ({ fin, road, bollard }) => {
    road(0);
    for (const [x, h, R] of [
      [-0.939, 0.896, 0.543],
      [-0.372, 1.667, 0.723],
      [0.587, 1.261, 0.661],
    ]) {
      fin(x, 0.216, -0.408, R, h, 1, 6);
      fin(x, 0.222 + h * 0.603, -0.408, R * 0.421, h * 0.405, 0, 6);
    }
    for (const s of both) bollard(1.351 * s, -0.281, 0.673);
  },
);
monument('snow_rescue_joint', 'Moving detail for the snow rescue', ({ b, floor, light, drum, wheel }) => {
  for (const x of [-0.359, -0.104, 0.159]) wheel(x, 0, 0.131, 0.258);
  floor(-0.063, 0.018, 0, 0.952, 0.308, 0.567, 1);
  floor(-0.179, 0.281, 0, 0.592, 0.389, 0.468, 0);
  light(-0.18, 0.483, 0.239, 0.312, 0.196);
  floor(-0.171, 0.669, 0, 0.644, 0.076, 0.534, 2);
  drum(3, -0.193, 0.751, 0, 0.069, 0.088);
  b(3, [0.514, 0.101, 0], [0.115, 0.46, 0.812], 1.434, (q) => xy(-0.298, q));
});
monument(
  'orchard_cart',
  'A two-wheel fruit cart rolls below the bright crop in an orchard.',
  ({ dome, drum, road }) => {
    road();
    for (const x of [-0.961, 0.0, 0.97]) {
      drum(2, x, 0.214, -0.429, 0.122, 0.864);
      dome(x, 0.728, -0.429, 0.524, 0.836 + 0.314 * C(3 * x));
      for (const t of [-0.31, 0.09, 0.32]) drum(3, x + t, 1.091 + 0.212 * S(8 * t), -0.021, 0.077, 0.098, 7);
    }
  },
);
monument('orchard_cart_joint', 'Moving detail for the orchard cart', ({ b, r, floor, dome, wheel }) => {
  wheel(-0.126, 0, 0.231, 0.281);
  floor(-0.081, 0.034, 0, 0.949, 0.368, 0.568, 2);
  for (const y of [0.102, 0.264]) b(0, [-0.079, y, 0.294], [0.931, 0.061, 0.05], 1.298);
  for (const x of [-0.389, -0.073, 0.236]) dome(x, 0.401, 0, 0.164, 0.248, 3);
  for (const s of both) r(2, [0.228, 0.175, 0.223 * s], [0.698, -0.116, 0.194 * s], 0.074);
});
monument(
  'race_pit',
  'A small race car runs through a start gate below a checkered sign.',
  ({ b, floor, coin, drum, pole, road }) => {
    road();
    for (const s of both) {
      pole(0.965 * s, 0.231, -0.377, 0.931, 0.114);
      for (const z of [0, 1, 2]) drum(1, 0.965 * s, 0.433 + z * 0.271, -0.377, 0.129, 0.092);
    }
    floor(0, 1.166, -0.328, 2.386, 0.549, 0.414, 2);
    for (let j = 0; j < 2; j++)
      all(10, (i) =>
        b((i + j) % 2 ? 0 : 2, [-0.957 + i * 0.213, 1.327 + 0.219 * j, -0.086], [0.211, 0.217, 0.041], 1.36),
      );
    for (const x of [-0.313, 0, 0.313]) coin(3, x, 1.824, -0.286, 0.083, 0.143);
  },
);
monument('race_pit_joint', 'Moving detail for the race pit', ({ r, floor, coin, dome, wheel }) => {
  for (const s of both) wheel(s * 0.361, 0.028, 0.163, 0.293);
  floor(0, 0.029, 0, 1.314, 0.178, 0.498, 1);
  dome(-0.148, 0.156, 0, 0.287, 0.239, 2);
  r(0, [-0.497, 0.123, 0], [-0.633, 0.359, 0], 0.064);
  floor(-0.594, 0.311, 0, 0.198, 0.083, 0.686, 2);
  coin(3, 0.026, 0.102, 0.241, 0.073, 0.067);
});
monument(
  'canal_metro',
  'An elevated monorail crosses a canal with a line of lights reflected in the water.',
  ({ b, floor, pole, bay, block }) => {
    bay();
    for (const s of both) {
      pole(1.162 * s, 0.212, 0, 0.914, 0.096);
      b(1, [1.162 * s, 0.226, 0], [0.476, 0.191, 0.744], 1.24);
    }
    floor(0, 1.07, 0, 3.112, 0.138, 0.522, 2);
    b(3, [0, 1.143, 0.258], [2.923, 0.042, 0.047], 1.477);
    block(-0.772, -0.572, 0.47, 1.401, 1);
    block(-0.224, -0.572, 0.581, 2.142, 2);
    block(0.413, -0.572, 0.479, 1.693);
  },
);
monument('canal_metro_joint', 'Moving detail for the canal metro', ({ b, floor }) => {
  floor(0, -0.016, 0, 1.356, 0.411, 0.471, 0);
  b(2, [0, 0.194, 0.228], [1.272, 0.193, 0.051], 1.243);
  for (const x of [-0.473, -0.235, 0, 0.221, 0.466]) b(3, [x, 0.205, 0.259], [0.166, 0.111, 0.021], 1.578);
  b(1, [0, 0.033, 0.232], [1.195, 0.052, 0.046], 1.384);
});
monument(
  'dune_buggy',
  'A roll-cage buggy bounces alongside a pair of eroded stone mesas.',
  ({ tower, drum, road, bollard }) => {
    road(0);
    for (const [x, h] of [
      [-0.926, 1.336],
      [-0.461, 0.826],
      [0.271, 0.677],
      [0.931, 1.831],
    ]) {
      tower(
        1,
        [x, 0.205, -0.417],
        [
          [0, 0.514],
          [0.271, 0.422],
          [h * 0.791, 0.269],
          [h, 0.287],
        ],
        7,
        1.282,
      );
      drum(0, x, 0.204 + h, -0.418, 0.31, 0.082, 7);
      drum(2, x, 0.138 + h, -0.419, 0.293, 0.071, 7);
    }
    bollard(0.156, -0.139, 0.682);
  },
);
monument('dune_buggy_joint', 'Moving detail for the dune buggy', ({ b, r, floor, light, wheel }) => {
  for (const s of both) {
    wheel(0.393 * s, 0, 0.196, 0.277);
    r(2, [s * 0.328, 0.176, 0], [s * 0.167, 0.538, 0], 0.062);
  }
  floor(0, 0.078, 0, 1.203, 0.208, 0.533, 1);
  floor(0, 0.482, 0, 0.459, 0.073, 0.451, 2);
  light(-0.014, 0.363, 0.137, 0.178, 0.112);
  r(2, [-0.464, 0.236, 0], [-0.62, 0.774, 0], 0.031);
  b(3, [-0.592, 0.711, 0], [0.192, 0.083, 0.031], 1.636);
});
monument(
  'pearl_junk',
  'A junk rocks at its mooring below a broad eaved pearl house.',
  ({ roof, light, bay, block, bollard }) => {
    bay();
    block(-0.856, -0.493, 0.824, 1.024);
    roof(1, [-0.854, 1.237, -0.488], 0.629, 0.42, 0.403, 0.33, 1.251);
    roof(1, [-0.854, 1.549, -0.488], 0.477, 0.34, 0.338, 0.123, 1.255);
    for (const x of [-1.211, -0.454]) bollard(x, -0.108);
    light(-0.864, 0.811, -0.22, 0.313, 0.27);
  },
);
monument('pearl_junk_joint', 'Moving detail for the pearl junk', ({ b, r, floor, pole, hull }) => {
  hull(1.588, 2);
  floor(-0.387, 0.241, 0, 0.515, 0.341, 0.422, 0);
  floor(-0.376, 0.56, 0, 0.572, 0.07, 0.471, 1);
  pole(0.165, 0.234, 0, 1.457, 0.036, 2);
  all(7, (i) => {
    const w = 0.982 - i * 0.062;
    b(1, [0.11 + i * 0.027, 0.616 + i * 0.144, 0], [w, 0.147, 0.056], 1.472);
    b(0, [0.11 + i * 0.027, 0.681 + i * 0.144, 0.028], [w + 0.034, 0.029, 0.04], 1.344);
  });
  r(3, [0.158, 1.597, 0], [0.492, 1.733, 0], 0.076);
});
monument(
  'reef_sub',
  'A riveted yellow submersible surfaces along a branching coral ledge.',
  ({ tower, r, dome, bay }) => {
    bay();
    for (const [x, h] of [
      [-1, 0.766],
      [-0.673, 1.365],
      [1, 0.964],
      [0.724, 0.485],
    ]) {
      tower(
        2,
        [x, 0.215, -0.551],
        [
          [0, 0.462],
          [h, 0.112],
        ],
        6,
        1.289,
      );
      for (const s of both) {
        r(1, [x, 0.19 + h * 0.6, -0.423], [x + s * 0.26, h + 0.246, -0.43], 0.102);
        r(1, [x + s * 0.26, h + 0.212, -0.43], [x + s * 0.29, h + 0.463, -0.43], 0.078);
        dome(x + s * 0.29, h + 0.462, -0.43, 0.082, 0.096, 3);
      }
    }
  },
);
monument('reef_sub_joint', 'Moving detail for the reef sub', ({ b, tower, r, floor, coin, drum }) => {
  tower(
    1,
    O,
    [
      [-0.292, 0.436, 0.17],
      [0, 0.793, 0.314],
      [0.193, 0.687, 0.288],
      [0.299, 0.416, 0.156],
    ],
    12,
    1.36,
  );
  for (const x of [-0.362, 0, 0.362]) {
    coin(2, x, 0.046, 0.285, 0.139, 0.093);
    coin(3, x, 0.046, 0.332, 0.086, 0.043);
  }
  floor(0, 0.236, 0, 0.48, 0.21, 0.316, 0);
  drum(2, 0.068, 0.428, 0, 0.051, 0.375);
  r(2, [0.064, 0.785, 0], [0.265, 0.785, 0], 0.098);
  b(0, [-0.696, 0.002, 0], [0.202, 0.612, 0.078], 1.236);
});
monument(
  'river_paddle',
  'The red paddle of a twin stack packet boat turns under a white railing.',
  ({ tower, floor, light, drum, bay }) => {
    bay();
    tower(
      2,
      [0.069, 0.29, 0],
      [
        [-0.119, 1.05, 0.344],
        [0.25, 1.31, 0.51],
      ],
      10,
      1.324,
    );
    for (const y of [0.532, 0.864, 1.19]) floor(0, y, 0, 3 - y, 0.096, 1.04 - y * 0.196, 0);
    for (const y of [0.59, 0.937]) {
      floor(0, y, 0, 1.945 - y * 0.434, 0.27, 0.627, 1);
      for (const x of [-0.588, -0.294, 0, 0.294, 0.588]) light(x, y + 0.132, 0.321, 0.129, 0.148);
    }
    for (const s of both) {
      drum(2, s * 0.396, 1.26, 0, 0.116, 0.689);
      drum(1, s * 0.396, 1.83, 0, 0.14, 0.124);
      drum(0, s * 0.396, 1.941, 0, 0.151, 0.037);
    }
    floor(0, 1.246, 0, 0.504, 0.326, 0.562);
    light(0, 1.409, 0.299, 0.317, 0.187);
  },
);
monument('river_paddle_joint', 'Moving detail for the river paddle', ({ r, coin, loop }) => {
  loop(1, 0, 0, 0.103, 0.362, 12, 0.058);
  circle(10, (a) => {
    r(1, O, pos(a, 0.418), 0.052);
    r(0, pos(a, 0.385, -0.056), pos(a, 0.385, 0.187), 0.071);
  });
  coin(2, 0, 0, 0.092, 0.108, 0.23);
});
monument(
  'harbor_tug',
  'A tire-fender tug shuttles along stacks of containers on a quay.',
  ({ b, floor, pole, bay }) => {
    bay();
    floor(0, 0.206, -0.612, 2.83, 0.356, 0.621, 2);
    for (let j = 0; j < 3; j++)
      all([2, 3, 1][j], (i) => {
        floor((j - 1) * 0.89, 0.561 + i * 0.361, -0.591, 0.877, 0.347, 0.493, (i + j) % 3);
        all(5, (k) =>
          b(2, [(j - 1) * 0.89 + (k - 2) * 0.145, 0.743 + i * 0.362, -0.344], [0.031, 0.269, 0.027], 1.114),
        );
      });
    pole(0.909, 0.54, -0.361, 1.327, 0.052, 0);
  },
);
monument('harbor_tug_joint', 'Moving detail for the harbor tug', ({ floor, light, loop, drum, hull }) => {
  hull(1.368);
  for (let x of [-0.401, 0, 0.401]) loop(2, x, 0.109, 0.286, 0.12, 8, 0.065);
  floor(0.136, 0.231, 0, 0.521, 0.439, 0.426, 0);
  light(0.136, 0.525, 0.22, 0.297, 0.118);
  floor(0.128, 0.659, 0, 0.598, 0.056, 0.488, 1);
  drum(2, -0.242, 0.27, 0, 0.091, 0.604);
  drum(0, -0.242, 0.793, 0, 0.109, 0.064);
});
monument(
  'port_lock',
  'A canal lock lifts a narrowboat and its water surface between depth gauges.',
  ({ b, floor, pole, bay, block, bollard }) => {
    bay();
    for (const s of both) {
      block(1.167 * s, -0.173, 0.508, 1.101, 0);
      floor(1.167 * s, 0.206, 0.195, 0.535, 1.117, 0.526, 0);
      all(7, (i) => b(i % 2 ? 1 : 2, [1.164 * s, 0.38 + i * 0.131, 0.466], [0.264, 0.069, 0.044], 1.229));
      bollard(1.158 * s, 0.597);
      pole(s * 1.157, 1.301, -0.191, 0.515, 0.071);
    }
    floor(0, 0.202, -0.669, 2.17, 0.902, 0.363, 2);
  },
);
monument('port_lock_joint', 'Moving detail for the port lock', ({ b, floor, light, hull }) => {
  floor(0, -0.048, 0, 1.793, 0.177, 1.088, 1);
  hull(1.541, 2);
  floor(-0.038, 0.268, 0, 1.237, 0.327, 0.389, 1);
  for (let x of [-0.481, -0.18, 0.121, 0.422]) light(x, 0.448, 0.207, 0.157, 0.131);
  floor(0, 0.567, 0, 1.329, 0.087, 0.477, 0);
  b(0, [0.077, 0.125, 0.39], [0.844, 0.034, 0.057], 1.42);
});
monument(
  'islet_skiff',
  'An outrigger skiff swings at anchor with a leaning palm and a stone marker.',
  ({ tower, r, dome, pole, bay }) => {
    bay();
    tower(
      0,
      [-0.746, 0.192, -0.348],
      [
        [0, 0.752, 0.55],
        [0.195, 0.523, 0.377],
      ],
      9,
      1.41,
    );
    r(2, [-0.771, 0.361, -0.358], [-0.537, 1.746, -0.322], 0.141);
    circle(8, (a) => {
      r(1, [-0.549, 1.716, -0.322], add([-0.549, 1.716, -0.322], pt(a, 0.488, 0.121)), 0.197, 0.09);
      r(
        1,
        add([-0.549, 1.716, -0.322], pt(a, 0.454, 0.119)),
        add([-0.549, 1.716, -0.322], pt(a, 0.77, -0.098)),
        0.176,
        0.09,
      );
    });
    pole(-1.076, 0.375, -0.28, 0.721, 0.117);
    dome(-1.076, 1.08, -0.28, 0.142, 0.174, 3);
  },
);
monument('islet_skiff_joint', 'Moving detail for the islet skiff', ({ b, tower, r, hull }) => {
  hull(1.338, 1);
  for (let x of [-0.364, 0.364]) r(2, [x, 0.317, -0.21], [x, 0.119, 0.495], 0.055);
  tower(
    0,
    [0, 0, 0.478],
    [
      [0, 0.431, 0.044],
      [0.114, 0.566, 0.098],
    ],
    7,
    1.34,
  );
  r(2, [-0.041, 0.246, 0], [-0.056, 1.427, 0], 0.046);
  for (let i = 0; i < 8; i++)
    b(0, [0.241 - i * 0.033, 0.467 + i * 0.122, 0], [0.561 - i * 0.067, 0.132, 0.053], 1.432);
  r(1, [-0.034, 0.331, 0], [-0.471, 1.204, 0], 0.105);
});
monument(
  'canal_gondola',
  'A high-prowed gondola slips past a canal palace with striped posts.',
  ({ roof, light, hall, gate, drum, bay }) => {
    bay();
    for (let x of [-0.799, 0, 0.799]) {
      hall(x, 0.21, -0.419, 0.813, 1.554, 0.697);
      gate(x, 0.219, -0.043, 0.446, 0.723);
      for (let s of both) {
        light(x + s * 0.159, 1.392, -0.041, 0.137, 0.321);
      }
      roof(1, [x, 1.794, -0.418], 0.478, 0.414, 0.281, 0.169, 1.211);
    }
    for (let s of both) all(7, (i) => drum(i % 2 ? 1 : 0, s * 1.279, 0.212 + i * 0.134, 0.123, 0.062, 0.132, 8));
  },
);
monument('canal_gondola_joint', 'Moving detail for the canal gondola', ({ r, floor, hull }) => {
  hull(1.197, 2);
  for (let s of both) {
    r(2, [s * 0.465, 0.041, 0], [s * 0.804, 0.464, 0], 0.121);
    r(0, [s * 0.712, 0.347, 0], [s * 0.807, 0.529, 0], 0.067);
  }
  floor(-0.186, 0.248, 0, 0.413, 0.151, 0.41, 1);
  r(0, [-0.541, 0.762, 0], [0.287, 0.001, 0.338], 0.049);
  r(1, [0.294, 0.003, 0.331], [0.376, -0.117, 0.378], 0.096);
});
monument(
  'kayak_race',
  'A pair of paddlers weave under a suspended slalom gate.',
  ({ b, r, drum, pole, bay, pine }) => {
    bay();
    for (const s of both) {
      pole(s * 1.345, 0.211, -0.215, 1.475, 0.063);
      for (let j = 0; j < 6; j++) drum(j % 2 ? 1 : 0, s * 0.79, 0.807 + j * 0.156, -0.171, 0.047, 0.155);
      pine(s * 1.031, 0.24, -0.64, s === 1 ? 1.714 : 1.284);
    }
    r(2, [-1.38, 1.69, -0.219], [1.38, 1.69, -0.219], 0.086);
    b(3, [0, 1.667, -0.177], [0.548, 0.199, 0.078], 1.6);
  },
);
monument('kayak_race_joint', 'Moving detail for the kayak race', ({ b, tower, r, floor, dome }) => {
  tower(
    1,
    O,
    [
      [-0.101, 0.519, 0.097],
      [0.116, 0.859, 0.198],
      [0.158, 0.438, 0.144],
    ],
    8,
    1.474,
  );
  for (const s of both) {
    floor(s * 0.243, 0.137, 0, 0.215, 0.241, 0.23, 2);
    dome(s * 0.243, 0.373, 0, 0.133, 0.166, 0);
    r(0, [s * 0.246, 0.248, -0.443], [s * 0.246, 0.293, 0.465], 0.044);
    b(3, [s * 0.246, 0.25, 0.485], [0.129, 0.051, 0.255], 1.466);
  }
});
monument(
  'medevac_pad',
  'A rescue helicopter runs up its three blades on the roof of a rural clinic.',
  ({ b, tower, r, deck, coin, light, hall, gate, drum, pole }) => {
    deck(2.531, 1.856, 0);
    hall(0, 0.201, 0, 2.07, 0.708, 1.419, 0);
    for (let i of [-0.708, -0.378, 0.378, 0.708]) light(i, 0.513, 0.718, 0.187, 0.263);
    gate(0, 0.222, 0.71, 0.431, 0.52);
    drum(2, 0, 0.933, 0, 0.736, 0.07);
    for (let s of both) b(0, [s * 0.181, 1.01, 0], [0.126, 0.022, 0.573], 1.316);
    b(0, [0, 1.01, 0], [0.37, 0.022, 0.119], 1.316);
    pole(-1.049, 0.967, -0.546, 0.517, 0.056, 1);
    {
      const O = [0, 1.463, 0];
      tower(
        1,
        O,
        [
          [-0.238, 0.381, 0.176],
          [0.04, 0.594, 0.333],
          [0.281, 0.311, 0.173],
        ],
        10,
        1.288,
      );
      b(0, [0.123, 1.539, 0.289], [0.451, 0.229, 0.047], 1.351);
      r(2, [-0.3, 1.394, 0], [-1.061, 1.661, 0], 0.124);
      coin(0, -1.035, 1.677, 0, 0.165, 0.077, 8);
      drum(2, 0, 1.599, 0, 0.062, 0.312);
      for (let s of both) {
        b(2, [0, 1.101, s * 0.209], [0.917, 0.047, 0.05], 1.354);
        r(2, [0, 1.105, 0.218 * s], [0, 1.3, 0], 0.057);
      }
    }
  },
);
monument('medevac_pad_joint', 'Moving detail for the medevac pad', ({ r, drum }) => {
  drum(0, 0, -0.037, 0, 0.142, 0.076);
  circle(3, (a) => {
    r(2, O, pt(a, 1.029), 0.109, 0.034);
    r(3, pt(a, 0.897), pt(a, 1.035), 0.123, 0.046);
  });
});
monument(
  'twin_lift',
  'Fan blades tilt as the loading bay tests a twin lift plane.',
  ({ tower, r, floor, light, drum, road, wheel, block }) => {
    road();
    for (let x of [-0.832, 0.832]) block(x, -0.528, 0.543, 0.503, 2);
    tower(
      1,
      [0, 0.857, 0.237],
      [
        [-0.257, 0.314, 0.511],
        [0.066, 0.447, 0.724],
        [0.288, 0.334, 0.493],
      ],
      8,
      1.299,
    );
    floor(0, 0.951, 0.744, 0.484, 0.19, 0.182, 2);
    light(0, 1.048, 0.84, 0.321, 0.114);
    floor(0, 0.781, 0.153, 1.965, 0.184, 0.345, 0);
    for (let s of both) {
      drum(2, s * 0.925, 0.773, 0.088, 0.162, 0.493);
      drum(1, s * 0.925, 1.188, 0.089, 0.21, 0.104);
      r(2, [s * 0.305, 0.796, 0.244], [s * 0.377, 0.421, 0.344], 0.079);
      wheel(s * 0.395, 0.377, 0.144, 0.36);
    }
  },
);
monument('twin_lift_joint', 'Moving detail for the twin lift', ({ r, drum }) => {
  for (let s of both) {
    drum(0, s * 0.928, 0, 0, 0.109, 0.149);
    circle(5, (a) => {
      r(2, [s * 0.928, 0.064, 0], add([s * 0.928, 0.064, 0], pt(a, 0.624)), 0.085);
      r(3, add([s * 0.928, 0.064, 0], pt(a, 0.526)), add([s * 0.928, 0.064, 0], pt(a, 0.641)), 0.094);
    });
  }
});
monument(
  'storm_kite',
  'A diamond kite leans in gusts above a line of windbreak trees.',
  ({ deck, floor, coin, pole, pine }) => {
    deck(2.51, 1.773, 1);
    for (let i = 0; i < 6; i++) pine((i - 2.67) * 0.383, 0.211, -0.413, 0.749 + 0.376 * S(i * 2));
    floor(0.164, 0.209, 0.378, 1.589, 0.077, 0.551, 0);
    pole(-0.419, 0.249, 0.329, 0.497, 0.062);
    coin(1, -0.42, 0.678, 0.388, 0.175, 0.127);
    coin(3, -0.42, 0.678, 0.486, 0.114, 0.031);
  },
);
monument('storm_kite_joint', 'Moving detail for the storm kite', ({ b, r }) => {
  r(2, O, [0.657, 1.191, 0], 0.024);
  for (let j = 0; j < 10; j++) {
    const w = j < 6 ? 0.165 * (j + 1) : 0.248 * (10 - j);
    b(j < 5 ? 1 : 0, [0.684, 0.718 + 0.113 * j, 0], [w, 0.115, 0.067], 1.391);
  }
  r(2, [0.642, 0.643, 0.046], [0.697, 1.831, 0.046], 0.032);
  r(2, [0.172, 1.287, 0.043], [1.221, 1.287, 0.039], 0.04);
  all(6, (i) => {
    const f = i * 0.117;
    r(i % 2 ? 0 : 3, [0.671 + f, 0.712 - f * 0.76, 0], [0.804 + f, 0.614 - f * 0.76, 0], 0.081);
  });
});
monument(
  'ridge_glider',
  'A slender glider banks into a thermal above three chalk ridges.',
  ({ deck, fin, pine, bollard, cloud }) => {
    deck(2.91, 1.832, 2);
    for (let [x, h] of [
      [-1.017, 1.332],
      [-0.335, 0.812],
      [0.66, 1.075],
    ]) {
      fin(x, 0.187, -0.298, 0.652, h);
      fin(x, 0.198 + h * 0.646, -0.297, 0.246, h * 0.378, 0);
    }
    pine(-0.726, 0.229, 0.253, 0.734);
    pine(0.427, 0.2, 0.354, 0.495);
    cloud(0.88, 1.47, -0.524, 0.329);
    bollard(-1.197, 0.481);
  },
);
monument('ridge_glider_joint', 'Moving detail for the ridge glider', ({ tower, r, floor, dome }) => {
  tower(
    0,
    [0, 0, 0],
    [
      [-0.087, 0.083, 0.496],
      [0.012, 0.145, 0.749],
      [0.128, 0.069, 0.386],
    ],
    9,
    1.527,
  );
  for (let s of both) {
    r(1, [0, 0.013, 0.139], [0.971 * s, 0.097, -0.032], 0.207, 0.082);
    r(2, [0.966 * s, 0.097, -0.032], [1.035 * s, 0.204, -0.063], 0.069);
  }
  floor(0, 0.031, -0.584, 0.635, 0.07, 0.177, 1);
  dome(0, 0.068, 0.323, 0.113, 0.131, 3);
});
monument(
  'signal_blimp',
  'Twin suspended signal lamps drift between a pair of city radio towers.',
  ({ r, deck, pole, block }) => {
    deck(2.83, 1.649, 2);
    for (let s of both) {
      block(1.081 * s, -0.362, 0.569, 1.152);
      pole(s * 1.082, 1.359, -0.338, 0.839, 0.049);
      r(2, [s * 1.321, 1.346, -0.367], [s * 1.079, 2.079, -0.35], 0.057);
      block(0.673 * s, 0.34, 0.471, 0.494, 1);
    }
    block(-0.124, -0.331, 0.708, 0.716, 1);
  },
);
monument('signal_blimp_joint', 'Moving detail for the signal blimp', ({ b, tower, r, floor, coin }) => {
  tower(
    1,
    O,
    [
      [-0.327, 0.387, 0.165],
      [-0.178, 0.668, 0.297],
      [0.016, 0.744, 0.336],
      [0.235, 0.586, 0.263],
      [0.324, 0.391, 0.137],
    ],
    12,
    1.359,
  );
  b(0, [-0.682, 0.037, 0], [0.219, 0.594, 0.056], 1.414);
  for (let s of both) {
    r(2, [s * 0.266, -0.193, 0], [s * 0.226, -0.478, 0], 0.034);
    coin(3, 0.218 * s, -0.504, 0.049, 0.117, 0.211);
  }
  floor(0, -0.533, -0.011, 0.653, 0.145, 0.147, 0);
  b(0, [0, 0.026, 0.342], [0.58, 0.059, 0.026], 1.413);
});
monument(
  'cargo_drop',
  'A striped parachute steers a supply crate onto a marked landing zone.',
  ({ r, deck, drum, pole, pine, block }) => {
    deck(2.513, 1.744, 2);
    drum(0, 0, 0.201, 0.161, 0.634, 0.064);
    for (let s of both) r(1, [-0.352, 0.284, s * 0.316], [0.352, 0.284, -s * 0.316], 0.087);
    block(-0.87, -0.494, 0.613, 0.534, 1);
    pole(-0.984, 0.762, -0.458, 0.453, 0.051);
    pine(0.804, 0.219, -0.519, 1.082);
    pine(1.151, 0.21, -0.066, 0.746);
  },
);
monument('cargo_drop_joint', 'Moving detail for the cargo drop', ({ b, r, floor, dome }) => {
  floor(0, 0, 0, 0.534, 0.422, 0.446, 1);
  for (let s of both) {
    b(0, [s * 0.142, 0.207, 0.229], [0.068, 0.439, 0.046], 1.387);
    for (let t of both) r(2, [s * 0.212, 0.401, t * 0.184], [s * 0.493, 1.181, t * 0.367], 0.031);
  }
  dome(0, 1.136, 0, 0.689, 0.479, 1);
  circle(8, (a) => {
    r(0, pt(a, 0.678, 1.129), pt(a, 0.518, 1.408), 0.081);
    r(0, pt(a, 0.52, 1.41), [0, 1.619, 0], 0.078);
  });
});
monument(
  'runway_beacon',
  'A runway control mast sweeps two beams above a lined tarmac and airport terminal.',
  ({ tower, floor, drum, road, block }) => {
    road();
    block(0.636, -0.523, 1.243, 0.686);
    floor(0.606, 0.886, -0.536, 1.537, 0.089, 0.646, 1);
    tower(
      0,
      [-0.648, 0.204, -0.342],
      [
        [0, 0.369],
        [0.347, 0.281],
        [1.044, 0.186],
        [1.29, 0.534],
      ],
      8,
      1.271,
    );
    drum(2, -0.647, 1.463, -0.336, 0.518, 0.36, 8);
    circle(8, (a) => {
      let [x, y, z] = add([-0.647, 1.637, -0.336], pt(a, 0.465));
      drum(3, x, y - 0.114, z, 0.08, 0.201, 7);
    });
    drum(1, -0.647, 1.79, -0.336, 0.578, 0.116);
    drum(0, -0.647, 1.89, -0.336, 0.082, 0.232);
  },
);
monument('runway_beacon_joint', 'Moving detail for the runway beacon', ({ b, r }) => {
  for (let s of both) {
    b(2, [s * 0.172, 0, 0], [0.313, 0.274, 0.245], 1.188);
    b(3, [s * 0.349, 0, 0], [0.062, 0.212, 0.167], 1.518);
    for (let i = -1; i <= 1; i++) r(3, [s * 0.361, 0, 0], [s * 0.928, 0.099 * i, 0], 0.037);
  }
});
monument(
  'orbital_shuttle',
  'A winged research shuttle clears a three storey gantry and its exhaust pit.',
  ({ r, deck, floor, light, drum, pole }) => {
    deck(2.167, 1.696, 0);
    drum(2, 0.194, 0.212, 0.281, 0.583, 0.154);
    drum(3, 0.196, 0.366, 0.28, 0.378, 0.051);
    for (let s of both) pole(-0.793 + s * 0.252, 0.22, -0.348, 2.035, 0.052, 2);
    for (let j = 0; j < 3; j++) {
      let y = 0.259 + 0.652 * j;
      floor(-0.775, y, -0.358, 0.671, 0.099, 0.421, 1);
      r(2, [-0.993, y, -0.134], [-0.577, y + 0.631, -0.136], 0.059);
    }
    floor(-0.751, 2.165, -0.368, 0.762, 0.121, 0.483, 1);
    light(-0.781, 1.854, -0.119, 0.237, 0.154);
  },
);
monument('orbital_shuttle_joint', 'Moving detail for the orbital shuttle', ({ tower, r, coin, fin, drum }) => {
  tower(
    0,
    O,
    [
      [0, 0.174],
      [0.802, 0.204],
      [1.123, 0.149],
      [1.314, 0.031],
    ],
    10,
    1.484,
  );
  for (let s of both) {
    r(1, [0, 0.654, 0], [0.521 * s, 0.111, 0], 0.18, 0.107);
    r(2, [0.52 * s, 0.09, 0], [0, 0.112, 0], 0.131);
    drum(2, s * 0.219, -0.021, 0, 0.104, 0.382, 7);
    fin(s * 0.219, 0.33, 0, 0.113, 0.261, 1);
    drum(3, s * 0.219, -0.116, 0, 0.094, 0.131);
  }
  coin(2, 0, 0.901, 0.154, 0.119, 0.043);
  coin(3, 0, 0.901, 0.184, 0.078, 0.031);
});
