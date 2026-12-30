// The emitter socket is at the origin and the plume follows local +X.
// Bodies are static meshes. All moving payloads are independent particles.
// node tools/meshes/nozzles.mjs [--check]
import { workshop, xy, front, both, circle } from './workshop.mjs';
import { all } from './solids.mjs';
const { PI, cos: C, sin: S } = Math,
  make = workshop(import.meta.url);
const muzzle = (key, note, build) =>
  make('pipe_' + key, note, (p) => {
    const { tower, rod: r, box: b, plate } = p;
    const gun = (c, sections, n = 12, y = 0, z = 0) =>
      tower(c, [0, y, z], sections, n, 1.341, (q) => xy(-PI / 2, q));
    const lock = (x, R = 0.232, w = 0.073, c = 2) =>
      gun(c, [
        [x - w * 0.5, R],
        [x + w * 0.5, R],
      ]);
    const stud = (c, x, y, z, R = 0.078) =>
      tower(
        c,
        [x, y, z],
        [
          [-0.053, R],
          [0.057, R],
        ],
        9,
        1.467,
        front,
      );
    const gem = (c, x, y, z, R = 0.087, h = R * 1.21) =>
      tower(
        c,
        [x, y, z],
        [
          [-h, 0.016],
          [0, R],
          [h, 0.016],
        ],
        6,
        1.562,
      );
    const grip = (x, h = 0.441, color = 2) => {
      r(color, [x, -0.014, 0], [x - 0.146, -h, 0], 0.178, 0.18, 1.372);
      b(1, [x - 0.138, -h, 0], [0.239, 0.084, 0.208], 1.357, (q) => xy(-0.16, q));
    };
    const fins = (n, x, R, y, w = 0.085, c = 1) =>
      circle(n, (a) => r(c, [x, R * C(a), R * S(a)], [y, 1.714 * R * C(a), 1.714 * R * S(a)], w, w * 0.74, 1.396));
    const orb = (c, x, y, z, R = 0.235) =>
      tower(
        c,
        [x, y, z],
        [
          [-R, 0.018],
          [-0.774 * R, 0.683 * R],
          [0, R],
          [0.754 * R, 0.691 * R],
          [R, 0.018],
        ],
        10,
        1.335,
      );
    const hoop = (c, x, y, z, R, w = 0.044, n = 12) =>
      circle(n, (a) =>
        r(
          c,
          [x + R * C(a), y + R * S(a), z],
          [x + R * C(a + (2 * PI) / n), y + R * S(a + (2 * PI) / n), z],
          w,
          w,
          1.327,
        ),
      );
    build({ b, r, plate, tower, gun, lock, stud, gem, grip, fins, orb, hoop });
    lock(-0.045, 0.117, 0.087, 3);
  });
