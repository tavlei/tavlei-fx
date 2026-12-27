// A rig sits behind the player. Frames, gems and ribbons share a local
// pivot on the spine, with the ornamental faces turned towards +Z.
// node tools/meshes/regalia.mjs [--check]
import { workshop, circle, xy, yaw, yz, front, both } from './workshop.mjs';
import { tau, all, add } from './solids.mjs';
const make = workshop(import.meta.url),
  { cos: C, sin: S, PI } = Math,
  O = [0, 0, 0];
const p = (a, r, z = 0) => [r * C(a), r * S(a), z];
function crest(id, note, build) {
  make('mantle_' + id, note, ({ tower, box: b, rod: r }) => {
    const arc = (c, R, lo = 0, hi = tau, w = 0.047, offset = O, n = 20, depth = w) =>
      all(n, (i) => {
        const next = (j) => add(offset, p(lo + ((hi - lo) * j) / n, R));
        r(c, next(i), next(i + 1), w, depth, 1.422);
      });
    const gem = (c, v, R, h = R, lean = 0, n = 5) =>
      tower(
        c,
        v,
        [
          [-h, 0.012],
          [0, R],
          [h, 0.012],
        ],
        n,
        1.511,
        (q) => xy(lean, q),
      );
    const bead = (c, v, R, n = 9) =>
      tower(
        c,
        v,
        [
          [-R, 0.012],
          [-0.53 * R, 0.864 * R],
          [0, R],
          [0.54 * R, 0.854 * R],
          [R, 0.012],
        ],
        n,
        1.392,
      );
    const disk = (c, v, R, h = 0.1, n = 15) =>
      tower(
        c,
        v,
        [
          [-0.5 * h, R],
          [0.5 * h, R],
        ],
        n,
        1.443,
        front,
      );
    const quad = (c, a, b, w = 0.09, h = 0.061) => r(c, a, b, w, h, 1.421);
    const spoke = (c, a, d, e, w = 0.05) => quad(c, p(a, d), p(a, e), w, w * 0.919);
    const spike = (c, a, d, e, w = 0.107, z = 0) => gem(c, p(a, 0.5 * (d + e), z), w, 0.5 * (e - d), a - PI / 2);
    const chain = (c, a, R, n = 3, span = 0.42) =>
      all(n, (i) => {
        const [x, y, z] = p(a, R, -0.046);
        arc(c, (span / n) * 0.465, 0, tau, 0.025, [x, y - ((i + 0.5) * span) / n, z], 7);
      });
    const feather = (c, a, b, width) => {
      const x = b[0] - a[0],
        y = b[1] - a[1],
        z = b[2] - a[2],
        L = Math.hypot(x, y, z);
      tower(
        c,
        a,
        [
          [0, width * 0.245, width * 0.224],
          [0.32 * L, width, 0.264 * width],
          [0.87 * L, width * 0.57, width * 0.119],
          [L, 0.011, 0.009],
        ],
        6,
        1.369,
        (q) => yaw(Math.atan2(z, x), xy(-Math.atan2(Math.hypot(x, z), y), q)),
      );
    };
    build({ arc, gem, bead, disk, quad, spoke, spike, chain, feather, b, r, tower });
  });
}
crest('seraph_fan', 'A fan of gilded flight feathers breathes behind the shoulders.', ({ arc, quad, feather }) => {
  for (const s of both) {
    all(6, (i) => {
      const a = 1.03 - i * 0.295;
      const pt = (r, z) => [s * r * C(a), r * S(a), z];
      feather(i % 2 ? 0 : 3, pt(0.371, 0), pt(1.64 - i * 0.065, -0.16), 0.16);
      quad(2, pt(0.351, 0.02), pt(1.13, 0.015), 0.048);
    });
    arc(3, 0.587, -0.455 + (s < 0 ? PI : 0), 1.14 + (s < 0 ? PI : 0), 0.089);
  }
  arc(0, 0.399);
});
crest(
  'gear_halo',
  'Three interleaved sets of spokes travel around a copper toothed halo.',
  ({ arc, disk, spoke, spike, b }) => {
    arc(1, 1.07, 0, tau, 0.127);
    arc(3, 0.832);
    arc(2, 0.511, 0, tau, 0.113);
    circle(18, (a, i) => {
      b(1, p(a, 1.222), [0.269, 0.204, 0.174], 1.398, (q) => xy(a, q));
      disk(3, p(a, 1.073, 0.098), 0.048, 0.054, 6);
      if (i % 3 === 0) spoke(2, a, 0.511, 1.025, 0.138);
      else if (i % 3 === 1) spike(0, a, 0.56, 1.04, 0.097);
    });
  },
);
crest(
  'charmed_moons',
  'Crescent moons travel with three small chains of stars in an open lantern frame.',
  ({ arc, gem, bead, spoke }) => {
    arc(3, 0.981, 0, tau, 0.035);
    circle(3, (a) => {
      const offset = p(a, 1.069);
      arc(0, 0.353, 0.701 + a, 5.601 + a, 0.112, offset);
      arc(3, 0.228, a + 1, a + 5.283, 0.033, offset);
      bead(3, p(a, 1.272), 0.077);
      for (const s of both) {
        spoke(1, a + s * 0.436, 0.73, 1.29, 0.036);
        for (const r of [0.795, 1.251]) gem(3, p(a + s * 0.436, r), 0.063, 0.109, a - PI * 0.5);
      }
    });
  },
);
crest(
  'beetle_shell',
  'Six emerald wing cases unfold around a bright carapace with red joints.',
  ({ arc, gem, bead, quad, feather }) => {
    for (const s of both)
      all(3, (i) => {
        const a = 0.875 - i * 0.605;
        feather(1, [s * 0.411, 0.047, 0], [s * 1.641 * C(a), 1.24 * S(a), -0.317], 0.286 - i * 0.018);
        bead(3, [s * 0.526, 0.216 - i * 0.245, 0.068], 0.132);
        quad(0, [s * 0.451, 0.19 - i * 0.239, 0.061], [s * 1.429 * C(a), 1.014 * S(a), -0.149], 0.044);
      });
    arc(2, 0.47, 0, tau, 0.124);
    gem(3, [0, 0.536, 0.094], 0.239, 0.368);
  },
);
crest(
  'opal_spearwall',
  'A comb of opal pikes rises behind a pair of turquoise guard plates.',
  ({ gem, disk, quad }) => {
    all(9, (i) => {
      const x = (i - 4) * 0.31,
        h = 1.403 - 0.093 * Math.abs(i - 4);
      quad(2, [x, -0.698, 0], [x, h - 0.306, 0], 0.046);
      gem(i % 2 === 0 ? 3 : 0, [x, h - 0.308, 0], 0.169, 0.41, 0.077 * x, 4);
      disk(1, [x, h - 0.517, 0.119], 0.069, 0.102, 6);
    });
    for (const s of both) {
      quad(1, [s * 0.339, -0.079, 0.021], [s * 1.354, 0.219, 0.04], 0.144);
      quad(3, [s * 0.439, -0.315, 0.04], [s * 1.212, -0.099, 0.051], 0.062);
    }
  },
);
crest(
  'octane_wings',
  'Four thruster nozzles point down and out from a dark crimson exoskeleton.',
  ({ gem, quad, tower }) => {
    for (const s of both)
      for (const t of both) {
        const a = 0.347 + t * 0.352;
        const v = [s * (0.938 + t * 0.256), a, 0];
        quad(2, [s * 0.19, 0, 0], v, 0.164);
        tower(
          1,
          v,
          [
            [-0.376, 0.191],
            [-0.113, 0.13],
            [0.257, 0.184],
            [0.376, 0.061],
          ],
          8,
          1.361,
          (q) => xy(-s * 0.207, q),
        );
        gem(3, add(v, [-s * 0.127, -0.578, 0]), 0.116, 0.264, -s * 0.23);
        quad(3, add(v, [-0.194, -0.148, 0.133]), add(v, [0.194, -0.148, 0.133]), 0.066);
      }
  },
);
crest(
  'thorn_mandala',
  'Two interwoven thorn stems carry alternating hooked leaves and berries.',
  ({ bead, quad, spike, feather, r }) => {
    circle(14, (a, i) => {
      const r = (i) => 0.893 + 0.121 * C(i * PI),
        v = (a, i) => p(a, r(i), 0.079 * S(3 * a));
      quad(2, v(a, i), v(a + tau / 14, i + 1), 0.077);
      quad(1, v(a, i + 1), v(a + tau / 14, i), 0.123);
      feather(1, v(a, i + 1), p(a + 0.363, 1.422), 0.137);
      spike(0, a, 0.627, 0.831, 0.055);
      if (i % 2) bead(3, p(a, 0.998, 0.062), 0.113);
    });
  },
);
crest(
  'clock_hands',
  'A rotating dial with a bent hand and twelve indexed turquoise hour stones.',
  ({ arc, gem, disk, spoke }) => {
    arc(1, 1.137, 0, tau, 0.061);
    arc(2, 0.943, 0, tau, 0.091);
    circle(12, (a, i) => {
      spoke(0, a, 0.727, 1.12, 0.063);
      gem(3, p(a, 1.147, 0.106), 0.101, 0.145, a - PI / 2, 4);
      for (const k of [-1, 1]) spoke(1, a + k * 0.163, 1.003, 1.103, 0.026);
    });
    spoke(0, 0.928, 0, 1.082, 0.095);
    spoke(3, 3.387, 0, 0.748, 0.125);
    disk(2, O, 0.159, 0.162);
    disk(3, [0, 0, 0.081], 0.073, 0.076);
  },
);
crest(
  'coral_antlers',
  'Two coral antlers sprout pearls, with an inner pair of polished ruby tines.',
  ({ bead, quad, chain, feather }) => {
    for (const s of both) {
      const v = (x, y, z = 0) => [s * x, y, z];
      quad(1, v(0.286, -0.339), v(0.961, 0.105), 0.196);
      quad(1, v(0.961, 0.105), v(1.29, 0.731), 0.139);
      for (const [x, y, u, w] of [
        [1.021, 0.258, 1.568, 0.59],
        [1.29, 0.727, 1.37, 1.287],
        [0.674, -0.079, 0.6, 1.067],
        [0.616, 0.521, 1.013, 0.893],
        [0.517, -0.221, 0.299, 0.588],
        [1.234, 0.654, 1.019, 1.421],
      ]) {
        feather(1, v(x, y), v(u, w), 0.085);
        bead(0, v(u, w, 0.051), 0.102);
      }
      chain(3, s === 1 ? 0.424 : 2.717, 1.329, 4, 0.657);
    }
  },
);
crest(
  'luminous_veil',
  'Rows of hanging teal gems and gold chains trace a curved ceremonial veil.',
  ({ arc, gem, bead, chain }) => {
    arc(1, 1.178, 0.174, PI - 0.174, 0.117);
    arc(3, 1.292, 0.089, PI - 0.089, 0.048);
    all(13, (i) => {
      const a = 0.173 + ((PI - 0.346) * i) / 12,
        r = 1.202,
        L = 0.322 + 0.516 * Math.abs(C(a));
      chain(2, a, r, 3, L);
      gem(i % 2 === 0 ? 3 : 0, [r * C(a), r * S(a) - L - 0.139, 0.017], 0.089, 0.194);
      bead(3, p(a, r, 0.071), 0.083);
    });
  },
);
crest(
  'scarlet_blades',
  'Seven scarlet knives travel edge-first around a warm iron ring.',
  ({ arc, bead, quad, feather }) => {
    arc(2, 0.792, 0, tau, 0.073);
    circle(7, (a) => {
      const grip = p(a, 0.842);
      quad(2, p(a, 0.559), grip, 0.103);
      quad(3, p(a - 0.261, 0.822), p(a + 0.221, 0.871), 0.065);
      feather(0, grip, p(a + 0.659, 1.427), 0.146);
      feather(1, grip, p(a + 0.623, 1.466, 0.071), 0.091);
      bead(3, add(grip, [0, 0, 0.087]), 0.094);
    });
  },
);
crest(
  'frozen_collar',
  'Stratified ice teeth glint below a silver torque with two high shoulders.',
  ({ arc, gem, disk, spike }) => {
    arc(0, 0.939, PI - 0.481, 2 * PI + 0.481, 0.152);
    arc(3, 0.774, PI - 0.588, 2 * PI + 0.588, 0.072);
    all(15, (i) => {
      const a = PI - 0.422 + (i * (PI + 0.844)) / 14;
      spike(i % 2 ? 0 : 3, a, 0.814, 1.13 + 0.347 * (i % 3 === 1 ? 1 : 0.517), 0.117);
      disk(1, p(a, 0.943, 0.095), 0.069, 0.049, 6);
    });
    for (const s of both) gem(3, [s * 0.792, 0.74, 0], 0.233, 0.536, s * 0.274, 4);
  },
);
crest(
  'papercraft_flock',
  'Four pairs of folded paper birds circle the player in loose formation.',
  ({ bead, quad, feather }) => {
    circle(8, (a, i) => {
      const P = (x, y, z = 0) => xy(a, [x + (i % 2 ? 0.72 : 1.227), y, z]);
      const color = i % 2 ? 0 : 3;
      for (const s of both) {
        quad(color, P(s * 0.061, -0.061), P(s * 0.241, 0.147, -0.14), 0.109, 0.049);
        quad(color, P(s * 0.223, 0.143, -0.137), P(s * 0.309, -0.017, -0.053), 0.061);
      }
      feather(2, P(0, -0.263), P(0, 0.221), 0.071);
      bead(0, P(0, 0.132), 0.077);
    });
  },
);
crest(
  'brazen_bells',
  'Seven chimes sway along an arch, each with a brass lip and a lapis bead.',
  ({ arc, bead, quad, tower }) => {
    arc(1, 1.369, 0.299, PI - 0.299, 0.083);
    all(7, (i) => {
      const a = 0.336 + ((PI - 0.672) * i) / 6,
        [x, y] = p(a, 1.357);
      const L = 0.18 + 0.45 * S(a) ** 2;
      quad(3, [x, y, 0], [x, y - L, 0], 0.031);
      tower(
        3,
        [x, y - L, 0],
        [
          [-0.342, 0.197],
          [-0.291, 0.202],
          [-0.214, 0.13],
          [-0.069, 0.127],
          [0, 0.047],
        ],
        9,
        1.381,
      );
      bead(1, [x, y - L - 0.381, 0.036], 0.073);
    });
  },
);
crest(
  'silver_web',
  'A silver web with violet knots stretches between two dark claws.',
  ({ arc, gem, bead, quad, spoke, spike }) => {
    circle(9, (a, i) => {
      spoke(0, a, 0.253, 1.467, 0.033);
      for (const R of [0.277, 0.56, 0.89, 1.247]) {
        const u = p(a, R),
          v = p(a + 0.349, R * 0.887),
          w = p(a + tau / 9, R);
        quad(0, u, v, 0.02);
        quad(0, v, w, 0.02);
        bead(1, u, 0.074, 6);
      }
      spike(3, a, 1.264, 1.548, 0.067);
    });
    for (const s of both) {
      arc(2, 0.279, PI * 0.11, PI * 1.051, 0.111, [s * 1.144, 0.267, 0.117], 9);
      gem(1, [s * 1.121, 0.244, 0.139], 0.139, 0.382);
    }
  },
);
crest(
  'sand_compass',
  'A compass rose with split points and a set of floating wedges glides across the shoulders.',
  ({ arc, quad, spoke, spike }) => {
    arc(1, 0.8, 0, tau, 0.09, O, 8);
    arc(2, 0.716, 0, tau, 0.062);
    circle(4, (a) => {
      for (const s of both) {
        quad(1, p(a, 1.502), p(a + s * 0.311, 0.814), 0.102);
        quad(3, p(a, 1.284), p(a + s * 0.174, 0.812), 0.067);
      }
      spike(3, a + 0.785, 0.568, 1.159, 0.162);
      spike(0, a, 0.299, 1.474, 0.132);
      spoke(1, a + 0.427, 0.947, 1.118, 0.047);
    });
  },
);
crest('sky_fins', 'Two blue fins flare above a comb of rippling silver fins.', ({ arc, bead, quad, feather }) => {
  for (const s of both) {
    all(8, (i) => {
      const a = 1.361 - i * 0.293;
      feather(
        i % 2 ? 3 : 0,
        [s * 0.491, 0.133 - i * 0.036, 0],
        [s * (0.533 + C(a)) * 1.08, 1.283 * S(a), -0.14],
        0.135,
      );
      quad(2, [s * 0.446, 0, 0.027], [s * (0.505 + C(a)), 1.227 * S(a), -0.106], 0.029);
    });
    arc(1, 0.326, 0.27, PI + 0.413, 0.092, [s * 0.59, -0.164, 0.117]);
    bead(3, [s * 0.59, -0.147, 0.143], 0.166);
  }
});
crest(
  'saffron_flower',
  'Eleven purple outer petals cradle an inner row of copper filaments.',
  ({ arc, bead, feather }) => {
    circle(11, (a) => {
      feather(1, p(a, 0.413), p(a, 1.549, -0.131), 0.252);
      feather(3, p(a + 0.291, 0.415, 0.021), p(a + 0.291, 1.126, 0.178), 0.085);
      bead(0, p(a + 0.291, 1.131, 0.178), 0.086);
    });
    arc(3, 0.54, 0, tau, 0.097);
    arc(1, 0.423, 0, tau, 0.038);
  },
);
crest(
  'hanging_lamps',
  'Rows of red lanterns trail the tips of two gilded arches.',
  ({ gem, disk, quad, tower }) => {
    for (const s of both) {
      const to = (i) => [s * (0.294 + 0.257 * i), 0.673 + 0.441 * S(0.853 * i), -0.03];
      for (let i = 0; i < 5; i++) {
        if (i < 4) quad(2, to(i), to(i + 1), 0.067);
        const [x, y] = to(i),
          h = y - 0.21 - i * 0.125;
        quad(0, to(i), [x, h, 0], 0.026);
        tower(
          1,
          [x, h, 0],
          [
            [-0.363, 0.08],
            [-0.229, 0.155],
            [-0.112, 0.145],
            [0, 0.074],
          ],
          8,
          1.531,
        );
        disk(3, [x, h - 0.196, 0.137], 0.089, 0.046);
        gem(3, [x, h - 0.511, 0], 0.049, 0.155);
      }
    }
  },
);
crest(
  'atom_cage',
  'Three tilted elliptical orbits carry a staggered set of charged particles.',
  ({ arc, bead, quad }) => {
    all(3, (i) => {
      const a = (i * PI) / 3,
        u = (j) => xy(a, [1.504 * C(j), 0.532 * S(j), 0.186 * C(j)]);
      all(24, (k) => quad(i % 2 ? 1 : 0, u((k * tau) / 24), u(((k + 1) * tau) / 24), 0.042));
      for (const t of [0, PI]) bead(3, u(t + 0.341 * i), 0.164);
    });
    arc(1, 0.321, 0, tau, 0.092);
  },
);
crest('solar_jaws', 'Two rows of jagged sun teeth surround a dense maroon arch.', ({ arc, disk, spike }) => {
  for (const s of both) {
    const q = s === 1 ? 0 : PI;
    arc(2, 1.274, 0.194 + q, PI - 0.194 + q, 0.109);
    arc(1, 1.173, 0.283 + q, PI - 0.283 + q, 0.093);
    all(9, (i) => {
      const a = q + 0.284 + i * 0.321;
      spike(3, a, 0.722 - 0.135 * (i % 2), 1.196, 0.099);
      spike(1, a + 0.075, 1.289, 1.559, 0.113);
      disk(3, p(a, 1.23, 0.094), 0.06, 0.055, 6);
    });
  }
});
crest(
  'acorn_chain',
  'An oak wreath sends turquoise leaves and copper acorns around the caster.',
  ({ arc, feather, tower }) => {
    arc(2, 1.041, 0, tau, 0.084);
    circle(10, (a) => {
      const v = p(a, 1.074, 0.06);
      tower(
        1,
        v,
        [
          [-0.234, 0.015],
          [-0.136, 0.126],
          [0.05, 0.145],
          [0.133, 0.115],
        ],
        8,
        1.416,
        (q) => xy(a + PI * 0.5, q),
      );
      tower(
        0,
        v,
        [
          [0.051, 0.146],
          [0.117, 0.145],
          [0.171, 0.035],
        ],
        7,
        1.381,
        (q) => xy(a + PI * 0.5, q),
      );
      feather(3, p(a + 0.137, 1.021), p(a + 0.55, 1.401), 0.134);
      feather(3, p(a + 0.137, 1.04), p(a + 0.418, 0.571), 0.072);
    });
  },
);
crest(
  'snow_spindle',
  'Six forked ice spears alternate with thin shards along a bright blue spindle.',
  ({ arc, gem, quad, spike }) => {
    arc(3, 0.541, 0, tau, 0.055, O, 6);
    circle(6, (a) => {
      spike(0, a, 0.269, 1.543, 0.093);
      for (const s of both) {
        for (const L of [0.6, 0.909]) quad(3, p(a, L), p(a + s * 0.225, L + 0.362), 0.073);
      }
      spike(3, a + 0.524, 0.531, 0.945, 0.137);
      gem(1, p(a, 0.552, 0.109), 0.079, 0.17, a - PI * 0.5, 4);
    });
  },
);
crest(
  'hive_suns',
  'Interlocked hexagonal cells catch light in a band behind the caster.',
  ({ arc, gem, bead, disk }) => {
    for (const s of both) {
      for (const [x, y] of [
        [0.59, 0],
        [1.065, 0.274],
        [1.065, -0.274],
        [1.066, 0.824],
        [0.591, 0.549],
        [0.592, -0.549],
        [1.065, -0.826],
      ]) {
        const v = [s * x, y, 0];
        arc(3, 0.313, 0, tau, 0.047, v, 6);
        if (y !== 0 && Math.abs(y) < 0.7) disk(1, [s * x, y, -0.045], 0.254, 0.076, 6);
        else gem(0, [s * x, y, 0.068], 0.108, 0.196, 0, 6);
      }
      bead(3, [s * 1.057, 0.275, 0.048], 0.133);
    }
  },
);
