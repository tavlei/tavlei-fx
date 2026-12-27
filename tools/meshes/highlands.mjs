// Small mountaintop settlements. The origin lies at the foot of an outcrop.
// node tools/meshes/highlands.mjs [--check]
import { both, circle, xy, yaw, yz, front } from './workshop.mjs';
import { building } from './building.mjs';
import { add, tau, all } from './solids.mjs';
const craft = building(import.meta.url, 'peak_');
const { PI, sin: S, cos: C } = Math,
  O = [0, 0, 0],
  pt = (a, r, y = 0) => [r * C(a), y, r * S(a)],
  pos = (a, r, z = 0) => [r * C(a), r * S(a), z];
function monument(key, note, build) {
  craft(key, note, (p) => {
    const { tower, drum, fin, roof, hall, light, gate, stairs, b, coin, r, floor } = p;
    const crag = (c = 0, w = 1.32, d = 0.91) => {
      tower(
        2,
        O,
        [
          [0.011, 0.52, 0.411],
          [0.137, w * 0.831, d * 0.796],
          [0.38, w, d],
        ],
        10,
        1.174,
      );
      tower(
        c,
        O,
        [
          [0.355, w, d],
          [0.461, w + 0.016, d + 0.016],
        ],
        10,
        1.325,
      );
      circle(10, (a, i) => {
        if (i % 2 === 0)
          tower(
            1,
            [w * 0.85 * C(a), 0.223, d * 0.833 * S(a)],
            [
              [0, 0.071],
              [0.186, 0.126],
            ],
            5,
            1.278,
          );
      });
    };
    const pine = (x, z, h, y = 0.45) => {
      drum(2, x, y, z, 0.047, h * 0.607, 7);
      for (const s of [0.162, 0.381, 0.581]) fin(x, y + s * h, z, h * (0.304 - 0.21 * s), 0.447 * h, 1, 8);
    };
    const hut = (x, z, w, h, c = 0) => {
      hall(x, 0.449, z, w, h, w * 0.863, c);
      roof(1, [x, 0.48 + h, z], w * 0.621, w * 0.539, 0.388 * w, 0.196 * w, 1.21);
      gate(x, 0.467, z + w * 0.438, w * 0.301, h * 0.659);
      for (let s of both) light(x + s * w * 0.318, 0.488 + h * 0.522, z + w * 0.439, w * 0.128, h * 0.261);
    };
    const drumhouse = (x, z, w, h, c = 0) => {
      drum(c, x, 0.443, z, w, h, 10);
      drum(2, x, h + 0.39, z, w + 0.066, 0.129, 10);
      for (let a of [-0.51, 0, 0.51]) light(x + w * S(a), 0.424 + h * 0.601, z + w * C(a), w * 0.217, 0.23);
      fin(x, h + 0.512, z, w * 1.211, w * 0.914, 1, 10);
    };
    const pennant = (h = 0.43) => {
      r(2, O, [0, h, 0], 0.039);
      for (let j = 0; j < 6; j++)
        b(
          3,
          [0.048 + j * 0.079, h - 0.139 + 0.027 * S(j * 1.135), 0.028 * S(j)],
          [0.085, 0.248 - j * 0.023, 0.049],
          1.568,
        );
    };
    const lamp = (x, y, z, w = 0.132) => {
      drum(2, x, y, z, w * 0.512, w * 0.383);
      drum(3, x, y + w * 0.38, z, w, w * 1.683, 8);
      fin(x, y + w * 2.041, z, w * 1.293, w * 0.786, 1, 8);
    };
    const blades = (R, n, c = 1) => {
      coin(2, 0, 0, 0, R * 0.174, 0.14);
      circle(n, (a) => {
        r(2, O, pos(a, R), R * 0.064);
        r(c, pos(a, R * 0.381), pos(a, R * 0.941), R * 0.154, R * 0.092, 1.584);
        r(0, pos(a, R * 0.69), pos(a, R), 0.046, 0.098, 1.197);
      });
      coin(3, 0, 0, 0.105, 0.077, 0.079);
    };
    build({ ...p, crag, pine, hut, drumhouse, pennant, lamp, blades });
  });
}
monument(
  'cloud_inn',
  'A little traveller inn rocks its welcoming mug sign above the steps.',
  ({ r, stairs, crag, pine, hut, lamp }) => {
    crag();
    hut(-0.291, -0.09, 1.243, 1.158);
    pine(0.788, -0.437, 1.322);
    stairs(-0.291, 0.912, 0.467, 3, 0.087, 0.119);
    r(2, [0.267, 1.446, 0.428], [1.102, 1.446, 0.429], 0.078);
    lamp(-0.895, 0.456, 0.392, 0.156);
  },
);
monument('cloud_inn_joint', 'Moving detail for the cloud inn', ({ b, r, loop }) => {
  for (let s of both) r(2, [s * 0.134, 0, 0], [s * 0.137, -0.247, 0], 0.038);
  b(1, [0, -0.396, 0], [0.651, 0.464, 0.078], 1.368);
  b(0, [-0.059, -0.393, 0.045], [0.22, 0.239, 0.069], 1.457);
  loop(0, 0.073, -0.406, 0.058, 0.077, 9, 0.046);
});
monument(
  'milk_coop',
  'A cheese wheel rolls between the uprights of a timber press.',
  ({ b, floor, pole, crag, pine, hut, lamp }) => {
    crag();
    hut(-0.456, -0.291, 1.14, 0.941);
    floor(0.477, 0.442, 0.246, 1.186, 0.198, 0.461, 2);
    for (let s of both) pole(0.481 + s * 0.51, 0.566, 0.092, 0.649, 0.062);
    b(0, [0.484, 1.243, 0.088], [1.196, 0.097, 0.142], 1.243);
    lamp(-0.886, 0.511, 0.414);
    pine(0.672, -0.537, 0.965);
  },
);
monument('milk_coop_joint', 'Moving detail for the milk coop', ({ coin }) => {
  coin(0, 0, 0, 0, 0.254, 0.23, 12);
  coin(1, 0, 0, 0.132, 0.188, 0.046);
  for (let a of [0, 2, 4]) coin(3, 0.106 * C(a), 0.106 * S(a), 0.164, 0.052, 0.042, 8);
});
monument(
  'granite_pit',
  'A timber derrick hoists a block out of a stepped granite quarry.',
  ({ r, floor, pole, crag, lamp }) => {
    crag(2, 1.424);
    for (let j = 0; j < 3; j++)
      floor(-0.279 - j * 0.158, 0.451 + 0.193 * j, -0.408, 1.994 - j * 0.362, 0.203, 0.732, 0);
    pole(-0.731, 1.008, -0.173, 1.178, 0.088, 1);
    r(2, [-0.707, 2.134, -0.167], [0.879, 2.134, 0.185], 0.114);
    r(1, [-0.704, 1.462, -0.164], [0.224, 2.122, 0.039], 0.083);
    lamp(-0.689, 2.158, -0.164);
    for (let s of both) floor(0.208 + s * 0.377, 0.461, 0.361, 0.244, 0.173, 0.361, 1);
  },
);
monument('granite_pit_joint', 'Moving detail for the granite pit', ({ b, r, floor }) => {
  b(2, [0, 0.341, 0], [0.042, 0.704, 0.041]);
  for (let s of both) r(1, [s * 0.213, -0.127, 0], [0, 0.133, 0], 0.042);
  floor(0, -0.436, 0, 0.534, 0.306, 0.441);
  b(1, [0, -0.347, 0.215], [0.496, 0.043, 0.032], 1.221);
});
monument(
  'butterfly_lodge',
  'A butterfly circles the copper roof of a glass-fronted lodge.',
  ({ roof, light, hall, crag, pine, lamp }) => {
    crag();
    hall(0, 0.462, -0.127, 1.43, 0.964, 1.023);
    roof(1, [0, 1.446, -0.127], 0.844, 0.613, 0.538, 0.273, 1.42);
    for (let i = -2; i <= 2; i++) light(i * 0.232, 0.952, 0.403, 0.159, 0.567);
    pine(-0.949, -0.164, 1.175);
    pine(0.932, 0.071, 0.764);
    lamp(0, 0.474, 0.626, 0.121);
  },
);
monument('butterfly_lodge_joint', 'Moving detail for the butterfly lodge', ({ b, r, coin }) => {
  for (let s of both) {
    coin(3, 0.226 * s, 0.067, 0, 0.213, 0.07, 8);
    coin(1, 0.156 * s, -0.167, 0, 0.139, 0.081, 7);
    coin(2, 0.275 * s, 0.098, 0.043, 0.077, 0.036);
    r(0, [0, 0.103, 0], [s * 0.141, 0.269, 0], 0.026);
  }
  b(2, [0, 0, 0], [0.083, 0.347, 0.092], 1.169);
});
monument(
  'red_pass',
  'A signal arm waves travellers through a saddle between two red towers.',
  ({ b, coin, pole, crag, drumhouse, lamp }) => {
    crag(2, 1.421);
    for (let s of both) drumhouse(0.842 * s, -0.116, 0.398, 1.297);
    for (let j = 0; j < 4; j++) b(0, [0, 0.475, 0.66 - j * 0.45], [0.368, 0.04, 0.211], 1.177);
    pole(-0.626, 0.436, 0.446, 0.737, 0.078);
    coin(2, -0.621, 1.126, 0.512, 0.149, 0.138);
    lamp(0.592, 0.443, 0.449);
  },
);
monument('red_pass_joint', 'Moving detail for the red pass', ({ b, coin }) => {
  for (let j = 0; j < 7; j++) b(j % 2 ? 1 : 0, [0.093 + j * 0.19, 0, 0], [0.192, 0.119, 0.1], 1.309);
  coin(3, 0, 0, 0.063, 0.102, 0.111);
});
monument(
  'coal_slope',
  'A mine cart climbs a slanted pair of rails to a hillside bunker.',
  ({ b, r, floor, hall, gate, crag, lamp }) => {
    crag(0, 1.436);
    hall(0.819, 0.462, -0.284, 0.734, 1.202, 0.743, 2);
    gate(0.814, 0.542, 0.093, 0.421, 0.751);
    floor(0.821, 1.662, -0.264, 0.923, 0.134, 0.976, 1);
    for (let z of [0.338, 0.677]) r(2, [-1.131, 0.473, z], [1.136, 1.537, z], 0.066);
    for (let i = 0; i < 6; i++)
      b(1, [-1.018 + 0.394 * i, 0.644 + i * 0.148, -0.161], [0.368, 0.397 + i * 0.267, 0.291], 1.13);
    lamp(0.819, 1.768, -0.284);
  },
);
monument('coal_slope_joint', 'Moving detail for the coal slope', ({ b, floor, coin, fin }) => {
  for (let s of both) coin(2, s * 0.18, 0.012, 0.143, 0.098, 0.134, 10);
  floor(0, 0.052, 0, 0.634, 0.272, 0.417, 1);
  for (let x of [-0.159, 0, 0.159]) fin(x, 0.311, 0, 0.126, 0.134, 2, 6);
  b(3, [0, 0.182, 0.212], [0.473, 0.044, 0.041], 1.462);
});
monument(
  'winter_mill',
  'A vertical ice saw spins at the foot of a narrow winter mill.',
  ({ tower, light, gate, fin, pole, crag, pine }) => {
    crag();
    tower(
      0,
      [-0.331, 0.41, -0.141],
      [
        [0, 0.617],
        [1.401, 0.347],
      ],
      9,
      1.359,
    );
    fin(-0.336, 1.811, -0.142, 0.471, 0.586, 1, 9);
    gate(-0.385, 0.456, 0.391, 0.383, 0.641);
    light(-0.362, 1.446, 0.269, 0.174, 0.293);
    for (let s of both) pole(0.476 + s * 0.178, 0.454, 0.229, 0.716, 0.061, 2);
    pine(0.884, -0.499, 1.158);
  },
);
monument('winter_mill_joint', 'Moving detail for the winter mill', ({ r, coin, blades }) => {
  coin(1, 0, 0, 0, 0.479, 0.171);
  circle(14, (a) => r(0, pos(a, 0.407, 0.032), pos(a + 0.121, 0.612, 0.032), 0.114));
  coin(2, 0, 0, 0.094, 0.307, 0.074);
  blades(0.323, 5, 3);
});
monument(
  'tea_terrace',
  'A teapot suspended from a bamboo hoist tips over a waiting cup.',
  ({ r, floor, drum, pole, crag, pine, hut, lamp }) => {
    crag();
    hut(-0.571, -0.273, 0.974, 0.876);
    floor(0.363, 0.449, 0.219, 1.144, 0.329, 0.663, 2);
    floor(0.363, 0.762, 0.211, 1.213, 0.098, 0.697);
    drum(1, 0.814, 0.857, 0.346, 0.163, 0.184);
    for (let z of [-0.36, 0.13]) pole(0.147, 0.454, z, 1.469, 0.057, 1);
    r(2, [0.141, 1.843, -0.391], [0.145, 1.843, 0.481], 0.073);
    pine(0.912, -0.442, 0.958);
    lamp(-0.732, 0.458, 0.473);
  },
);
monument('tea_terrace_joint', 'Moving detail for the tea terrace', ({ b, tower, r, loop, dome }) => {
  tower(
    0,
    O,
    [
      [-0.178, 0.191],
      [0.038, 0.317],
      [0.211, 0.19],
    ],
    10,
    1.337,
  );
  dome(0, 0.2, 0, 0.195, 0.124, 1);
  loop(1, -0.29, 0.05, 0, 0.172, 9, 0.053);
  r(0, [0.193, -0.016, 0], [0.489, 0.241, 0], 0.104);
  b(1, [0, 0.068, 0.303], [0.416, 0.057, 0.052], 1.423);
});
monument(
  'maple_temple',
  'A lacquered prayer drum spins inside a two-storey maple shrine.',
  ({ roof, floor, light, hall, stairs, pole, crag }) => {
    crag();
    floor(0, 0.462, 0, 1.791, 0.148, 1.201, 2);
    for (let x of [-0.677, 0.677]) for (let z of [-0.365, 0.365]) pole(x, 0.614, z, 1.116, 0.102, 1);
    roof(1, [0, 1.713, 0], 1.077, 0.741, 0.416, 0.428, 1.32);
    hall(0, 1.997, 0, 0.87, 0.361, 0.671);
    roof(1, [0, 2.326, 0], 0.673, 0.54, 0.28, 0.187, 1.338);
    light(0, 2.178, 0.368, 0.321, 0.186);
    stairs(0, 0.939, 0.657, 3, 0.137, 0.182);
  },
);
monument('maple_temple_joint', 'Moving detail for the maple temple', ({ drum }) => {
  drum(1, 0, -0.381, 0, 0.453, 0.729);
  for (let y of [-0.391, 0.313]) drum(0, 0, y, 0, 0.478, 0.079);
  circle(6, (a) => drum(3, 0.432 * C(a), -0.233, 0.432 * S(a), 0.058, 0.489, 7));
});
monument(
  'feather_archive',
  'A giant quill leans back and forth over an illuminated manuscript.',
  ({ b, floor, crag, pine, hut, lamp }) => {
    crag();
    hut(-0.43, -0.233, 1.186, 1.365);
    floor(0.556, 0.431, 0.259, 0.883, 0.498, 0.616, 2);
    for (let s of both)
      b(0, [0.512 + s * 0.249, 0.951, 0.274], [0.542, 0.093, 0.629], 1.401, (q) => xy(0.154 * s, q));
    lamp(-0.962, 0.447, 0.469);
    pine(0.783, -0.514, 0.76);
  },
);
monument('feather_archive_joint', 'Moving detail for the feather archive', ({ r }) => {
  r(2, O, [0.418, 0.91, 0], 0.031);
  all(7, (k) =>
    r(
      k % 2 ? 0 : 1,
      [0.081 + k * 0.051, 0.196 + k * 0.109, 0],
      [0.307 + k * 0.055, 0.417 + k * 0.084, 0.025],
      0.104,
    ),
  );
  r(3, O, [0.113, 0.232, 0], 0.047);
});
monument(
  'pumpkin_loft',
  'A crow rocks on the bent stalk of a pumpkin-shaped home.',
  ({ tower, r, coin, gate, crag, pine }) => {
    crag();
    tower(
      1,
      [0, 0.414, 0],
      [
        [0, 0.482],
        [0.26, 0.766],
        [0.676, 0.856],
        [1.032, 0.612],
        [1.171, 0.239],
      ],
      12,
      1.396,
    );
    for (let s of [-1, 1]) {
      coin(2, s * 0.44, 1.179, 0.706, 0.152, 0.107);
      coin(3, s * 0.44, 1.179, 0.776, 0.099, 0.056);
    }
    gate(0, 0.457, 0.827, 0.502, 0.682);
    r(2, [0, 1.51, 0], [0.266, 1.954, 0], 0.133);
    r(2, [0.229, 1.923, 0], [0.588, 1.924, 0], 0.11);
    pine(-0.879, -0.311, 1.572);
  },
);
monument('pumpkin_loft_joint', 'Moving detail for the pumpkin loft', ({ r, coin }) => {
  coin(2, 0, 0.134, 0, 0.163, 0.183);
  coin(2, 0.14, 0.313, 0, 0.141, 0.196);
  coin(0, 0.167, 0.355, 0.094, 0.036, 0.061);
  r(3, [0.242, 0.298, 0], [0.397, 0.211, 0], 0.062);
  r(2, [-0.059, 0.157, 0], [-0.33, 0.274, 0], 0.074);
});
monument(
  'cloud_seer',
  'A blue crystal ball rises free of the brass cup of a fortune teller.',
  ({ tower, drum, pole, crag, drumhouse, lamp }) => {
    crag();
    drumhouse(-0.571, -0.229, 0.528, 1.146);
    drum(0, 0.476, 0.451, 0.131, 0.426, 0.135);
    pole(0.474, 0.568, 0.136, 0.469, 0.154);
    tower(
      1,
      [0.469, 1.017, 0.134],
      [
        [0, 0.174],
        [0.216, 0.448],
      ],
      12,
      1.279,
    );
    lamp(-0.962, 0.453, 0.378);
  },
);
monument('cloud_seer_joint', 'Moving detail for the cloud seer', ({ tower, coin, loop }) => {
  tower(
    3,
    O,
    [
      [-0.31, 0.103],
      [-0.189, 0.258],
      [0.013, 0.304],
      [0.244, 0.214],
      [0.31, 0.087],
    ],
    12,
    1.411,
  );
  loop(0, 0, 0, 0, 0.392, 12, 0.043);
  loop(1, 0, 0, 0, 0.477, 8, 0.056);
  coin(2, 0.036, 0.017, 0.309, 0.119, 0.078);
  coin(0, 0.039, 0.028, 0.354, 0.046, 0.023);
});
monument(
  'sundial_house',
  'A long gnomon crosses a ring of turquoise hour markers.',
  ({ roof, coin, hall, stairs, pole, crag }) => {
    crag();
    hall(0, 0.429, -0.18, 1.621, 1.301, 0.864, 1);
    roof(0, [0, 1.719, -0.173], 0.989, 0.633, 0.491, 0.136, 1.263);
    coin(0, 0, 1.311, 0.317, 0.556, 0.191, 16);
    circle(12, (a) => coin(3, 0.438 * C(a), 1.311 + 0.438 * S(a), 0.424, 0.041, 0.038, 7));
    for (let s of both) pole(s * 0.763, 0.447, 0.357, 1.326, 0.071);
    stairs(0, 0.981, 0.664, 3, 0.093, 0.131);
  },
);
monument('sundial_house_joint', 'Moving detail for the sundial house', ({ r, coin }) => {
  coin(2, 0, 0, 0, 0.109, 0.116);
  r(1, O, [0, 0.413, 0.149], 0.068);
  r(1, O, [0.151, -0.079, 0], 0.057);
});
monument(
  'copper_forge',
  'A ladle tips hot ore into a mould under an angled flue.',
  ({ tower, floor, light, gate, drum, pole, crag }) => {
    crag(2);
    tower(
      1,
      [-0.569, 0.451, -0.143],
      [
        [0, 0.582],
        [0.804, 0.457],
        [1.263, 0.217],
        [1.768, 0.217],
      ],
      9,
      1.218,
    );
    drum(0, -0.566, 2.169, -0.147, 0.269, 0.136);
    gate(-0.561, 0.483, 0.306, 0.437, 0.675);
    light(-0.552, 0.755, 0.391, 0.223, 0.235);
    floor(0.569, 0.429, 0.197, 0.886, 0.317, 0.638, 0);
    floor(0.562, 0.741, 0.201, 0.73, 0.06, 0.486, 3);
    pole(0.808, 0.411, -0.266, 1.643, 0.064);
  },
);
monument('copper_forge_joint', 'Moving detail for the copper forge', ({ tower, r, drum }) => {
  tower(
    2,
    O,
    [
      [-0.283, 0.21],
      [0.058, 0.329],
    ],
    9,
    1.403,
  );
  drum(3, 0, 0.034, 0, 0.311, 0.048);
  r(0, [0.237, 0, 0], [0.656, 0.21, 0], 0.067);
});
monument(
  'falcon_roost',
  'A falcon banks in front of a pair of watch perches.',
  ({ roof, floor, light, drum, pole, crag, lamp }) => {
    crag();
    for (let s of both) {
      const h = 1.302 + s * 0.248;
      drum(0, 0.659 * s, 0.451, -0.171, 0.353, h, 9);
      floor(0.659 * s, h + 0.427, -0.171, 0.911, 0.118, 0.919, 2);
      for (let x of both) pole(0.659 * s + x * 0.273, h + 0.547, -0.211, 0.417, 0.047);
      roof(1, [0.659 * s, h + 0.947, -0.171], 0.449, 0.506, 0.265, 0.081, 1.233);
      light(0.659 * s, h + 0.183, 0.177, 0.146, 0.252);
    }
    lamp(0, 0.469, 0.267);
  },
);
monument('falcon_roost_joint', 'Moving detail for the falcon roost', ({ tower, r, coin }) => {
  tower(
    2,
    O,
    [
      [-0.081, 0.104, 0.239],
      [0.071, 0.082, 0.251],
    ],
    7,
    1.197,
  );
  for (let s of both) {
    r(1, O, [s * 0.327, 0.214, 0], 0.159, 0.227);
    r(0, [s * 0.291, 0.223, 0], [s * 0.579, 0.072, -0.04], 0.111, 0.172);
  }
  coin(3, 0, 0, 0.247, 0.069, 0.091);
});
monument(
  'opal_chapel',
  'A crystal nave opens its front iris in a slow pendulum swing.',
  ({ coin, light, stairs, loop, fin, crag, drumhouse }) => {
    crag();
    drumhouse(0, -0.19, 0.713, 1.183);
    for (let s of both) {
      drumhouse(s * 0.722, 0.179, 0.27, 0.784);
      light(0.718 * s, 0.831, 0.452, 0.077, 0.223);
    }
    loop(0, 0, 1.266, 0.552, 0.414, 12, 0.093);
    coin(2, 0, 1.266, 0.486, 0.369, 0.117);
    stairs(0, 0.857, 0.488, 3, 0.11, 0.12);
    fin(0, 2.239, -0.189, 0.173, 0.284, 3, 6);
  },
);
monument('opal_chapel_joint', 'Moving detail for the opal chapel', ({ b, coin }) => {
  for (let i = 0; i < 3; i++)
    b(i === 1 ? 3 : 1, [0, 0, i * 0.014], [0.126, 0.669, 0.054], 1.344, (q) => xy((i * PI) / 3, q));
  coin(0, 0, 0, 0.041, 0.101, 0.066);
});
monument(
  'mist_bridge',
  'A keeper sends a glowing carriage through two archways on a high stone crossing.',
  ({ b, roof, floor, light, hall, pole, crag, lamp }) => {
    crag(1, 1.417);
    for (let s of both) {
      pole(s * 1.023, 0.45, 0, 0.75, 0.184);
      hall(s * 0.982, 1.113, -0.226, 0.463, 0.973, 0.572);
      roof(1, [s * 0.989, 2.099, -0.223], 0.389, 0.413, 0.295, 0.074, 1.33);
      light(s * 0.988, 1.803, 0.066, 0.188, 0.216);
    }
    floor(0, 1.075, 0.19, 2.649, 0.171, 0.661, 0);
    b(2, [0, 0.841, -0.097], [2.087, 0.139, 0.131], 1.264);
    lamp(0, 0.451, 0.115);
  },
);
monument('mist_bridge_joint', 'Moving detail for the mist bridge', ({ floor, coin, light, dome }) => {
  for (let s of both) coin(2, s * 0.157, 0.033, 0.148, 0.091, 0.085);
  floor(0, 0.081, 0, 0.496, 0.266, 0.371, 1);
  light(0, 0.243, 0.187, 0.253, 0.133);
  dome(0, 0.342, 0, 0.299, 0.184, 0);
});
monument(
  'lunar_aquarium',
  'A small fish swims through the lit tank of an alpine aquarium.',
  ({ floor, light, dome, fin, pole, crag }) => {
    crag();
    floor(0, 0.427, -0.036, 1.919, 0.272, 0.981, 0);
    floor(0, 0.636, -0.454, 1.829, 1.184, 0.148, 1);
    floor(0, 1.793, -0.036, 1.981, 0.172, 0.989, 2);
    dome(0, 1.934, -0.074, 0.533, 0.389, 1);
    for (let s of both) {
      pole(s * 0.889, 0.659, 0.313, 1.198, 0.077);
      fin(0.626 * s, 0.697, 0.013, 0.176, 0.348, 3, 7);
    }
    light(0, 2.066, 0.438, 0.196, 0.133);
  },
);
monument('lunar_aquarium_joint', 'Moving detail for the lunar aquarium', ({ tower, r, coin }) => {
  tower(
    0,
    O,
    [
      [-0.163, 0.232, 0.089],
      [0, 0.306, 0.126],
      [0.158, 0.191, 0.08],
    ],
    9,
    1.492,
  );
  for (let s of both) r(1, [-0.211, 0, 0], [-0.441, 0.143 * s, 0], 0.104);
  coin(2, 0.167, 0.036, 0.114, 0.043, 0.027);
  r(3, O, [0.053, 0.218, 0.02], 0.061);
});
monument(
  'berry_cottage',
  'A round berry cottage with a door that swings outward on its hinges.',
  ({ b, tower, r, light, crag, pine }) => {
    crag(1);
    tower(
      1,
      [0, 0.446, -0.083],
      [
        [0, 0.573],
        [0.428, 0.796],
        [0.93, 0.684],
        [1.247, 0.396],
      ],
      12,
      1.352,
    );
    circle(7, (a) => r(0, [0, 1.684, -0.087], add([0, 1.684, -0.087], pt(a, 0.594, -0.132)), 0.184));
    r(
      2,
      O.map((q, i) => (i === 1 ? 1.61 : 0)),
      [0.228, 2.041, -0.122],
      0.096,
    );
    for (let s of both) light(0.487 * s, 1.149, 0.497, 0.187, 0.224);
    b(2, [0, 0.806, 0.691], [0.533, 0.694, 0.083], 1.17);
    pine(-0.976, -0.298, 0.987);
  },
);
monument('berry_cottage_joint', 'Moving detail for the berry cottage', ({ floor, coin }) => {
  floor(0.219, 0, 0, 0.453, 0.61, 0.078, 0);
  coin(3, 0.337, 0.321, 0.066, 0.057, 0.068);
});
monument(
  'echo_hall',
  'A swinging concert bell fills the circular opening of a tall echo hall.',
  ({ r, floor, gate, loop, dome, pole, crag, lamp }) => {
    crag();
    floor(0, 0.469, -0.164, 1.779, 0.439, 0.781);
    for (let s of both) {
      pole(s * 0.69, 0.682, -0.171, 1.429, 0.142, 1);
      dome(s * 0.684, 2.039, -0.171, 0.21, 0.291, 0);
    }
    loop(0, 0, 1.461, -0.187, 0.721, 14, 0.134);
    r(2, [-0.708, 2.118, -0.166], [0.708, 2.118, -0.166], 0.114);
    gate(0, 0.47, 0.223, 0.409, 0.409);
    lamp(-0.781, 0.449, 0.424);
  },
);
monument('echo_hall_joint', 'Moving detail for the echo hall', ({ tower, drum }) => {
  drum(2, 0, -0.19, 0, 0.05, 0.214);
  tower(
    1,
    O,
    [
      [-0.773, 0.416],
      [-0.571, 0.273],
      [-0.261, 0.221],
      [-0.141, 0.114],
    ],
    10,
    1.354,
  );
  drum(0, 0, -0.802, 0, 0.417, 0.064);
  drum(3, 0, -0.911, 0, 0.104, 0.143);
});
monument(
  'pine_yard',
  'A pair of crossed axes turn on the sign of a forest yard.',
  ({ floor, coin, crag, pine, hut, lamp }) => {
    crag();
    hut(0.281, -0.09, 1.27, 1.081);
    pine(-0.858, -0.166, 1.451);
    pine(-0.567, -0.431, 1.984);
    for (let i = 0; i < 4; i++) {
      coin(2, -0.762 + 0.122 * (i % 2), 0.558 + 0.152 * Math.floor(i / 2), 0.338, 0.1, 0.421);
      coin(0, -0.758 + 0.122 * (i % 2), 0.558 + 0.152 * Math.floor(i / 2), 0.562, 0.073, 0.036);
    }
    lamp(0.888, 0.472, 0.511);
  },
);
monument('pine_yard_joint', 'Moving detail for the pine yard', ({ b, r, coin }) => {
  coin(2, 0, 0, 0, 0.294, 0.053);
  for (let s of both) {
    r(0, [-s * 0.237, -0.193, 0.058], [s * 0.248, 0.222, 0.062], 0.048);
    b(1, [s * 0.237, 0.217, 0.081], [0.166, 0.133, 0.054], 1.426);
  }
});
monument(
  'sapphire_silo',
  'An enclosed bucket conveyor carries grain to a sapphire silo.',
  ({ r, light, dome, drum, pole, crag, lamp }) => {
    crag();
    drum(0, -0.437, 0.469, -0.111, 0.533, 1.436, 12);
    dome(-0.434, 1.914, -0.113, 0.558, 0.396, 1);
    for (let y of [0.648, 1.317, 1.807]) drum(2, -0.434, y, -0.112, 0.548, 0.066);
    light(-0.431, 1.568, 0.439, 0.358, 0.16);
    for (let s of both) pole(0.54 + s * 0.295, 0.448, 0.057, 1.478, 0.047, 1);
    r(2, [-0.591, 1.94, 0.096], [0.881, 1.94, 0.096], 0.09);
    lamp(0.833, 1.929, 0.077);
  },
);
monument('sapphire_silo_joint', 'Moving detail for the sapphire silo', ({ b, r, floor, coin }) => {
  floor(0, 0, 0, 0.497, 0.266, 0.391, 1);
  b(3, [0, 0.133, 0.196], [0.294, 0.045, 0.032], 1.293);
  for (let s of both) r(2, [s * 0.228, 0.241, 0], [0, 0.397, 0], 0.043);
  coin(0, 0, 0.405, 0.027, 0.109, 0.087);
});
monument(
  'mushroom_mill',
  'A polka-dot roof shelters a little flour mill and its six vanes.',
  ({ tower, gate, dome, drum, crag }) => {
    crag();
    tower(
      0,
      [0, 0.437, 0],
      [
        [0, 0.602],
        [0.546, 0.479],
        [1.082, 0.536],
      ],
      10,
      1.232,
    );
    dome(0, 1.488, 0, 0.937, 0.741, 1);
    circle(10, (a) => dome(0.689 * C(a), 1.919, 0.689 * S(a), 0.109, 0.103, 0));
    dome(0, 2.191, 0, 0.136, 0.079, 0);
    gate(0, 0.479, 0.583, 0.339, 0.726);
    for (let s of both) {
      drum(0, s * 0.819, 0.445, 0.047, 0.146, 0.238);
      dome(s * 0.819, 0.664, 0.043, 0.248, 0.212, 1);
    }
  },
);
monument('mushroom_mill_joint', 'Moving detail for the mushroom mill', ({ blades }) => {
  blades(0.526, 6, 0);
});
monument(
  'stone_zipline',
  'A freely hanging basket rides between two limestone shelves.',
  ({ tower, r, light, pole, crag, lamp }) => {
    crag(2, 1.609, 0.919);
    for (let s of both) {
      tower(
        0,
        [1.121 * s, 0.438, -0.183],
        [
          [0, 0.495],
          [0.381, 0.351],
          [0.631 + 0.197 * s, 0.436],
        ],
        7,
        1.234,
      );
      pole(1.141 * s, 1.041 + 0.184 * s, -0.067, 0.709, 0.07, 1);
      light(1.117 * s, 0.736, 0.291, 0.188, 0.198);
    }
    r(2, [-1.218, 1.537, 0.021], [1.22, 1.937, 0.021], 0.068);
    lamp(0.037, 0.451, 0.288);
  },
);
monument('stone_zipline_joint', 'Moving detail for the stone zipline', ({ r, floor, coin }) => {
  coin(1, 0, 0.034, 0, 0.117, 0.126);
  for (let s of both) r(2, O, [s * 0.171, -0.303, 0], 0.038);
  floor(0, -0.572, 0, 0.456, 0.274, 0.389, 1);
  floor(0, -0.364, 0, 0.472, 0.073, 0.411, 0);
});
monument(
  'silver_nest',
  'A hatching egg peeks above a crown of sloping silver beams.',
  ({ r, drum, crag, pine, lamp }) => {
    crag();
    for (let j = 0; j < 5; j++) drum(j % 2 ? 0 : 1, 0, 0.451 + j * 0.136, 0, 0.644 - 0.056 * j, 0.117, 9);
    circle(9, (a) => r(2, pt(a, 0.269, 1.099), pt(a + 0.181, 0.694, 1.532), 0.121));
    drum(1, 0, 1.401, 0, 0.707, 0.073, 10);
    for (let s of both) pine(0.897 * s, 0.116, 0.878);
    lamp(-0.526, 0.515, 0.461, 0.111);
  },
);
monument('silver_nest_joint', 'Moving detail for the silver nest', ({ tower, coin, drum }) => {
  tower(
    0,
    O,
    [
      [-0.437, 0.111],
      [-0.267, 0.279],
      [0, 0.309],
      [0.267, 0.221],
      [0.453, 0.077],
    ],
    12,
    1.46,
  );
  for (let s of both) coin(2, 0.108 * s, 0.044, 0.286, 0.048, 0.039, 8);
  coin(1, 0, -0.064, 0.296, 0.064, 0.07, 5);
  drum(3, 0, -0.223, 0, 0.303, 0.058);
});
monument(
  'wind_turbine',
  'Three broad sails spin on the top of a tapering mast above a power shed.',
  ({ tower, floor, stairs, crag, hut, lamp }) => {
    crag(1);
    tower(
      0,
      [-0.356, 0.469, -0.149],
      [
        [0, 0.173],
        [1.246, 0.068],
      ],
      9,
      1.412,
    );
    floor(-0.357, 1.619, -0.093, 0.323, 0.216, 0.576, 2);
    hut(0.644, 0.087, 0.681, 0.541);
    lamp(0.947, 0.427, -0.228, 0.146);
    stairs(-0.336, 0.824, 0.556, 4, 0.07, 0.172);
  },
);
monument('wind_turbine_joint', 'Moving detail for the wind turbine', ({ r, coin }) => {
  circle(3, (a) => {
    r(1, O, pos(a, 0.877), 0.077, 0.092);
    r(0, pos(a + 0.169, 0.238), pos(a, 0.766), 0.136, 0.118);
    r(3, pos(a, 0.714, 0.021), pos(a, 0.868, 0.021), 0.091);
  });
  coin(2, 0, 0, 0.029, 0.153, 0.231);
  coin(0, 0, 0, 0.161, 0.091, 0.069);
});
monument(
  'cliff_monastery',
  'A small banner flies over a walled sanctuary and its hillside stairs.',
  ({ roof, floor, hall, gate, stairs, crag, drumhouse, lamp }) => {
    crag();
    floor(0, 0.432, -0.162, 1.981, 0.423, 1.148, 0);
    hall(0, 0.84, -0.183, 0.881, 0.94, 0.81, 0);
    roof(1, [0, 1.791, -0.181], 0.59, 0.547, 0.311, 0.134, 1.338);
    gate(0, 0.887, 0.247, 0.349, 0.628);
    for (let s of both) drumhouse(s * 0.767, -0.106, 0.27, 0.772);
    stairs(0, 0.924, 0.524, 5, 0.135, 0.153);
    lamp(0.458, 0.884, 0.252, 0.122);
  },
);
monument('cliff_monastery_joint', 'Moving detail for the cliff monastery', ({ pennant }) => {
  pennant(0.628);
});
