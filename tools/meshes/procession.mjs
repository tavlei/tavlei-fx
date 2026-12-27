// Terrain strikes travel down local +X. Each independently sampled
// section is built on the soil plane with a maximum width along Z.
// node tools/meshes/procession.mjs [--check]
import { workshop, both, circle, xy, yaw, yz } from './workshop.mjs';
import { add, tau, all } from './solids.mjs';
const model = workshop(import.meta.url);
const { cos: C, sin: S, PI } = Math;
const O = [0, 0, 0],
  rad = (a, r) => [r * C(a), 0, r * S(a)];
function piece(name, desc, run) {
  model('march_' + name, desc, (p) => {
    const { tower, rod, plate, box } = p;
    const foot = (w = 0.31, d = 0.97, c = 2) => plate(c, [0, 0.068, 0], w, 0.136, d, 0.042, 1.32);
    const stone = (c, x, z, h, r, t = 0, s = 0, n = 6) =>
      tower(
        c,
        [x, 0, z],
        [
          [0, 0.961 * r],
          [0.23 * h, r],
          [0.725 * h, 0.692 * r],
          [h, 0.033 * r],
        ],
        n,
        1.326,
        (v) => yz(t, xy(s, v)),
      );
    const drop = (c, q, r, h = r, turn = (v) => v) =>
      tower(
        c,
        q,
        [
          [-h, 0.059 * r],
          [-0.43 * h, 0.904 * r],
          [0.129 * h, r],
          [0.79 * h, 0.48 * r],
          [h, 0.038 * r],
        ],
        7,
        1.349,
        turn,
      );
    const hoop = (c, x, y, z, r, w, n = 12, side = false) =>
      circle(n, (a) => {
        const dot = (b) => (side ? [x, y + r * S(b), z + r * C(b)] : [x + r * C(b), y + r * S(b), z]);
        rod(c, dot(a), dot(a + tau / n), w, w, 1.37);
      });
    run({ ...p, stone, foot, drop, hoop });
  });
}
piece('fin', 'A backswept fin with pale tips and two wake ridges', ({ tower, rod, stone }) => {
  tower(
    0,
    O,
    [
      [0, 0.35, 0.131],
      [0.234, 0.279, 0.126],
      [0.673, 0.146, 0.073],
      [1.062, 0.018, 0.02],
    ],
    5,
    1.362,
    ([x, y, z]) => [x - 0.387 * y * y, y, z],
  );
  for (const s of both) {
    rod(1, [0.271, 0.085, 0.12 * s], [-0.348, 1.011, 0.04 * s], 0.074, 0.048, 1.473);
    stone(1, 0.023, 0.125 * s, 0.33, 0.094, s * 0.663, 0.556, 5);
  }
});
piece(
  'wall',
  'Two masonry courses with projecting crenellations and a polished guard rail',
  ({ foot, box, plate }) => {
    foot(0.389, 1.391);
    all(3, (i) => plate(0, [0, 0.257 + i * 0.241, 0], 0.347, 0.227, 1.283, 0.039, 1.168));
    box(2, [0, 0.872, 0], [0.429, 0.117, 1.351], 1.265);
    for (const j of [-1, 0, 1]) {
      plate(0, [0, 1.028, j * 0.474], 0.379, 0.232, 0.278, 0.051, 1.371);
      box(3, [0.179, 0.613, j * 0.417], [0.026, 0.187, 0.066], 1.384);
    }
  },
);
piece('rune_gate', 'A stone doorway with a floating cut gem at the keystone', ({ foot, plate, rod, drop }) => {
  foot(0.347, 1.581);
  for (const s of both) {
    plate(2, [0, 0.543, s * 0.611], 0.249, 0.896, 0.184, 0.038, 1.314);
    rod(1, [0, 0.94, s * 0.611], [0, 1.406, 0], 0.178, 0.197, 1.457);
    for (const y of [0.23, 0.469, 0.734, 0.917]) plate(3, [0, y, s * 0.611], 0.283, 0.073, 0.223, 0.039, 1.352);
  }
  drop(3, [0.026, 1.103, 0], 0.139, 0.267);
});
piece('fence', 'Three gilded spearheads staggered across a low crossbar', ({ tower, foot, rod }) => {
  foot(0.291, 1.244);
  for (const i of [-1, 0, 1]) {
    const z = 0.405 * i,
      h = 1.512 - 0.39 * Math.abs(i);
    tower(
      2,
      [0, 0, z],
      [
        [0, 0.053],
        [h - 0.297, 0.053],
      ],
      6,
      1.147,
    );
    tower(
      3,
      [0, h - 0.411, z],
      [
        [0, 0.061],
        [0.151, 0.143],
        [0.422, 0.009],
      ],
      5,
      1.494,
    );
    tower(
      0,
      [0, h - 0.459, z],
      [
        [0, 0.083],
        [0.079, 0.081],
      ],
      8,
      1.36,
    );
  }
  rod(0, [0, 0.41, -0.588], [0, 0.41, 0.588], 0.09);
});
piece('shells', 'An opening clam above three smaller sand-worn shells', ({ drop, tower, stone, foot }) => {
  foot(0.351, 1.063, 0);
  for (const s of both) {
    drop(0, [0, 0.434, 0.283 * s], 0.267, 0.489, (q) => yz(0.68 * s, [q[0], q[1], q[2] * 0.463]));
    stone(1, 0, s * 0.306, 0.454, 0.176, 0.921 * s, 0.191, 5);
  }
  drop(3, [0, 0.636, 0], 0.196);
});
piece(
  'pages',
  'A folded parchment rising from a book spine with illuminated lettering',
  ({ plate, box, rod, foot }) => {
    foot(0.418, 0.916);
    plate(1, [0, 0.622, 0], 0.059, 1.045, 0.79, 0.015, 1.248, (p) => xy(0.133, p));
    plate(0, [0.047, 0.623, 0], 0.066, 0.981, 0.663, 0.012, 1.423, (p) => xy(0.133, p));
    all(6, (i) =>
      box(i ? 2 : 3, [0.139 - 0.014 * i, 0.898 - 0.096 * i, 0], [0.017, 0.04, i % 2 ? 0.493 : 0.344], 1.197),
    );
    rod(3, [-0.069, 0.149, -0.374], [-0.206, 1.109, -0.374], 0.061);
  },
);
piece('fan', 'An ivory war fan with alternating copper leaves and a central rivet', ({ rod, drop, tower }) => {
  all(9, (i) => {
    const a = (i - 4) * 0.26,
      r = 0.913 + 0.206 * C(a);
    tower(
      i % 2 ? 0 : 1,
      O,
      [
        [0, 0.039],
        [r * 0.761, 0.138],
        [r, 0.171],
      ],
      4,
      1.382,
      (q) => yz(a, [q[0] * 0.41, q[1], q[2]]),
    );
    rod(2, [0.076, 0.015, 0], [0.069, r * C(a), r * S(a)], 0.029, 0.042, 1.21);
  });
  drop(3, [0, 0.133, 0], 0.156);
});
piece('ice_arch', 'Two irregular icicles leaning inward beneath three suspended crystals', ({ stone, drop }) => {
  for (const s of both) {
    stone(0, 0, 0.668 * s, 1.469, 0.203, -s * 0.464, 0.064);
    stone(1, 0.025, 0.657 * s, 0.761, 0.163, 0.17 * s, -0.051);
    drop(3, [0, 0.783, 0.283 * s], 0.093, 0.237);
  }
  drop(1, [0, 1.204, 0], 0.223, 0.362);
});
piece('lantern', 'A beaded way lamp on a crooked bracket', ({ foot, box, rod, tower, drop }) => {
  foot(0.311, 0.507);
  rod(2, [0, 0, -0.181], [0, 1.404, -0.181], 0.071);
  rod(2, [0, 1.31, -0.227], [0, 1.363, 0.383], 0.084);
  rod(3, [0, 0.931, 0.163], [0, 1.349, 0.163], 0.024);
  tower(
    1,
    [0, 0.694, 0.163],
    [
      [0, 0.14],
      [0.11, 0.221],
      [0.346, 0.214],
      [0.443, 0.089],
    ],
    8,
    1.51,
  );
  for (const y of [0.733, 1.066])
    tower(
      2,
      [0, y, 0.163],
      [
        [0, 0.188],
        [0.064, 0.19],
      ],
      9,
    );
  drop(3, [0, 0.569, 0.163], 0.059, 0.108);
});
piece('wings', 'Two ranks of silver wings opening above a broken boulder', ({ foot, stone, drop, tower }) => {
  drop(2, [0, 0.128, 0], 0.245, 0.198);
  for (const s of both)
    all(5, (i) =>
      tower(
        i % 2 ? 1 : 0,
        [i * 0.015, 0.123, s * 0.047],
        [
          [0, 0.067],
          [0.388, 0.113],
          [1.24 - 0.109 * i, 0.008],
        ],
        5,
        1.424,
        (p) => yz(s * (0.182 + 0.233 * i), p),
      ),
    );
  drop(3, [0.043, 0.523, 0], 0.113, 0.322);
});
piece('briar', 'A gnarled stem bearing bent thorns and two swollen red buds', ({ drop, stone, rod, tower }) => {
  let prev = O;
  all(6, (i) => {
    const p = [0.027 * S(i * 1.34), 0.193 * (1 + i), 0.126 * S(i * 1.82)];
    rod(0, prev, p, 0.12 - 0.012 * i, 0.115 - 0.008 * i, 1.298);
    prev = p;
    const t = i % 2 ? 1 : -1;
    tower(
      0,
      p,
      [
        [0, 0.091],
        [0.325, 0.019],
      ],
      5,
      1.319,
      (q) => yz(t * 1.293, q),
    );
    if (i % 3 === 2) drop(3, add(p, [0, 0.134, t * 0.053]), 0.138, 0.195);
  });
});
piece(
  'cannon',
  'A short siege tube set into a riveted mount with two brass cheeks',
  ({ foot, tower, box, rod, plate }) => {
    foot(0.439, 0.953);
    tower(
      2,
      O,
      [
        [0.076, 0.187],
        [0.677, 0.187],
        [0.762, 0.231],
        [0.871, 0.217],
      ],
      9,
      1.191,
      (p) => xy(-0.187, p),
    );
    tower(
      3,
      [0.166, 0.809, 0],
      [
        [0, 0.14],
        [0.142, 0.101],
      ],
      8,
      1.63,
    );
    for (const s of both) {
      plate(0, [0, 0.341, s * 0.241], 0.376, 0.477, 0.121, 0.028, 1.173);
      rod(3, [0, 0.41, s * 0.31], [0, 0.406, s * 0.39], 0.09);
    }
  },
);
piece(
  'press',
  'An industrial die breaks from a serrated track with a bright orange edge',
  ({ box, foot, rod, plate }) => {
    foot(0.356, 1.122);
    plate(0, [0, 0.344, 0], 0.256, 0.506, 0.887, 0.074, 1.294);
    plate(2, [0, 0.647, 0], 0.329, 0.226, 1.091, 0.037, 1.419);
    for (const z of [-0.412, -0.206, 0, 0.206, 0.412]) {
      box(3, [0, 0.761, z], [0.275, 0.239, 0.239], 1.387, (p) => yz(PI * 0.25, p));
      box(2, [0.135, 0.381, z], [0.037, 0.321, 0.068], 1.174);
    }
  },
);
piece('carillon', 'A row of three brass organ pipes capped in blue steel', ({ tower, foot, box, rod }) => {
  foot(0.41, 1.148);
  for (const i of [-1, 0, 1]) {
    const z = 0.341 * i,
      h = 1.061 + 0.273 * i;
    tower(
      3,
      [0, 0, z],
      [
        [0, 0.121],
        [h - 0.237, 0.111],
        [h, 0.157],
      ],
      10,
      1.321,
    );
    tower(
      2,
      [0, h, z],
      [
        [-0.043, 0.161],
        [0.016, 0.163],
      ],
      10,
      1.262,
    );
    tower(
      0,
      [0, h, z],
      [
        [0.017, 0.144],
        [0.035, 0.153],
      ],
      10,
      1.357,
    );
    box(1, [0.121, h - 0.251, z], [0.028, 0.134, 0.077], 1.544);
  }
  rod(1, [0.171, 0.344, -0.573], [0.171, 0.344, 0.567], 0.067);
});
piece('signal', 'A blue road light and two stacked chevrons above an iron pad', ({ foot, rod, box, drop }) => {
  foot(0.451, 1.211);
  for (const y of [0.432, 0.873])
    for (const s of both) {
      rod(2, [0, y, s * 0.456], [0, y + 0.313, 0], 0.188, 0.081, 1.227);
      rod(3, [0.06, y, s * 0.456], [0.061, y + 0.313, 0], 0.098, 0.126, 1.577);
    }
  drop(1, [0, 0.214, 0], 0.122);
});
piece(
  'totem',
  'A painted sun eye on a square salt pillar flanked by two horn tips',
  ({ foot, box, plate, stone, drop }) => {
    foot(0.429, 0.992);
    plate(2, [0, 0.561, 0], 0.273, 0.995, 0.557, 0.065, 1.297);
    all(3, (i) => box(i === 2 ? 3 : 1, [0, 0.236 + i * 0.134, 0], [0.329, 0.06, 0.64], 1.28));
    for (const s of both) stone(1, 0, s * 0.259, 1.33, 0.082, s * 0.161, 0.068, 5);
    drop(0, [0.092, 0.823, 0], 0.222, 0.189);
    drop(3, [0.303, 0.824, 0], 0.112, 0.133);
  },
);
piece('pawn', 'A chess pawn with a pearl neck and a wide scalloped plinth', ({ tower, drop }) => {
  tower(
    2,
    O,
    [
      [0, 0.294],
      [0.121, 0.258],
      [0.167, 0.184],
      [0.239, 0.184],
      [0.518, 0.097],
      [0.573, 0.218],
      [0.655, 0.188],
    ],
    12,
    1.424,
  );
  tower(
    3,
    [0, 0.467, 0],
    [
      [0, 0.144],
      [0.057, 0.175],
    ],
    10,
  );
  drop(0, [0, 0.809, 0], 0.22, 0.245);
});
piece('harvest', 'A pair of crossing wheat stems and two long blade leaves', ({ rod, tower, drop, foot }) => {
  for (const s of both) {
    rod(0, [0, 0, 0.146 * s], [0, 1.191, -0.192 * s], 0.037, 0.051, 1.32);
    all(6, (i) =>
      drop(i % 2 ? 1 : 3, [0.027 * (i % 2), 0.741 + i * 0.101, -s * (0.184 + i * 0.014)], 0.074, 0.134, (p) =>
        yz(-s * (i % 2 ? 0.53 : -0.671), p),
      ),
    );
    tower(
      0,
      O,
      [
        [0, 0.057],
        [0.428, 0.139],
        [0.812, 0.019],
      ],
      5,
      1.385,
      (p) => yz(s * 0.868, p),
    );
  }
});
piece('magma', 'A volcanic chimney with fractured flanks and a bright lava dome', ({ tower, stone, drop }) => {
  tower(
    2,
    O,
    [
      [0, 0.351],
      [0.307, 0.247],
      [0.785, 0.124],
      [0.847, 0.188],
    ],
    8,
    1.143,
  );
  drop(3, [0, 0.843, 0], 0.161, 0.127);
  circle(8, (a, i) =>
    tower(
      i % 2 ? 1 : 0,
      rad(a, 0.19),
      [
        [0, 0.124],
        [0.346, 0.094],
        [0.521 + 0.234 * S(a * 3), 0.037],
      ],
      5,
      1.251,
      (p) => yaw(a, xy(0.09, p)),
    ),
  );
});
piece(
  'jaws',
  'Twin rows of teeth mounted on a metal jaw with two large outer tusks',
  ({ foot, stone, tower, rod }) => {
    foot(0.417, 1.151);
    for (const s of both) {
      rod(0, [0.149 * s, 0.157, -0.523], [0.149 * s, 0.157, 0.523], 0.131);
      all(5, (i) =>
        stone(1, 0.146 * s, (i - 2) * 0.203, i === 0 || i === 4 ? 0.767 : 0.462, 0.094, 0, 0.203 * s, 5),
      );
    }
  },
);
piece(
  'arbor',
  'A pair of emerald trunks with clustered leaves meeting in a short arch',
  ({ stone, drop, rod }) => {
    for (const s of both) {
      rod(2, [0, 0, 0.537 * s], [0, 0.849, 0.453 * s], 0.141, 0.134, 1.176);
      rod(2, [0, 0.728, 0.456 * s], [0, 1.179, 0.036 * s], 0.12);
      all(5, (i) =>
        drop(
          i === 2 ? 3 : 0,
          [0.071 * S(i * 3.5), 0.921 + 0.368 * S(i * 0.75), (0.596 - i * 0.14) * s],
          0.212,
          0.227,
        ),
      );
    }
  },
);
piece('wheel', 'A rising spiked wheel with a hollow hub and radial bolts', ({ hoop, rod, tower, drop }) => {
  const r = 0.489,
    y = 0.626;
  hoop(2, 0, y, 0, r, 0.135, 12, true);
  hoop(3, 0, y, 0, 0.193, 0.084, 10, true);
  circle(12, (a, i) => {
    if (i % 2) rod(1, [0, y + 0.187 * S(a), 0.187 * C(a)], [0, y + r * S(a), r * C(a)], 0.064, 0.092, 1.321);
    tower(
      0,
      [0, y + r * S(a), r * C(a)],
      [
        [0, 0.09],
        [0.201, 0.009],
      ],
      5,
      1.449,
      (p) => yz(PI * 0.5 - a, p),
    );
  });
});
piece('squid', 'A curling hooked tentacle with a line of white suction cups', ({ rod, drop }) => {
  let prev = O;
  all(9, (i) => {
    const r = 0.185 - 0.015 * i;
    const p = [0.162 * S(i * 0.661), 0.168 * i + 0.124, 0.245 * S(i * 0.767)];
    rod(0, prev, p, r * 1.914, r * 1.911, 1.236);
    drop(0, p, r);
    drop(1, add(p, [r * 0.817, 0, 0.379 * r]), r * 0.57);
    prev = p;
  });
});
piece('mast', 'A row of tall split sails caught on two leaning spars', ({ rod, plate, box, drop }) => {
  rod(2, [0, 0, 0], [0, 1.427, 0], 0.067, 0.073);
  rod(3, [0, 1.164, -0.667], [0, 1.197, 0.667], 0.044, 0.048, 1.314);
  all(6, (i) =>
    box(
      i % 3 ? 0 : 1,
      [0.1 * S(((i + 0.5) * PI) / 6), 0.755, (i - 2.5) * 0.192],
      [0.046, 0.833 - 0.131 * (i % 2), 0.197],
      1.382,
    ),
  );
  drop(3, [0, 1.422, 0], 0.076);
});
