// Remote infrastructure at the edge of a habitable planet.
// node tools/meshes/outpost.mjs [--check]
import { both, circle, xy, yaw, yz, front } from './workshop.mjs';
import { building } from './building.mjs';
import { add, tau, all } from './solids.mjs';
const monument = building(import.meta.url, 'post_');
const { PI, sin: S, cos: C } = Math,
  O = [0, 0, 0],
  pt = (a, r, y = 0) => [r * C(a), y, r * S(a)],
  pos = (a, r, z = 0) => [r * C(a), r * S(a), z];
monument(
  'orbital_radar',
  'A deep receiver dish tracks a distant satellite above a two-storey laboratory.',
  ({ deck, light, hall, drum, pole }) => {
    deck(2.42, 1.826);
    hall(-0.183, 0.202, -0.11, 1.747, 0.582, 1.109);
    hall(0.26, 0.784, -0.141, 1.236, 0.522, 0.926, 2);
    for (const x of [-0.688, -0.302, 0.094]) light(x, 0.481, 0.471, 0.212, 0.216);
    light(0.249, 1.024, 0.329, 0.737, 0.212);
    pole(0.317, 1.314, -0.155, 0.409, 0.113, 1);
    for (const s of both) drum(2, -0.86, 0.761, s * 0.216 - 0.098, 0.122, 0.397);
  },
);
monument('orbital_radar_joint', 'Moving detail for the orbital radar', ({ tower, r, drum }) => {
  tower(
    0,
    O,
    [
      [-0.074, 0.155],
      [0.084, 0.356],
      [0.204, 0.534],
      [0.271, 0.719],
    ],
    18,
    1.37,
  );
  tower(
    2,
    O,
    [
      [0.19, 0.142],
      [0.243, 0.321],
      [0.291, 0.612],
    ],
    18,
    1.237,
  );
  circle(3, (a) => r(1, pt(a, 0.667, 0.302), [0, 0.808, 0], 0.044));
  drum(3, 0, 0.712, 0, 0.111, 0.136);
});
monument(
  'launch_bay',
  'A compact rocket throttles up between two red service arms with a pulsing nozzle.',
  ({ r, deck, floor, light, hall, drum }) => {
    deck(2.464, 1.738);
    drum(2, 0, 0.205, 0, 0.801, 0.247, 10);
    drum(3, 0, 0.409, 0, 0.624, 0.077, 12);
    for (const s of both) {
      hall(0.821 * s, 0.212, -0.125, 0.39, 1.608, 0.495, 2);
      all(4, (i) => {
        const y = 0.322 + i * 0.389;
        r(1, [0.711 * s, y, 0.143], [0.942 * s, y + 0.362, 0.143], 0.057);
        r(1, [0.942 * s, y, 0.138], [0.711 * s, y + 0.362, 0.138], 0.061);
      });
      floor(s * 0.672, 1.747, -0.213, 0.689, 0.226, 0.414, 1);
      light(s * 0.82, 1.84, 0.047, 0.184, 0.091);
    }
  },
);
monument('launch_bay_joint', 'Moving detail for the launch bay', ({ tower, r, coin, fin, drum }) => {
  tower(
    0,
    O,
    [
      [0, 0.208],
      [0.133, 0.277],
      [1.024, 0.272],
      [1.186, 0.161],
    ],
    10,
    1.315,
  );
  drum(1, 0, 0.235, 0, 0.281, 0.128);
  fin(0, 1.061, 0, 0.266, 0.47);
  coin(2, 0, 0.803, 0.226, 0.147, 0.129);
  coin(3, 0, 0.804, 0.296, 0.104, 0.039);
  for (const s of both) r(1, [0.397 * s, -0.036, 0], [s * 0.188, 0.511, 0], 0.177, 0.153, 1.382);
  tower(
    3,
    O,
    [
      [-0.359, 0.021],
      [-0.071, 0.128],
      [0.04, 0.111],
    ],
    7,
    1.628,
  );
});
monument(
  'power_pylon',
  'A turbine runs between opposing coils at the crown of an open truss tower.',
  ({ r, deck, floor, coin, drum }) => {
    deck(1.987, 1.501);
    for (const s of both) {
      for (const t of both) r(2, [s * 0.696, 0.197, t * 0.493], [s * 0.273, 1.986, t * 0.18], 0.097);
      all(4, (i) => {
        const h = 0.362 + 0.349 * i;
        r(1, [s * (0.663 - 0.082 * i), h, 0.397], [-s * (0.542 - 0.079 * i), h + 0.314, 0.355], 0.058);
      });
      for (const h of [1.157, 1.689]) {
        floor(s * 0.617, h, 0, 1.042, 0.124, 0.36, 2);
        all(3, (i) => drum(3, s * 0.998, h - 0.271 + 0.079 * i, 0, 0.161, 0.063));
      }
    }
    floor(0, 1.93, 0, 1.193, 0.129, 0.656, 1);
    coin(2, 0, 2.271, 0, 0.49, 0.284);
  },
);
monument('power_pylon_joint', 'Moving detail for the power pylon', ({ r, coin, loop }) => {
  loop(0, 0, 0, 0, 0.417, 14, 0.04);
  circle(7, (a) => r(3, pos(a, 0.068), pos(a + 0.436, 0.381), 0.089, 0.105, 1.571));
  coin(1, 0, 0, 0.086, 0.121, 0.105);
});
monument(
  'ice_drill',
  'A helical drill cuts the ice below an elevated orange engine housing.',
  ({ deck, floor, light, hall, fin, drum, pole }) => {
    deck(2.208, 1.693);
    for (const s of both) {
      pole(s * 0.88, 0.207, 0, 1.758, 0.169, 2);
      drum(1, s * 0.88, 0.216, 0, 0.307, 0.239);
      for (const y of [0.529, 1.143, 1.676]) drum(3, s * 0.88, y, 0, 0.176, 0.089, 8);
    }
    floor(0, 1.803, 0, 2.213, 0.221, 0.962, 1);
    hall(0, 1.937, 0, 1.496, 0.474, 0.742, 2);
    for (const x of [-0.43, -0.153, 0.153, 0.43]) light(x, 2.158, 0.369, 0.141, 0.19);
    all(9, (i) => fin(0.61 * C(i * 2.39), 0.19, 0.63 * S(i * 2.39), 0.137, 0.136 + 0.106 * (i % 4), 3, 5));
  },
);
monument('ice_drill_joint', 'Moving detail for the ice drill', ({ tower, r, drum }) => {
  drum(2, 0, -0.624, 0, 0.174, 1.281, 9);
  all(28, (i) => {
    const P = (i) => pt(i * 0.492, 0.296, -0.551 + i * 0.039);
    r(0, P(i), P(i + 1), 0.128, 0.136, 1.453);
  });
  drum(1, 0, 0.431, 0, 0.357, 0.192);
  tower(
    1,
    O,
    [
      [-0.765, 0.018],
      [-0.568, 0.241],
    ],
    8,
    1.431,
  );
});
monument(
  'solar_tracker',
  'Twin photovoltaic wings tilt above a sealed battery bunker and turn to follow the sun.',
  ({ deck, light, hall, gate, drum, pole }) => {
    deck(2.761, 1.627);
    hall(0, 0.21, 0, 1.951, 0.529, 1.229);
    gate(-0.394, 0.218, 0.615, 0.362, 0.406);
    light(0.411, 0.49, 0.61, 0.519, 0.216);
    drum(2, 0, 0.733, 0, 0.32, 0.448);
    drum(3, 0, 1.065, 0, 0.352, 0.069);
    pole(0, 1.097, 0, 0.566, 0.118);
  },
);
monument('solar_tracker_joint', 'Moving detail for the solar tracker', ({ b, coin }) => {
  b(2, O, [2.86, 0.087, 0.141], 1.362);
  for (const s of both) {
    b(0, [s * 0.793, 0, 0], [1.298, 1.04, 0.081], 1.33);
    all(4, (i) =>
      all(3, (j) => b(1, [s * (0.319 + i * 0.311), -0.329 + j * 0.329, 0.061], [0.279, 0.302, 0.062], 1.489)),
    );
    b(3, [s * 1.397, 0, 0.068], [0.046, 0.891, 0.061], 1.533);
  }
  coin(3, 0, 0, 0.031, 0.139, 0.119);
});
monument(
  'pressure_gate',
  'A circular pressure hatch turns through its locking cycle beneath a short array of signal lights.',
  ({ r, deck, floor, coin, light, hall, stairs, pole }) => {
    deck(2.594, 1.541);
    hall(0, 0.217, -0.183, 2.229, 1.793, 0.822, 2);
    coin(0, 0, 1.109, 0.294, 0.819, 0.241);
    coin(2, 0, 1.109, 0.432, 0.754, 0.078);
    for (const s of both) {
      pole(s * 0.959, 0.228, 0.461, 1.936, 0.134, 1);
      light(s * 0.971, 1.542, 0.601, 0.091, 0.463);
      r(1, [s * 0.981, 2.086, 0.427], [0.711 * s, 2.374, 0.402], 0.184);
    }
    floor(0, 2.281, 0.242, 1.574, 0.224, 0.644, 0);
    for (const x of [-0.391, 0, 0.391]) light(x, 2.411, 0.564, 0.232, 0.083);
    stairs(0, 0.729, 1.053, 3, 0.081, 0.101);
  },
);
monument('pressure_gate_joint', 'Moving detail for the pressure gate', ({ r, coin, loop }) => {
  coin(1, 0, 0, 0, 0.672, 0.081);
  coin(2, 0, 0, 0.051, 0.494, 0.063);
  loop(3, 0, 0, 0.094, 0.394, 16, 0.048);
  circle(6, (a) => r(0, pos(a, 0.174, 0.059), pos(a + 0.537, 0.626, 0.082), 0.089, 0.111, 1.45));
  coin(3, 0, 0, 0.114, 0.143, 0.062, 8);
});
monument(
  'fusion_lab',
  'Paired containment pylons suspend an atom of four interlocked rings.',
  ({ b, r, deck, floor, drum }) => {
    deck(2.641, 1.919);
    drum(2, 0, 0.192, 0, 0.836, 0.236, 16);
    drum(1, 0, 0.392, 0, 0.599, 0.126);
    for (const s of both) {
      r(2, [s * 0.883, 0.359, 0], [s * 1.107, 1.442, 0], 0.353, 0.544, 1.231);
      floor(s * 1.054, 1.341, 0, 0.499, 0.537, 0.752, 1);
      floor(s * 1.107, 0.225, 0, 0.483, 0.358, 0.92, 0);
      for (const h of [1.47, 1.604, 1.724]) b(3, [s * 1.061, h, 0.389], [0.301, 0.065, 0.041], 1.643);
      r(0, [s * 1.164, 1.736, 0], [s * 0.621, 2.396, 0], 0.183, 0.358);
      drum(3, s * 0.654, 2.274, 0, 0.139, 0.146);
    }
  },
);
monument('fusion_lab_joint', 'Moving detail for the fusion lab', ({ r, dome, drum }) => {
  all(4, (i) =>
    circle(14, (a) => {
      const P = (q) => yaw(PI * i * 0.25, pos(q, 0.669));
      r(i % 2 ? 0 : 3, P(a), P(a + tau / 14), 0.037, 0.038, 1.436);
    }),
  );
  dome(0, -0.162, 0, 0.226, 0.461, 3);
  circle(5, (a) => drum(1, 0.514 * C(a), -0.046, 0.514 * S(a), 0.082, 0.169, 6));
});
monument(
  'scout_pad',
  'A four-rotor scout surveys the landing pad with a glowing camera.',
  ({ b, deck, drum, pole }) => {
    deck(2.618, 2.054, 2);
    drum(1, 0, 0.202, 0, 1.078, 0.082, 16);
    drum(2, 0, 0.288, 0, 0.931, 0.072, 16);
    b(0, [0, 0.363, 0], [0.867, 0.037, 0.122], 1.46);
    for (const s of both) {
      b(0, [s * 0.427, 0.365, 0], [0.144, 0.038, 0.976], 1.353);
      pole(s * 1.13, 0.188, -0.614, 0.539, 0.066);
      drum(3, s * 1.13, 0.689, -0.614, 0.109, 0.142, 7);
    }
  },
);
monument('scout_pad_joint', 'Moving detail for the scout pad', ({ b, r, floor, coin, drum }) => {
  floor(0, -0.193, 0, 0.724, 0.328, 0.537, 1);
  coin(2, 0, -0.061, 0.227, 0.187, 0.272);
  coin(3, 0, -0.061, 0.391, 0.115, 0.056);
  for (const s of both) {
    for (const t of both) {
      r(2, [s * 0.196, 0.017, t * 0.227], [s * 0.576, 0.184, t * 0.489], 0.084);
      drum(0, s * 0.59, 0.174, t * 0.511, 0.326, 0.072, 12);
      drum(2, s * 0.59, 0.247, t * 0.511, 0.168, 0.027, 9);
    }
    r(0, [s * 0.212, -0.143, 0], [s * 0.391, -0.472, 0], 0.071);
    b(2, [s * 0.379, -0.456, 0], [0.107, 0.081, 0.556], 1.353);
  }
});
monument(
  'freight_bot',
  'A freight droid ferries a strapped canister under a low depot gantry.',
  ({ b, deck, floor, light, pole }) => {
    deck(2.956, 1.547);
    for (const s of both) {
      pole(s * 1.181, 0.209, -0.236, 1.384, 0.176, 2);
      floor(s * 1.171, 0.219, -0.206, 0.517, 0.399, 0.858, 1);
      light(s * 1.181, 1.188, -0.06, 0.161, 0.213);
    }
    floor(0, 1.558, -0.196, 2.719, 0.286, 0.664, 1);
    all(7, (i) =>
      b(i % 2 ? 3 : 2, [-0.911 + 0.301 * i, 1.679, 0.174], [0.17, 0.192, 0.068], 1.264, (q) => xy(-0.376, q)),
    );
    b(2, [0, 0.224, 0.31], [2.598, 0.08, 0.522], 1.185);
  },
);
monument('freight_bot_joint', 'Moving detail for the freight bot', ({ r, floor, coin, light, drum }) => {
  floor(0, 0.051, 0, 0.846, 0.294, 0.61, 1);
  for (const s of both) {
    coin(2, s * 0.263, 0, 0.217, 0.164, 0.211);
    coin(0, s * 0.263, 0, 0.342, 0.077, 0.071);
    r(2, [s * 0.285, 0.296, 0], [s * 0.156, 0.977, 0], 0.053);
  }
  drum(0, 0, 0.341, 0, 0.246, 0.638, 9);
  for (const h of [0.396, 0.797]) drum(3, 0, h, 0, 0.267, 0.078, 9);
  light(0, 0.183, 0.314, 0.236, 0.068);
});
monument(
  'thermal_vent',
  'A wide horizontal extractor throws heat from the side of a red furnace.',
  ({ b, deck, coin, hall, loop, drum, pole }) => {
    deck(2.348, 1.648);
    hall(0, 0.181, -0.201, 2.056, 1.718, 0.856, 1);
    coin(2, 0, 1.068, 0.343, 0.828, 0.341);
    loop(0, 0, 1.068, 0.517, 0.791, 18, 0.074);
    for (const s of both) {
      for (const y of [0.471, 0.719, 1.495, 1.723]) b(2, [s * 0.876, y, 0.264], [0.217, 0.11, 0.045], 1.333);
      pole(s * 0.606, 1.932, -0.206, 0.491, 0.177, 2);
      drum(3, s * 0.606, 2.316, -0.201, 0.187, 0.061);
    }
  },
);
monument('thermal_vent_joint', 'Moving detail for the thermal vent', ({ r, coin }) => {
  circle(8, (a) => {
    r(0, pos(a, 0.074), pos(a + 0.436, 0.681), 0.197, 0.071, 1.396);
    r(3, pos(a + 0.498, 0.439, 0.051), pos(a + 0.488, 0.679, 0.051), 0.073, 0.035, 1.463);
  });
  coin(1, 0, 0, 0.053, 0.211, 0.117);
  coin(3, 0, 0, 0.122, 0.104, 0.039);
});
monument(
  'docking_clamp',
  'A pair of claw sockets rotate inside an octagonal shipyard docking ring.',
  ({ r, deck, floor, coin, loop }) => {
    deck(2.69, 1.452);
    for (const s of both) {
      r(1, [s * 1.114, 0.213, 0], [s * 0.727, 1.105, 0], 0.248, 0.656, 1.388);
      floor(s * 1.056, 0.191, 0, 0.539, 0.312, 0.926, 2);
    }
    loop(0, 0, 1.39, 0, 1.112, 8, 0.231, 0.379);
    loop(2, 0, 1.39, 0.232, 1.013, 8, 0.117, 0.092);
    circle(8, (a) => coin(3, 1.091 * C(a), 1.39 + 1.091 * S(a), 0.216, 0.103, 0.068, 6));
  },
);
monument('docking_clamp_joint', 'Moving detail for the docking clamp', ({ b, r, loop }) => {
  loop(1, 0, 0, 0, 0.86, 16, 0.105, 0.124);
  for (const s of both) {
    b(2, [s * 0.697, 0, 0.038], [0.272, 0.629, 0.248], 1.487);
    for (const t of both) r(3, [s * 0.721, t * 0.233, 0.139], [s * 0.39, t * 0.39, 0.179], 0.088, 0.081, 1.423);
  }
});
monument(
  'cargo_sling',
  'A suspended cargo capsule passes two overhead pylons in a low gravity cargo line.',
  ({ b, r, deck, floor, coin, light }) => {
    deck(2.824, 1.542);
    for (const s of both) {
      r(2, [s * 1.292, 0.193, -0.236], [s * 0.974, 2.103, -0.219], 0.18, 0.329, 1.48);
      b(1, [s * 1.181, 0.543, -0.162], [0.403, 0.652, 0.778], 1.36);
      light(s * 1.17, 0.597, 0.25, 0.164, 0.252);
      coin(0, s * 0.989, 2.072, 0, 0.211, 0.459);
    }
    b(2, [0, 2.171, 0.246], [2.476, 0.092, 0.067], 1.526);
    b(3, [0, 1.967, 0.207], [2.146, 0.053, 0.055], 1.523);
    floor(0, 0.179, 0.123, 1.666, 0.188, 0.868, 2);
  },
);
monument('cargo_sling_joint', 'Moving detail for the cargo sling', ({ b, r, floor, coin, light }) => {
  coin(1, 0, 0, 0, 0.177, 0.167);
  coin(3, 0, 0, 0.119, 0.078, 0.086);
  for (const s of both) r(0, [s * 0.071, -0.104, 0], [s * 0.388, -0.648, 0], 0.048);
  floor(0, -1.177, 0, 0.873, 0.621, 0.592, 1);
  for (const s of both) b(2, [s * 0.284, -0.863, 0], [0.082, 0.67, 0.666], 1.35);
  light(0, -0.884, 0.291, 0.198, 0.168);
});
monument(
  'relay_dish',
  'Two horn receivers nod together along the rim of a white transmission tower.',
  ({ tower, deck, light, drum, pole }) => {
    deck(2.071, 1.543);
    tower(
      0,
      [0, 0.214, 0],
      [
        [0, 0.823],
        [0.32, 0.662],
        [0.91, 0.281],
        [1.38, 0.264],
      ],
      10,
      1.374,
    );
    for (const h of [0.447, 0.637, 1.368, 1.487]) drum(2, 0, h, 0, h < 1 ? 0.729 : 0.428, 0.092, 10);
    drum(1, 0, 0.834, 0, 0.564, 0.354, 10);
    light(0, 1.077, 0.54, 0.329, 0.171);
    pole(0, 1.579, 0, 0.711, 0.149, 2);
    drum(3, 0, 2.233, 0, 0.146, 0.151);
  },
);
monument('relay_dish_joint', 'Moving detail for the relay dish', ({ b, tower, coin }) => {
  b(1, O, [1.713, 0.135, 0.152], 1.392);
  for (const s of both) {
    coin(2, s * 0.773, 0, 0, 0.252, 0.283);
    tower(
      0,
      [s * 0.773, 0, 0.096],
      [
        [0, 0.16],
        [0.214, 0.338],
        [0.413, 0.471],
      ],
      12,
      1.38,
      front,
    );
    coin(1, s * 0.773, 0, 0.514, 0.394, 0.063);
    coin(3, s * 0.773, 0, 0.563, 0.161, 0.054);
  }
});
monument(
  'ore_separator',
  'A striped ore tumbler rolls above a conveyor between angled steel supports.',
  ({ r, deck, floor, coin, light }) => {
    deck(2.674, 1.974);
    for (const s of both) {
      for (const t of both) r(2, [s * 0.831, 0.276, t * 0.624], [s * 0.824, 1.443, 0], 0.191, 0.139, 1.382);
      floor(s * 0.863, 1.268, 0, 0.337, 0.414, 0.581, 1);
      light(s * 0.837, 1.479, 0.319, 0.181, 0.168);
    }
    floor(0, 0.223, 0.329, 2.582, 0.216, 0.772, 2);
    all(10, (i) => coin(0, -1.088 + i * 0.239, 0.317, 0.725, 0.099, 0.064, 8));
  },
);
monument('ore_separator_joint', 'Moving detail for the ore separator', ({ b, tower }) => {
  tower(
    1,
    O,
    [
      [-0.758, 0.414],
      [-0.439, 0.547],
      [0.391, 0.547],
      [0.721, 0.391],
    ],
    10,
    1.338,
    (q) => xy(PI / 2, q),
  );
  for (const x of [-0.436, 0, 0.436])
    tower(
      2,
      [x, 0, 0],
      [
        [-0.063, 0.573],
        [0.063, 0.573],
      ],
      10,
      1.413,
      (q) => xy(PI / 2, q),
    );
  circle(5, (a) => b(3, [0, 0.529 * C(a), 0.529 * S(a)], [1.018, 0.06, 0.083], 1.534, (q) => yz(a, q)));
});
monument(
  'rescue_beacon',
  'A rotating emergency lamp sweeps across a compact first-aid station.',
  ({ b, deck, floor, light, hall, gate, drum }) => {
    deck(2.451, 1.937);
    hall(0, 0.219, -0.061, 2.016, 1.136, 1.313, 0);
    gate(0, 0.215, 0.626, 0.581, 0.879);
    for (const s of both) {
      light(0.701 * s, 0.763, 0.602, 0.263, 0.316);
      b(1, [s * 0.774, 1.208, 0.62], [0.487, 0.073, 0.037], 1.312);
    }
    floor(0, 1.368, 0, 2.165, 0.148, 1.462, 1);
    floor(0, 1.499, 0.214, 0.783, 0.548, 0.654, 0);
    b(1, [0, 1.764, 0.556], [0.442, 0.132, 0.069], 1.376);
    b(1, [0, 1.764, 0.568], [0.134, 0.424, 0.069], 1.376);
    drum(2, 0, 2.023, 0.112, 0.293, 0.161, 12);
  },
);
monument('rescue_beacon_joint', 'Moving detail for the rescue beacon', ({ b, coin, dome, drum }) => {
  drum(1, 0, -0.117, 0, 0.266, 0.281);
  dome(0, 0.142, 0, 0.271, 0.183);
  for (const s of both) coin(3, 0, 0.001, 0.254 * s, 0.184, 0.118);
  for (const s of both) b(2, [s * 0.243, 0.027, 0], [0.062, 0.239, 0.331], 1.336);
});
monument(
  'listening_array',
  'A bank of directional microphones scans across a valley on a single tilting boom.',
  ({ r, deck, floor, light, drum }) => {
    deck(2.632, 1.494);
    floor(0, 0.188, 0, 2.041, 0.47, 1.014, 2);
    for (const x of [-0.578, 0, 0.578]) light(x, 0.456, 0.519, 0.327, 0.194);
    for (const s of both) {
      r(0, [s * 0.693, 0.636, 0], [0, 1.384, 0], 0.151, 0.178, 1.446);
      floor(s * 0.728, 0.607, 0, 0.373, 0.149, 0.477, 1);
    }
    drum(1, 0, 1.051, 0, 0.199, 0.639, 9);
    drum(3, 0, 1.351, 0, 0.231, 0.096);
  },
);
monument('listening_array_joint', 'Moving detail for the listening array', ({ b, r, coin }) => {
  b(2, [0, 0, -0.067], [2.473, 0.139, 0.191], 1.391);
  all(7, (i) => {
    const x = (i - 3) * 0.371;
    coin(0, x, 0, 0.068, 0.171, 0.167, 10);
    coin(2, x, 0, 0.167, 0.118, 0.053);
    coin(3, x, 0, 0.201, 0.064, 0.038);
    r(1, [x, 0.114, 0], [x, 0.409 + 0.113 * C(i * 2), 0], 0.045);
  });
});
monument(
  'radio_silo',
  'Four flat antenna panels turn above a short octagonal silo.',
  ({ deck, gate, dome, drum, pole }) => {
    deck(2.172, 1.782);
    drum(0, 0, 0.203, 0, 0.811, 1.071, 8);
    for (const h of [0.269, 0.708, 1.118]) drum(2, 0, h, 0, 0.828, 0.092, 8);
    gate(0, 0.219, 0.792, 0.439, 0.694);
    dome(0, 1.224, 0, 0.806, 0.267, 1);
    pole(0, 1.417, 0, 0.613, 0.142);
  },
);
monument('radio_silo_joint', 'Moving detail for the radio silo', ({ b, r, fin, drum }) => {
  drum(2, 0, -0.188, 0, 0.086, 0.889);
  circle(4, (a) => {
    r(1, O, pt(a, 0.641), 0.068);
    for (const t of [0, 1])
      b(t ? 3 : 2, pt(a, 0.595 + t * 0.032, 0.153), t ? [0.01, 0.619, 0.267] : [0.057, 0.745, 0.324], 1.388, (q) =>
        yaw(a, q),
      );
  });
  fin(0, 0.604, 0, 0.074, 0.132, 3);
});
monument(
  'plasma_hammer',
  'A piston drops a hot compression head onto a bright billet.',
  ({ deck, floor, light, drum, pole }) => {
    deck(2.36, 1.82, 2);
    for (const s of both) {
      pole(s * 0.844, 0.2, 0, 1.732, 0.181, 1);
      for (const h of [0.376, 1.214, 1.579]) drum(0, s * 0.844, h, 0, 0.206, 0.149, 8);
    }
    floor(0, 1.784, 0, 2.176, 0.491, 0.892, 2);
    for (const x of [-0.75, 0, 0.75]) light(x, 2.058, 0.434, 0.316, 0.091);
    floor(0, 0.203, 0.048, 1.166, 0.283, 1.133, 1);
    floor(0, 0.486, 0.04, 0.877, 0.123, 0.689, 3);
  },
);
monument('plasma_hammer_joint', 'Moving detail for the plasma hammer', ({ floor, drum }) => {
  drum(0, 0, 0.118, 0, 0.139, 0.913);
  floor(0, 0, 0, 0.922, 0.232, 0.612, 2);
  floor(0, 0.163, 0, 1.049, 0.062, 0.648, 3);
  floor(0, 0.237, 0, 0.683, 0.131, 0.567, 1);
});
monument(
  'colony_centrifuge',
  'Orbital cabins travel along a rim mounted between two concrete uprights.',
  ({ r, deck, floor, coin }) => {
    deck(2.478, 1.589, 2);
    for (const s of both) {
      r(0, [s * 0.982, 0.21, -0.193], [0, 1.477, -0.193], 0.227, 0.291, 1.246);
      floor(s * 0.921, 0.194, -0.137, 0.456, 0.359, 1.069, 1);
    }
    coin(1, 0, 1.456, 0, 0.341, 0.669);
  },
);
monument('colony_centrifuge_joint', 'Moving detail for the colony centrifuge', ({ b, r, coin, loop }) => {
  loop(0, 0, 0, 0, 0.983, 16, 0.084, 0.145);
  circle(6, (a) => {
    r(2, O, pos(a, 0.89), 0.071, 0.168, 1.371);
    b(1, pos(a, 0.923), [0.324, 0.567, 0.235], 1.441, (q) => xy(a, q));
    for (const t of [-0.18, 0, 0.18]) coin(3, ...pos(a + t, 0.936, 0.154), 0.058, 0.031, 7);
  });
  coin(3, 0, 0, 0.026, 0.208, 0.173);
});
monument(
  'airlock_stairs',
  'A boarding ramp folds up to meet the orange edge of an airlock.',
  ({ deck, floor, coin, light, hall }) => {
    deck(2.539, 2.206);
    hall(0, 0.209, -0.371, 2.201, 1.663, 1.099, 0);
    floor(0, 1.862, -0.339, 2.361, 0.217, 1.283, 2);
    for (const s of both) {
      floor(s * 0.852, 0.214, 0.168, 0.358, 1.647, 0.397, 1);
      for (const y of [0.469, 0.731, 1.509]) light(s * 0.863, y, 0.376, 0.191, 0.099);
    }
    floor(0, 0.771, 0.117, 1.106, 1.086, 0.321, 2);
    floor(0, 0.806, 0.219, 0.829, 0.818, 0.162, 1);
    light(0, 1.347, 0.301, 0.484, 0.122);
    coin(2, 0, 0.813, 0.284, 0.114, 0.311);
  },
);
monument('airlock_stairs_joint', 'Moving detail for the airlock stairs', ({ b }) => {
  b(0, [0, 0, 0.527], [0.944, 0.082, 1.096], 1.314);
  all(7, (i) => b(2, [0, 0.044, 0.084 + 0.141 * i], [0.719, 0.041, 0.059], 1.221));
  for (const s of both) b(3, [s * 0.429, 0.053, 0.556], [0.043, 0.058, 1.033], 1.583);
});
monument(
  'transfer_pipe',
  'A red parcel shuttles between two ribbed pressure towers.',
  ({ b, r, deck, light, dome, drum }) => {
    deck(2.859, 1.573);
    for (const s of both) {
      drum(2, s * 1.133, 0.191, 0, 0.376, 1.652, 10);
      for (const h of [0.271, 0.651, 1.653]) drum(1, s * 1.133, h, 0, 0.414, 0.116, 10);
      dome(s * 1.133, 1.823, 0, 0.359, 0.237, 0);
      light(s * 1.133, 1.269, 0.398, 0.127, 0.332);
    }
    for (const h of [0.933, 1.548]) r(0, [-1.026, h, 0], [1.026, h, 0], 0.11, 0.223, 1.362);
    b(2, [0, 1.241, -0.104], [1.895, 0.291, 0.171], 1.307);
  },
);
monument('transfer_pipe_joint', 'Moving detail for the transfer pipe', ({ b, floor }) => {
  floor(0, -0.159, 0, 0.596, 0.318, 0.467, 3);
  for (const s of both) b(2, [0.19 * s, 0, 0], [0.062, 0.338, 0.501], 1.41);
  b(0, [0, 0, 0.247], [0.111, 0.136, 0.054], 1.39);
});
monument(
  'bio_foundry',
  'A living sample spins in an open incubation pod between two ribbed filters.',
  ({ r, deck, dome, drum }) => {
    deck(2.614, 1.793, 2);
    for (const s of both) {
      drum(0, s * 0.914, 0.22, -0.133, 0.339, 1.297, 9);
      for (const h of [0.338, 0.57, 0.804, 1.056, 1.287]) drum(1, s * 0.914, h, -0.133, 0.353, 0.085, 9);
      dome(s * 0.914, 1.469, -0.133, 0.372, 0.416, 2);
      r(0, [s * 0.924, 1.801, -0.136], [s * 0.335, 2.066, -0.135], 0.144);
    }
    drum(2, 0, 0.212, 0, 0.613, 0.283);
    drum(1, 0, 0.483, 0, 0.541, 0.114);
    drum(3, 0, 0.597, 0, 0.398, 0.058);
    drum(2, 0, 1.912, 0, 0.609, 0.143);
    dome(0, 2.042, 0, 0.493, 0.352, 1);
  },
);
monument('bio_foundry_joint', 'Moving detail for the bio foundry', ({ r, drum }) => {
  all(11, (i) => {
    const a = i * 0.661,
      y = i * 0.094 - 0.468;
    r(i % 2 ? 0 : 3, pt(a, 0.292, y), pt(a + PI, 0.292, y), 0.045, 0.046, 1.341);
    for (const u of [a, a + PI]) {
      drum(3, 0.293 * C(u), y - 0.057, 0.293 * S(u), 0.061, 0.093, 6);
      if (i < 10) r(1, pt(u, 0.293, y), pt(u + 0.661, 0.293, y + 0.094), 0.053);
    }
  });
});
monument(
  'scanner_arch',
  'A glowing crossbar scans a shipping container from top to bottom.',
  ({ b, deck, floor, light, pole }) => {
    deck(2.415, 1.854);
    for (const s of both) {
      pole(0.885 * s, 0.226, -0.233, 1.842, 0.192, 2);
      floor(s * 0.884, 0.186, -0.217, 0.538, 0.307, 1.011, 1);
      light(s * 0.891, 1.512, -0.068, 0.166, 0.387);
    }
    floor(0, 1.969, -0.226, 2.427, 0.253, 0.993, 1);
    floor(0, 0.231, -0.231, 1.049, 0.919, 0.731, 0);
    for (const x of [-0.373, 0, 0.373]) b(2, [x, 0.693, -0.231], [0.061, 0.953, 0.763], 1.324);
    b(1, [0, 0.761, 0.164], [0.957, 0.136, 0.062], 1.297);
  },
);
monument('scanner_arch_joint', 'Moving detail for the scanner arch', ({ b, coin }) => {
  b(3, O, [1.813, 0.057, 0.079], 1.589);
  for (const s of both) {
    b(2, [s * 0.891, 0, -0.246], [0.301, 0.237, 0.764], 1.331);
    coin(3, 0.891 * s, 0, 0.151, 0.093, 0.069);
  }
});
monument(
  'hydrogen_stack',
  'Two storage tanks flank an illuminated pressure gauge with a fluttering needle.',
  ({ r, deck, coin, light, hall, dome, drum }) => {
    deck(2.653, 1.852);
    for (const s of both) {
      drum(0, s * 0.842, 0.216, -0.19, 0.429, 1.44, 10);
      dome(s * 0.842, 1.647, -0.19, 0.433, 0.383, 1);
      for (const y of [0.329, 0.694, 1.426]) drum(2, s * 0.842, y, -0.19, 0.453, 0.09, 10);
      light(s * 0.841, 1.059, 0.239, 0.138, 0.41);
      r(3, [s * 0.844, 0.415, 0.177], [s * 0.341, 0.356, 0.463], 0.087);
    }
    hall(0, 0.216, 0.269, 1.033, 1.05, 0.681, 2);
    coin(0, 0, 0.799, 0.613, 0.41, 0.083);
    coin(2, 0, 0.799, 0.661, 0.34, 0.069);
    all(9, (i) =>
      r(
        3,
        add([0, 0.8, 0.699], pos(0.416 + i * 0.28, 0.241)),
        add([0, 0.8, 0.699], pos(0.416 + i * 0.28, 0.312)),
        0.031,
      ),
    );
  },
);
monument('hydrogen_stack_joint', 'Moving detail for the hydrogen stack', ({ b, coin }) => {
  b(3, [0, 0.096, 0], [0.031, 0.429, 0.043], 1.653);
  coin(1, 0, 0, 0.031, 0.069, 0.053);
  b(0, [0, -0.076, 0], [0.102, 0.073, 0.044], 1.316);
});
