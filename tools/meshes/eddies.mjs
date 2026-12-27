// Moving sculpted ribbons. Sweep a closed, tapered section along each 3D curve.
// Local tangent, transverse axis and thickness form a right-handed frame,
// with the first cap facing the negative tangent.
// node tools/meshes/eddies.mjs [--check]
import { modelWriter, add, mul, unit, cross, all, tau } from './solids.mjs';
import { yaw, xy, yz, both, circle } from './workshop.mjs';
const model = modelWriter(import.meta.url);
const { cos: C, sin: S, PI, abs, exp, sqrt } = Math;
const R = (a, r, h = 0) => [r * C(a), h, r * S(a)];
const W = (t) => 0.012 + 0.988 * S(PI * t) ** 0.684;
const bell = (x, s) => exp((-x * x) / (2 * s * s));
const spin = (A, B, a) => add(mul(A, C(a)), mul(B, S(a)));
function whirl(id, title, draw) {
  model('eddy_' + id, title, ({ material, stack, lathe }) => {
    function sweep(band, num, path, width, depth, roll = () => 0, guide = () => [0, 1, 0], gain = 1.52) {
      material(band);
      const steps = all(num + 1, (i) => {
        const t = i / num,
          p = path(t);
        const dir = unit(add(path(t + 0.0001), mul(path(t - 0.0001), -1)));
        const across = unit(cross(guide(t), dir));
        const flat = cross(across, dir);
        const turn = roll(t);
        const a = mul(spin(across, flat, turn), width(t)),
          b = mul(spin(across, flat, turn + PI * 0.5), depth(t));
        return [add(p, a), add(p, b), add(p, mul(a, -1)), add(p, mul(b, -1))];
      });
      stack(steps, gain);
    }
    const ribbon = (band, path, r, num = 30, roll = () => 0, guide = () => [0, 1, 0]) =>
      sweep(
        band,
        num,
        path,
        (t) => r * W(t),
        (t) => 0.014 + r * 0.148 * W(t),
        roll,
        guide,
      );
    function drop(band, pos, h, r = h, turn = (p) => p, gain = 1.41) {
      material(band);
      lathe(
        [
          [-h, 0.098 * r],
          [-0.27 * h, 0.913 * r],
          [0.24 * h, r],
          [h, 0.066 * r],
        ],
        6,
        gain,
        (p) => add(pos, turn(p)),
      );
    }
    draw({ ribbon, sweep, drop });
  });
}
whirl('corkscrew', 'A trio of frayed copper streamers flaring at the lip of a waterspout', ({ ribbon, drop }) => {
  circle(3, (a, i) => {
    const line = (t, r) => R(a + tau * 1.413 * t, 0.137 + r * t * t + 0.044 * S(19 * t), -0.885 + 2.132 * t);
    ribbon(
      i === 1 ? 3 : 1,
      (t) => line(t, 1.021),
      0.163,
      45,
      (t) => 0.56 + 1.112 * t,
    );
    ribbon(
      0,
      (t) => add(line(t, 1.084), [0, -0.134, 0]),
      0.043,
      42,
      (t) => 1.21,
    );
    drop(3, line(0.959, 1.148), 0.124, 0.075);
  });
});
whirl('starfish', 'Five curling arms of tide with a pearl riding each crest', ({ ribbon, drop }) => {
  circle(5, (a, i) => {
    const line = (t, off) =>
      R(a + 2.431 * t + 0.065 * S(5 * t), 0.119 + 1.193 * t + off, 0.315 * S(t * 6.147) + 0.165 * t);
    ribbon(
      i % 2 ? 0 : 1,
      (t) => line(t, 0),
      0.231,
      30,
      (t) => t * 2.413 - 0.4,
    );
    ribbon(
      2,
      (t) => add(line(t, -0.147), [0, -0.064, 0]),
      0.131,
      32,
      (t) => 1.572 * t - 0.361,
    );
    ribbon(3, (t) => line(t, 0.154), 0.05, 27);
    drop(1, add(line(0.82, 0), [0.013, 0.152, 0.036]), 0.128);
  });
  drop(3, [0, 0.076, 0], 0.475, 0.235);
});
whirl(
  'torus_knot',
  'A braided trefoil knot tracing a tilted torus with a suspended hexagonal bead',
  ({ sweep, drop }) => {
    for (const s of both)
      sweep(
        s === 1 ? 1 : 3,
        102,
        (t) => xy(0.556, R(2 * tau * t, 0.763 + 0.298 * C(3 * tau * t) + s * 0.081, 0.427 * S(3 * tau * t))),
        () => 0.118,
        () => 0.091,
        (t) => S(t * tau * 6),
      );
    drop(0, [0, 0, 0], 0.374, 0.261);
  },
);
whirl('razor', 'Alternating inward and outward hooked scythes turning on one axle', ({ ribbon, drop }) => {
  circle(8, (a, i) => {
    const s = i % 2 === 0 ? -1 : 1;
    const path = (t) => R(a + 1.603 * t, 0.316 + 0.982 * S(1.867 * t), s * (0.105 + 0.429 * t));
    ribbon(s === 1 ? 0 : 2, path, 0.178, 23, (t) => 1.212 * t);
    ribbon(
      s === 1 ? 3 : 1,
      (t) => add(path(t), [0, 0.117 * s, 0]),
      0.073,
      21,
      (t) => 1.536,
    );
    drop(3, R(a, 0.344), 0.106, 0.091);
  });
  drop(2, [0, 0, 0], 0.354, 0.411);
});
whirl('ribbon_cage', 'Five angled archways threaded with gold winding into a cage', ({ ribbon, drop }) => {
  circle(5, (a, i) => {
    const line = (t, r) => R(a + 2.31 * t, 0.176 + r * S(t * PI), -0.844 + 2.13 * t);
    ribbon(
      i % 2 ? 1 : 0,
      (t) => line(t, 0.811),
      0.149,
      23,
      (t) => PI * t + 0.38,
    );
    ribbon(
      3,
      (t) => line(t, 0.988),
      0.041,
      23,
      (t) => PI * t,
    );
  });
  for (const y of [-0.85, 1.264]) drop(3, [0, y, 0], 0.18, 0.247);
});
whirl('anemone', 'Three tiers of curling sea grass swept outwards from a purple heart', ({ ribbon, drop }) => {
  circle(15, (a, i) => {
    const h = 0.618 + 0.28 * (i % 3),
      r = 1.163 - 0.298 * (i % 3);
    ribbon(
      [3, 0, 1][i % 3],
      (t) => R(a + 1.312 * t + 0.17 * S(6 * t + i), 0.094 + t * r, -0.573 + h * t + 0.19 * S(8 * t)),
      0.136,
      19,
      (t) => 0.681 + 1.469 * t,
    );
  });
  drop(1, [0, 0.222, 0], 0.524, 0.243);
});
whirl('dune', 'Broken coils of sunlit sand across a hollow dust devil', ({ ribbon, drop }) => {
  all(8, (i) => {
    const h = i * 0.256 - 0.766,
      r = 0.393 + 0.676 * sqrt(abs(h));
    ribbon(
      [0, 3, 1][i % 3],
      (t) => R(i * 1.77 + t * 4.713, r + 0.066 * S(t * 8 + i), h + 0.273 * t),
      0.171,
      26,
      (t) => 1.072 + 0.373 * S(6 * t),
    );
    all(3, (j) => drop(j % 2 ? 2 : 3, R(i * 1.77 + j * 1.636, r + 0.105, h + 0.094 * j), 0.083, 0.079));
  });
});
whirl(
  'event_horizon',
  'A black core circled by a warped tilted accretion disc and a polar arc',
  ({ ribbon, drop }) => {
    drop(2, [0, 0.143, 0], 0.641, 0.667, (p) => p, 0.564);
    circle(4, (a, i) =>
      ribbon(
        i % 2 ? 1 : 3,
        (t) => xy(0.376, R(a + 3.185 * t, 0.694 + 0.636 * t, 0.115 * S(t * 6.283 + a))),
        0.149,
        31,
        (t) => 0.367 * C(4 * t),
      ),
    );
    for (const s of both)
      ribbon(
        0,
        (t) => yz(1.19, R(t * 4.491 + s * 1.576, 0.838, 0.348 * t)),
        0.057,
        37,
        (t) => 2.323 * t,
      );
  },
);
whirl('wingbeats', 'Climbing pairs of silver feathers, each split around a gold quill', ({ ribbon }) => {
  circle(6, (a) => {
    const line = (t, r) => R(a + 1.314 * t, 0.316 + 0.737 * t + r, -0.563 + 1.554 * t);
    ribbon(3, (t) => line(t, 0), 0.044, 23);
    ribbon(
      2,
      (t) => add(line(t, -0.04), [0, -0.114, 0]),
      0.311,
      28,
      (t) => 0.14 * t + 0.18,
    );
    for (const s of both)
      ribbon(
        s === 1 ? 0 : 1,
        (t) => line(t, s * 0.149 * S(PI * t)),
        0.126,
        24,
        (t) => -0.415 * s + 0.091,
      );
    all(3, (i) =>
      ribbon(
        1,
        (t) => line(0.173 + i * 0.146 + t * 0.222, t * 0.293),
        0.064,
        11,
        (t) => -0.918,
      ),
    );
  });
});
whirl('blossom', 'Double flower of inward-rolled petals caught by a rotating updraft', ({ ribbon, drop }) => {
  circle(10, (a, i) => {
    const k = i % 2 ? 1 : 0.62;
    ribbon(
      i % 2 ? 0 : 1,
      (t) => R(a + 0.702 * t, 0.097 + k * 1.151 * S(2.225 * t), -0.563 + (i % 2 ? 1.192 : 1.652) * t),
      0.327 * k,
      26,
      (t) => 1.46 - 1.956 * t,
    );
    drop(3, R(a, k * 0.811, 0.243), 0.113, 0.064);
  });
  circle(5, (a) => drop(3, R(a, 0.203, 0.376), 0.459, 0.118));
});
whirl('twin_coil', 'Twin helices stitched across the gap by variegated rungs', ({ sweep, drop }) => {
  const f = (t) => R(2.458 * PI * t, 0.619 + 0.128 * C(t * tau), -0.887 + 2.131 * t);
  for (const s of both)
    sweep(
      s === 1 ? 1 : 0,
      58,
      (t) => yaw((s * PI) / 2, f(t)),
      (t) => 0.122 * W(t),
      () => 0.109,
      (t) => 4.712 * t,
    );
  all(9, (i) => {
    const t = (i + 0.5) / 9,
      [x, h, z] = f(t);
    const from = yaw(PI * 0.5, [x, 0, z]);
    sweep(
      i % 2 ? 2 : 3,
      4,
      (v) => add(mul(from, v * 2 - 1), [0, h, 0]),
      () => 0.048,
      () => 0.048,
    );
    drop(3, add(from, [0, h, 0]), 0.149, 0.127);
  });
});
whirl('clockface', 'Orbiting clock with a broken dial, twelve marks and two curved hands', ({ ribbon, drop }) => {
  const tilt = (p) => yz(0.939, p);
  drop(2, tilt([0, -0.049, 0]), 0.084, 0.916, tilt, 1.114);
  circle(12, (a) => ribbon(3, (t) => tilt(R(a, 0.581 + t * 0.195, 0.063)), 0.027, 5));
  circle(12, (a, i) => {
    drop(i % 3 === 0 ? 1 : 3, tilt(R(a, 1.106)), i % 3 === 0 ? 0.189 : 0.124, 0.081, (p) =>
      tilt(yaw(a, xy(-PI * 0.5, p))),
    );
    ribbon(0, (t) => tilt(R(a + t * 0.469, 0.911)), 0.089, 7);
  });
  for (const s of both)
    ribbon(
      s === 1 ? 1 : 0,
      (t) => tilt(R(s * 0.448 + 0.82 * t, t * (s === 1 ? 0.82 : 1.216), 0.111)),
      0.116,
      18,
      (t) => 1.182,
    );
  drop(3, [0, 0, 0], 0.166);
});
whirl(
  'cinders',
  'Low whirl of twisted braziers and cinders burning at three different heights',
  ({ ribbon, drop }) => {
    circle(11, (a, i) => {
      const h = 0.617 + 0.242 * (i % 4);
      ribbon(
        i % 2 ? 3 : 0,
        (t) => R(a + 1.347 * t, 0.791 + 0.177 * S(6.28 * t + i) - 0.631 * t * t, -0.774 + h * t),
        0.214,
        22,
        (t) => 0.754 + t * 1.316,
      );
      drop(1, R(a, 1.063 - 0.584 * (i % 2), -0.391 + h * 0.815), 0.136, 0.065, (q) => yaw(a, xy(0.473, q)));
    });
    drop(2, [0, -0.511, 0], 0.324, 0.444);
  },
);
whirl('ion_shell', 'Four charged particle orbits with gold electrons on offset axes', ({ sweep, drop }) => {
  all(4, (i) => {
    const track = (t) => yaw((i * PI) / 4, yz(0.309 + 0.316 * i, R(tau * t, 1.114)));
    sweep(
      i % 2 ? 0 : 1,
      36,
      track,
      () => 0.043,
      () => 0.038,
    );
    drop(3, track(0.612 * i + 0.031), 0.164, 0.151);
  });
  drop(0, [0, 0, 0], 0.457, 0.469);
  circle(5, (a) => drop(3, R(a, 0.362, 0.137 * S(3 * a)), 0.173, 0.162));
});
whirl(
  'fish_school',
  'A ring of fish weaving around a column of bubbles, fins trailing the turn',
  ({ ribbon, drop }) => {
    circle(5, (a, i) => {
      const b = a + 0.917;
      const line = (t, y) => R(a + 1.109 * t, 0.918 + 0.101 * S(t * 4), 0.338 * S(2 * a + 3 * t) + y);
      ribbon(
        2,
        (t) => add(line(t, -0.072), R(a + t, -0.041)),
        0.256,
        17,
        (t) => 1.31 + 0.34 * t,
      );
      ribbon(
        i % 2 ? 0 : 1,
        (t) => line(t, 0),
        0.232,
        17,
        (t) => 1.386 + 0.281 * t,
      );
      for (const s of both)
        ribbon(
          3,
          (t) => line(-0.207 + 0.272 * t, 0.237 * (1 - t) * s),
          0.11,
          11,
          (t) => 1.443,
        );
      drop(2, add(line(0.824, 0), R(b, 0.056)), 0.055, 0.053);
      ribbon(0, (t) => add(line(0.187 + 0.211 * t, 0.053), R(a, 0.315 * (1 - t))), 0.103, 8);
    });
    all(7, (i) => drop(1, R(i * 1.46, 0.263, -0.677 + 0.27 * i), 0.081 + 0.044 * (i % 3)));
  },
);
whirl('hail', 'A cyclone of long crystal shards, milky contrails and broken glass', ({ ribbon, drop }) => {
  circle(13, (a, i) => {
    const r = 0.517 + 0.232 * (i % 3),
      h = 0.384 * C(3 * a) + 0.138 * S(4 * a);
    drop(2, R(a, r - 0.137, h - 0.118), 0.697 - 0.174 * (i % 3), 0.183, (p) => yaw(a, yz(0.902, p)), 1.13);
    drop(i % 3 ? 0 : 1, R(a, r, h), 0.679 - 0.186 * (i % 3), 0.141, (p) => yaw(a, yz(0.893, p)));
    ribbon(
      1,
      (t) => R(a - 1.614 + 1.361 * t, r + 0.243 - 0.182 * t, h - 0.693 + 0.459 * t),
      0.072,
      16,
      (t) => 1.16 * t,
    );
    drop(3, R(a + 0.191, r + 0.123, h + 0.34), 0.113, 0.067);
  });
});
whirl('spool', 'A bobbin winding braided threads between a pair of diamond collars', ({ sweep, ribbon, drop }) => {
  for (const s of both) {
    circle(6, (a, i) =>
      drop(i % 2 ? 0 : 3, R(a, 0.718, s * 0.693), 0.272, 0.131, (p) => yaw(a, xy(-PI * 0.5, p))),
    );
    sweep(
      2,
      30,
      (t) => R(tau * t, 0.674, s * 0.698),
      () => 0.074,
      () => 0.063,
    );
    ribbon(
      s === 1 ? 1 : 3,
      (t) => R(4.84 * PI * t + (s * PI) / 2, 0.477 + 0.164 * C(t * tau), -0.702 + t * 1.406),
      0.098,
      64,
      (t) => 1.08,
    );
  }
});
whirl(
  'maypole',
  'Four spirals of festival silk with long tails fluttering away from a mast',
  ({ ribbon, drop }) => {
    circle(4, (a, i) => {
      const r = (t) => 0.119 + 0.988 * t + 0.089 * S(13.728 * t);
      ribbon(
        i,
        (t) => R(a + 5.617 * t, r(t), 1.217 - 1.921 * t + 0.11 * S(12 * t)),
        0.161,
        39,
        (t) => 1.082 + 1.434 * S(8 * t),
      );
      drop(3, R(a + 0.317, 0.203, 1.144), 0.139, 0.073);
    });
    drop(2, [0, 0.239, 0], 1.16, 0.08);
  },
);
whirl('thornwheel', 'A nest of hooked thorns running around a crooked green stem', ({ sweep, drop }) => {
  const line = (t) => R(2.27 * tau * t, 0.596 - 0.226 * C(6 * tau * t), -0.791 + 1.81 * t);
  sweep(
    0,
    107,
    line,
    (t) => 0.107 * W(t),
    () => 0.069,
    (t) => PI * t,
  );
  all(18, (i) => {
    const t = (i + 1) / 20,
      a = t * 2.27 * tau;
    drop(i % 2 ? 3 : 1, add(line(t), R(a, 0.145, 0.146)), 0.386, 0.119, (p) => yaw(a, yz(0.472, xy(-0.825, p))));
  });
  drop(0, [0, 0.091, 0], 1.05, 0.148, (p) => yz(0.243, p));
});
whirl(
  'singularity',
  'Three concentric implosions tightening toward a faceted central stone',
  ({ ribbon, drop }) => {
    circle(3, (a, i) => {
      ribbon(
        i === 0 ? 0 : 1,
        (t) => yaw(a, yz(1.037, R(t * 8.93, 0.116 + 1.106 * t))),
        0.117,
        55,
        (t) => t * PI,
      );
      drop(3, yaw(a, yz(1.037, R(8.962, 1.249))), 0.116, 0.124);
    });
    drop(2, [0, 0, 0], 0.457, 0.455);
  },
);
whirl('chains', 'Interleaved iron links orbiting in a tilted band studded with hot rivets', ({ sweep, drop }) => {
  const bank = (p) => xy(0.533, p);
  circle(12, (a, i) => {
    sweep(
      i % 2 ? 0 : 2,
      16,
      (t) => bank(yaw(a, add([1.027, 0, 0], xy(i % 2 ? 1.473 : 0, [0.163 * C(t * tau), 0, 0.349 * S(t * tau)])))),
      () => 0.059,
      () => 0.064,
      () => 0,
      () => bank(yaw(a, xy(i % 2 ? 1.473 : 0, [0, 1, 0]))),
    );
    drop(3, bank(R(a, 0.729)), 0.122, 0.113);
  });
  drop(1, [0, 0, 0], 0.355, 0.316);
});
whirl(
  'hourglass',
  'Two sand funnels flowing in opposite directions through a hot, narrow neck',
  ({ ribbon, drop }) => {
    for (const s of both)
      circle(4, (a, i) => {
        ribbon(
          i % 2 ? 0 : 1,
          (t) => R(a + s * 3.967 * t, 0.068 + t * 0.899, 0.128 + s * t * 0.996),
          0.14,
          26,
          (t) => 0.782 + 0.692 * t,
        );
        drop(3, R(a, 0.949, s * 0.941 + 0.128), 0.132, 0.134);
      });
    drop(3, [0, 0.128, 0], 0.374, 0.226);
  },
);
whirl(
  'jellyfish',
  'A translucent bell of cyan ribbons with scalloped fringe and trailing tendrils',
  ({ ribbon, drop }) => {
    circle(10, (a, i) => {
      ribbon(
        i % 2 ? 0 : 1,
        (t) => R(a + 0.537 * t, 1.034 * S(1.872 * t), 1.115 - 0.994 * t * t),
        0.253,
        18,
        (t) => -0.393 + 1.738 * t,
      );
      ribbon(
        i % 2 ? 1 : 3,
        (t) =>
          R(a + 0.565 + 1.884 * t, 0.941 - 0.44 * t + 0.097 * S(13 * t + i), 0.188 - t * (0.79 + (i % 3) * 0.129)),
        0.057,
        23,
        (t) => 2.43 * t,
      );
    });
    drop(1, [0, 0.552, 0], 0.383, 0.293);
  },
);
whirl('spokes', 'A wind turbine with carved sweeping vanes and an offset laurel', ({ ribbon, drop }) => {
  circle(7, (a) => {
    ribbon(
      0,
      (t) => R(a + 1.063 * t, 0.183 + 1.132 * t, 0.146 * S(t * 7)),
      0.281,
      24,
      (t) => -0.581 + t * 1.712,
    );
    ribbon(
      3,
      (t) => R(a + 0.87 + 0.739 * t, 1.336 - 0.114 * t, 0.162 + 0.14 * S(t * PI)),
      0.078,
      14,
      (t) => 0.744,
    );
  });
  drop(2, [0, 0, 0], 0.523, 0.312);
  drop(1, [0, 0.444, 0], 0.177, 0.132);
});