muzzle('dragon_furnace', 'Emitter for the dragon furnace stream', ({ r, gun, stud, gem, fins }) => {
  gun(
    1,
    [
      [-1.264, 0.068],
      [-0.92, 0.397],
      [-0.561, 0.315],
      [-0.364, 0.229],
      [-0.147, 0.207],
      [-0.073, 0.133],
    ],
    8,
  );
  for (const s of both) {
    stud(2, -0.679, 0.133, s * 0.282, 0.102);
    stud(3, -0.661, 0.154, s * 0.322, 0.047);
    r(3, [-0.81, 0.273, 0.16 * s], [-1.27, 0.613, 0.24 * s], 0.127, 0.09, 1.5);
    r(2, [-0.547, -0.171, 0.168 * s], [-0.153, -0.248, 0.144 * s], 0.088);
    all(3, (i) => gem(0, -0.22 - i * 0.09, -0.161, 0.184 * s, 0.045, 0.106));
  }
  fins(6, -0.87, 0.305, -1.358, 0.104, 2);
});
muzzle('arctic_needle', 'Emitter for the arctic needle stream', ({ gun, lock, gem, fins }) => {
  gun(
    2,
    [
      [-1.318, 0.096],
      [-0.376, 0.151],
      [-0.117, 0.113],
    ],
    7,
  );
  fins(5, -0.759, 0.269, -0.135, 0.123, 3);
  fins(5, -0.743, 0.311, -1.209, 0.159, 0);
  lock(-0.737, 0.398, 0.094, 1);
  gem(3, -0.746, 0, 0.383, 0.15, 0.22);
  lock(-1.186, 0.163, 0.104, 1);
});
muzzle('brass_blizzard', 'Emitter for the brass blizzard stream', ({ b, gun, lock, stud, grip }) => {
  gun(
    1,
    [
      [-1.529, 0.214],
      [-1.287, 0.269],
      [-0.397, 0.209],
      [-0.163, 0.329],
      [-0.098, 0.318],
    ],
    10,
  );
  grip(-0.938);
  stud(2, -0.731, 0, 0.238, 0.285);
  stud(0, -0.733, 0, 0.313, 0.218);
  stud(3, -0.733, 0, 0.381, 0.122);
  for (const x of [-0.256, -1.238]) lock(x, 0.294);
  b(2, [-1, 0.312, 0], [0.516, 0.123, 0.187], 1.371);
});
muzzle('bubble_bellows', 'Emitter for the bubble bellows stream', ({ gun, grip, orb, hoop }) => {
  gun(1, [
    [-1.4, 0.091],
    [-0.826, 0.064],
    [-0.471, 0.122],
    [-0.091, 0.126],
  ]);
  orb(3, -0.832, 0.045, 0, 0.31);
  hoop(2, -0.828, 0.05, 0.057, 0.362, 0.064);
  hoop(0, -0.203, 0, 0, 0.283, 0.059);
  orb(0, -0.91, 0.176, 0.231, 0.072);
  grip(-1.178, 0.333);
});
muzzle('acid_hose', 'Emitter for the acid hose stream', ({ b, tower, gun, lock, grip }) => {
  gun(
    2,
    [
      [-1.283, 0.117],
      [-0.489, 0.19],
      [-0.093, 0.119],
    ],
    8,
  );
  b(1, [-0.631, 0.116, 0], [0.362, 0.503, 0.369], 1.416);
  grip(-0.827, 0.482);
  tower(
    0,
    [-0.702, 0.265, 0],
    [
      [0, 0.141],
      [0.16, 0.273],
      [0.493, 0.233],
      [0.543, 0.119],
    ],
    8,
    1.239,
  );
  b(3, [-0.716, 0.572, 0.239], [0.254, 0.171, 0.034], 1.493);
  lock(-0.176, 0.173, 0.171, 3);
});
muzzle('hellhound_breath', 'Emitter for the hellhound breath stream', ({ gun, lock, stud, fins }) => {
  gun(
    2,
    [
      [-1.341, 0.115],
      [-0.827, 0.373],
      [-0.318, 0.188],
      [-0.061, 0.139],
    ],
    9,
  );
  for (const y of [-0.237, 0, 0.237]) {
    gun(
      1,
      [
        [-0.641, 0.084],
        [-0.118, 0.126],
      ],
      8,
      y,
      0,
    );
    stud(3, -0.454, y, 0.169, 0.059);
  }
  fins(7, -0.898, 0.314, -1.359, 0.121, 1);
  lock(-0.688, 0.347, 0.117, 3);
});
muzzle('spring_gale', 'Emitter for the spring gale stream', ({ gun, gem, orb, hoop }) => {
  gun(
    2,
    [
      [-1.481, 0.064],
      [-0.461, 0.108],
      [-0.086, 0.062],
    ],
    7,
  );
  all(6, (i) => {
    const q = i % 2 ? -1 : 1;
    gem(1, -0.352 - i * 0.167, q * 0.129, 0, 0.115 + i * 0.009, 0.092 + 0.039 * i);
  });
  orb(3, -0.443, 0, 0.062, 0.19);
  hoop(0, -0.441, 0, 0.074, 0.278, 0.05);
});
muzzle('maple_breath', 'Emitter for the maple breath stream', ({ r, gun, lock, gem }) => {
  gun(2, [
    [-1.518, 0.082],
    [-0.762, 0.091],
    [-0.112, 0.054],
  ]);
  for (const s of both) {
    r(1, [-0.181, 0, 0], [-1.109, s * 0.417, 0], 0.142, 0.146, 1.341);
    r(3, [-0.714, s * 0.234, 0], [-0.254, s * 0.521, 0.019], 0.092);
  }
  gem(3, -0.496, 0, 0.162, 0.148, 0.241);
  lock(-1.188, 0.144, 0.173, 1);
});
muzzle('star_dust', 'Emitter for the star dust stream', ({ r, gun, lock, orb, hoop }) => {
  gun(2, [
    [-1.501, 0.073],
    [-0.312, 0.081],
    [-0.086, 0.063],
  ]);
  hoop(3, -0.511, 0, 0, 0.346, 0.079, 12);
  circle(8, (a) => r(0, [-0.511, 0, 0], [-0.511 + 0.529 * C(a), 0.529 * S(a), 0], 0.084));
  orb(3, -0.512, 0, 0.092, 0.19);
  lock(-1.322, 0.136, 0.131, 3);
});
muzzle('spore_pump', 'Emitter for the spore pump stream', ({ gun, fins, orb }) => {
  gun(2, [
    [-1.329, 0.107],
    [-0.617, 0.124],
    [-0.079, 0.072],
  ]);
  for (const s of both) {
    orb(1, -0.843, 0.157 * s, 0, 0.268);
    orb(3, -0.734, 0.317 * s, 0.161, 0.085);
  }
  orb(0, -0.429, 0.016, 0.093, 0.149);
  fins(7, -0.384, 0.112, -0.15, 0.066, 1);
});
muzzle('brine_spout', 'Emitter for the brine spout stream', ({ r, gun, lock, stud, grip }) => {
  gun(0, [
    [-1.436, 0.256],
    [-1.033, 0.258],
    [-0.658, 0.143],
    [-0.237, 0.102],
    [-0.07, 0.079],
  ]);
  grip(-0.677);
  for (const x of [-1.401, -1.023, -0.884]) lock(x, 0.277, 0.109, 2);
  for (const y of [-0.17, 0.17]) r(3, [-0.392, 0, 0], [-0.143, y, 0], 0.097);
  stud(1, -1.214, 0, 0.235, 0.131);
});
muzzle('sonar_train', 'Emitter for the sonar train stream', ({ gun, lock, grip }) => {
  gun(
    0,
    [
      [-1.371, 0.061],
      [-0.893, 0.096],
      [-0.594, 0.133],
      [-0.312, 0.241],
      [-0.12, 0.432],
    ],
    14,
  );
  lock(-0.166, 0.451, 0.102, 2);
  for (const x of [-0.613, -0.813, -1.113]) lock(x, 0.153, 0.059, 3);
  grip(-0.918, 0.342);
});
muzzle('raven_stream', 'Emitter for the raven stream stream', ({ r, gun, gem }) => {
  gun(
    2,
    [
      [-1.521, 0.077],
      [-0.38, 0.124],
      [-0.117, 0.081],
    ],
    6,
  );
  for (const s of both) {
    r(1, [-0.31, 0, 0], [-1.129, 0.513 * s, 0], 0.148);
    for (const i of [0, 1, 2])
      r(
        2,
        [-0.451 - i * 0.198, (0.142 + 0.093 * i) * s, 0],
        [-1.122 - i * 0.156, (0.152 + 0.181 * i) * s, 0],
        0.076,
      );
  }
  gem(3, -0.387, 0.02, 0.138, 0.099, 0.148);
});
muzzle('pollen_jet', 'Emitter for the pollen jet stream', ({ gun, lock, gem, orb }) => {
  gun(2, [
    [-1.443, 0.094],
    [-0.44, 0.072],
    [-0.108, 0.072],
  ]);
  circle(7, (a) => gem(0, -0.46 + 0.308 * C(a), 0.301 * S(a), 0, 0.132, 0.168));
  orb(3, -0.451, 0, 0.164, 0.172);
  gem(1, -1.012, 0.079, 0, 0.125, 0.272);
  lock(-1.331, 0.154, 0.083, 1);
});
muzzle('needle_barrage', 'Emitter for the needle barrage stream', ({ b, r, gun, lock, grip }) => {
  gun(
    2,
    [
      [-1.428, 0.189],
      [-0.461, 0.208],
      [-0.104, 0.09],
    ],
    7,
  );
  for (const y of [-0.131, 0.131]) r(1, [-0.974, y, 0], [-0.131, y, 0], 0.093, 0.412, 1.283);
  all(6, (i) => b(0, [-0.814 - 0.087 * i, 0.091, 0.207], [0.041, 0.231, 0.047], 1.39, (q) => xy(0.319, q)));
  grip(-1.151);
  lock(-0.333, 0.262, 0.086, 3);
});
muzzle('storm_coil', 'Emitter for the storm coil stream', ({ gun, lock, grip, fins }) => {
  gun(2, [
    [-1.341, 0.147],
    [-0.461, 0.179],
    [-0.103, 0.053],
  ]);
  for (const x of [-1.18, -0.541]) lock(x, 0.282, 0.137, 1);
  all(6, (i) => lock(-1.041 + i * 0.092, 0.237, 0.041, 3));
  fins(6, -0.516, 0.201, -0.153, 0.074, 0);
  grip(-1.226);
});
muzzle('mirror_shards', 'Emitter for the mirror shards stream', ({ r, gun, gem, orb }) => {
  gun(2, [
    [-1.456, 0.107],
    [-0.467, 0.17],
    [-0.08, 0.112],
  ]);
  for (const x of [-1.03, -0.787, -0.519]) gem(1, x, 0, 0, 0.223, 0.412 + 0.11 * C(8 * x), 4);
  for (const s of both) r(3, [-1.243, s * 0.09, 0], [-0.186, s * 0.14, 0], 0.051);
  orb(0, -0.51, 0, 0.182, 0.11);
});
muzzle('moon_dust', 'Emitter for the moon dust stream', ({ r, gun, lock, orb }) => {
  gun(
    1,
    [
      [-1.434, 0.061],
      [-0.302, 0.062],
      [-0.071, 0.053],
    ],
    6,
  );
  all(11, (i) => {
    const a = 0.812 + i * 0.43,
      x = (a) => -0.338 + 0.474 * C(a);
    r(3, [x(a), 0.474 * S(a), 0], [x(a + 0.43), 0.474 * S(a + 0.43), 0], 0.124, 0.136, 1.493);
  });
  orb(0, -0.258, 0.037, 0, 0.136);
  for (const x of [-1.166, -1.29]) lock(x, 0.131, 0.06, 0);
});
muzzle('spin_cutter', 'Emitter for the spin cutter stream', ({ r, gun, stud, grip }) => {
  gun(
    0,
    [
      [-1.32, 0.121],
      [-0.567, 0.235],
      [-0.106, 0.111],
    ],
    7,
  );
  stud(2, -0.73, 0.013, 0.124, 0.378);
  stud(1, -0.729, 0.012, 0.211, 0.204);
  circle(10, (a) =>
    r(
      2,
      [-0.729 + 0.287 * C(a), 0.287 * S(a), 0.178],
      [-0.729 + 0.473 * C(a + 0.273), 0.473 * S(a + 0.273), 0.179],
      0.098,
    ),
  );
  grip(-1.119);
});
muzzle('paint_spray', 'Emitter for the paint spray stream', ({ tower, gun, lock, grip, orb }) => {
  gun(1, [
    [-1.446, 0.152],
    [-0.549, 0.237],
    [-0.071, 0.091],
  ]);
  grip(-0.964);
  for (const x of [-0.61, -0.824, -1.048]) {
    tower(
      0,
      [x, 0.192, 0],
      [
        [0, 0.092],
        [0.461, 0.083],
      ],
      8,
      1.412,
    );
    orb(x < -0.967 ? 3 : x < -0.803 ? 2 : 1, x, 0.618, 0, 0.117);
  }
  lock(-0.276, 0.172, 0.141, 2);
});
muzzle('silk_stream', 'Emitter for the silk stream stream', ({ r, gun, lock, stud }) => {
  gun(0, [
    [-1.478, 0.067],
    [-0.41, 0.113],
    [-0.086, 0.042],
  ]);
  lock(-0.562, 0.258, 0.119, 1);
  lock(-1.216, 0.252, 0.117, 1);
  gun(3, [
    [-1.167, 0.223],
    [-0.602, 0.223],
  ]);
  for (const s of both) {
    r(2, [-0.642, 0, 0], [-0.352, 0.316 * s, 0], 0.059);
    r(2, [-0.108, 0, 0], [-0.352, 0.316 * s, 0], 0.058);
  }
  stud(1, -0.353, 0, 0, 0.109);
});
muzzle('ember_moths', 'Emitter for the ember moths stream', ({ b, r, gun, orb }) => {
  gun(2, [
    [-1.428, 0.077],
    [-0.126, 0.087],
  ]);
  for (const s of both) {
    orb(1, -0.713, s * 0.253, 0, 0.244);
    orb(3, -0.45, s * 0.147, 0, 0.15);
    r(2, [-0.257, s * 0.08, 0], [-0.178, s * 0.312, 0], 0.047);
  }
  b(3, [-0.73, 0, 0.138], [0.743, 0.084, 0.093], 1.244);
});
muzzle('dust_blaster', 'Emitter for the dust blaster stream', ({ b, gun, lock, grip }) => {
  gun(
    1,
    [
      [-1.477, 0.171],
      [-0.932, 0.322],
      [-0.362, 0.279],
      [-0.104, 0.175],
    ],
    9,
  );
  grip(-1.074, 0.543);
  for (const x of [-0.896, -0.544]) lock(x, 0.332, 0.084);
  for (const s of both) b(0, [-0.726, 0.046, s * 0.311], [0.213, 0.213, 0.069], 1.496, (q) => xy(0.765, q));
  lock(-0.19, 0.225, 0.134, 2);
});
muzzle('garnet_whip', 'Emitter for the garnet whip stream', ({ r, gun, lock, gem, orb }) => {
  gun(
    2,
    [
      [-1.461, 0.052],
      [-0.4, 0.137],
      [-0.106, 0.061],
    ],
    6,
  );
  for (const s of both) {
    r(0, [-0.587, 0, 0], [-0.927, s * 0.547, -0.027], 0.126);
    r(1, [-0.803, s * 0.382, 0], [-0.211, s * 0.144, 0.045], 0.073);
  }
  orb(1, -0.443, 0, 0, 0.231);
  gem(3, -0.434, 0, 0.19, 0.124, 0.196, 4);
  lock(-1.335, 0.144, 0.111, 3);
});
