// Water and pressure fronts for jets and surface effects. +X is forward.
// node tools/meshes/currents.mjs [--check]
import { modelWriter, add, all, tau } from './solids.mjs';
import { generator, noise, clamp, turbulence, smooth, bell } from '../textures/procedural/mask.mjs';
const make = modelWriter(import.meta.url),
  mask = generator(import.meta.url);
const { cos, sin, atan2, abs, PI, hypot, max, pow } = Math;
const move = (x, y, z) => (p) => add(p, [x, y, z]);
const sides = [-1, 1];
make('paper_skiff', 'Marbled hull and two overlapping ivory lateen sails', ({ material, stack, lathe, bevel }) => {
  material(2);
  function hull(low, top, width, bulge) {
    return [-1, 1].map((s, k) =>
      all(16, (i) => {
        const x = cos((i * tau) / 16);
        return [
          x * (width + 0.083 * k),
          k === 0 ? low : top + bulge * (x * x),
          sin((i * tau) / 16) * (0.135 + 0.062 * k) * (1 - 0.35 * x),
        ];
      }),
    );
  }
  stack(hull(-0.033, 0.131, 0.491, 0.078));
  material(3);
  stack(hull(0.104, 0.152, 0.511, 0.079));
  material(2);
  lathe(
    [
      [0.08, 0.019],
      [0.904, 0.014],
    ],
    7,
    1.085,
    move(-0.073, 0, 0),
  );
  for (const s of sides) {
    material(s < 0 ? 1 : 0);
    const len = s < 0 ? 0.351 : 0.426;
    bevel(
      [
        [0.211, len * 0.5, 0.019, 0.009, s * len * 0.5],
        [0.307, len * 0.413, 0.041, 0.011, 0.406 * len * s],
        [s < 0 ? 0.802 : 0.703, 0.009, 0.012, 0.004, 0],
      ],
      1.127,
      move(-0.072 + s * 0.041, 0, 0.028 * s),
    );
  }
  material(3);
  bevel(
    [
      [0.839, 0.083, 0.011, 0.005],
      [0.877, 0.089, 0.012, 0.004],
      [0.909, 0.084, 0.014, 0.006],
    ],
    1.094,
    move(-0.138, 0, 0),
  );
});
make(
  'surf',
  'Rolling surf with a thick curling lip, open throat and fringe of white caps',
  ({ material, stack, lathe }) => {
    // The local tangent is +Z. Cross sections follow a curved ridge in XY.
    const segments = 24;
    function crest(z) {
      return (0.813 + 0.112 * cos(14.16 * z) + 0.044 * sin(41 * z)) * Math.sqrt(max(0.041, 1 - z * z));
    }
    material(0);
    const loops = all(segments + 1, (k) => {
      const z = (k * 2) / segments - 1,
        h = crest(z),
        x = -0.15 * z * z + 0.037 * cos(9 * z);
      // Clockwise profile, seen from the front of the cross section.
      return [
        [-0.423, 0.013],
        [-0.248, 0.378],
        [-0.207, 0.786],
        [-0.049, 0.947],
        [0.187, 1],
        [0.338, 0.827],
        [0.306, 0.67],
        [0.219, 0.766],
        [0.086, 0.746],
        [-0.032, 0.511],
        [0.01, 0.162],
        [0.243, 0.021],
      ].map(([dx, dy]) => [x + h * dx, h * dy, z * 0.861]);
    });
    stack(loops);
    for (let j = 0; j < 29; j++) {
      const z = j / 14 - 1,
        h = crest(z),
        r = 0.064 + 0.026 * (0.5 + 0.5 * sin(j * 73));
      material(j % 5 === 0 ? 0 : 1);
      lathe(
        [
          [-r * 0.851, r * 0.417],
          [0, r],
          [r * 0.713, r * 0.464],
        ],
        7,
        1.134,
        move(0.208 * h - 0.15 * z * z + 0.037 * cos(9 * z), 0.937 * h, z * 0.883),
      );
    }
  },
);
make('frost_clump', 'A sheet of cracked ice with a fan of six emerging splinters', ({ material, lathe }) => {
  material(0);
  lathe(
    [
      [0, 0.321, 0.343],
      [0.037, 0.411, 0.507],
      [0.094, 0.257, 0.346],
    ],
    9,
  );
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    const h = 0.276 + 0.119 * (1 + cos(23 * i));
    const r = i % 2 ? 0.126 : 0.084;
    material(i % 3 === 1 ? 1 : 0);
    lathe(
      [
        [0.034, r * 0.793],
        [h * 0.419, r],
        [h * 0.856, r * 0.564],
        [h + 0.063, 0.009],
      ],
      5,
      1.186,
      ([x, y, z]) => [x + 0.154 * cos(a) + y * 0.373, y, z + 0.221 * sin(a) + 0.269 * y * sin(a)],
    );
  }
});
make('thorn_tip', 'A forward hook with two swept side branches and plump buds', ({ material, lathe }) => {
  material(0);
  const curve = ([x, y, z]) => [x + 0.532 * y * y - 0.163 * y, y, z];
  lathe(
    [
      [0, 0.156],
      [0.189, 0.241],
      [0.407, 0.169],
      [0.638, 0.137],
      [0.782, 0.097],
      [0.943, 0.053],
    ],
    8,
    1.054,
    curve,
  );
  material(1);
  lathe(
    [
      [0.822, 0.104],
      [0.917, 0.09],
      [1.103, 0.008],
    ],
    8,
    1.098,
    curve,
  );
  for (const s of sides) {
    material(3);
    const branch = ([x, y, z]) => [x - 0.391 * y, y + 0.246, z + s * (0.618 * y + 0.073)];
    lathe(
      [
        [0, 0.101],
        [0.16, 0.114],
        [0.317, 0.079],
        [0.471, 0.018],
      ],
      6,
      1.064,
      branch,
    );
    material(2);
    lathe(
      [
        [-0.071, 0.053],
        [0, 0.108],
        [0.094, 0.042],
      ],
      7,
      1.19,
      move(-0.104, 0.533, s * 0.238),
    );
  }
});
make('sonic_hoop', 'A circular compression wave moving down the local X axis', ({ material, stack }) => {
  const profile = (radius, thickness) =>
    all(33, (i) =>
      all(5, (j) => {
        const r = radius + thickness * cos((tau * j) / 5),
          a = (tau * i) / 32;
        return [thickness * sin((tau * j) / 5) * 2.3, r * cos(a), r * sin(a)];
      }),
    );
  material(1);
  stack(profile(0.501, 0.019), 1.062, (p) => p, false);
  material(0);
  stack(profile(0.429, 0.008), 1.24, ([x, y, z]) => [x - 0.071, y, z], false);
});
make('sludge_drop', 'A heavy elongated water drop with a small reflected highlight', ({ material, lathe }) => {
  material(0);
  lathe(
    [
      [-0.394, 0.09],
      [-0.309, 0.258],
      [-0.122, 0.319],
      [0.062, 0.241],
      [0.282, 0.091],
      [0.554, 0.016],
    ],
    9,
  );
  material(1);
  lathe(
    [
      [-0.089, 0.031, 0.013],
      [0.038, 0.074, 0.022],
      [0.116, 0.034, 0.009],
    ],
    6,
    1.077,
    ([x, y, z]) => [x - 0.106, y - 0.114, z + 0.268 - 0.173 * y],
  );
});
const ring = (v, width) => bell(v / width);
mask('current_paint', 'Glossy paint blot with radial fingers, a heavy edge and pinholes', (x, y) => {
  const r = hypot(x, y),
    a = atan2(y, x);
  const f = turbulence(x * 6.25, y * 6.25);
  const strands = pow(0.5 + 0.5 * sin(17 * a + 0.8 * sin(23 * a)), 8);
  const edge = 0.484 + 0.076 * cos(7 * a) + 0.15 * (f - 0.54) + (0.318 + 0.075 * sin(13 * a)) * strands;
  const d = r - edge;
  return [
    smooth(0.016, -0.011, d),
    clamp(0.827 + 0.143 * f - 0.351 * ring(d, 0.048) + 0.291 * ring(d + 0.075, 0.018)),
  ];
});
mask('current_ripple', 'Concentric broken foam with short forked wavelets', (x, y) => {
  const r = hypot(x, y),
    a = atan2(y, x),
    p = turbulence(x * 7, y * 8);
  const f = r + 0.047 * (p - 0.48) + 0.016 * cos(a * 17);
  const edge = ring(f - 0.84, 0.037) + 0.63 * ring(f - 0.766, 0.016) + 0.36 * ring(f - 0.639, 0.031);
  const foam = smooth(0.49, 0.75, noise(x * 24, y * 27) + 0.127 * sin(a * 11));
  return [
    clamp(edge * (0.446 + foam) + 0.413 * foam * ring(f - 0.736, 0.152)) * smooth(0.996, 0.88, r),
    clamp(0.519 + 0.537 * p),
  ];
});
mask(
  'current_suds',
  'Clumps of foam that separate into tiny drops',
  (x, y, i) => {
    const u = i / 15,
      r = hypot(x, y);
    const n = turbulence(7 * x + u * 0.931, 6 * y - 0.894 * u);
    const m = abs(noise(x * 23, y * 19 - 1.753 * u) - 0.5);
    const fill = smooth(0.145, 0.6, n + 0.291 * m - 0.413 * u);
    return [smooth(0.994, 0.364, r) * clamp(fill * (0.668 + 1.39 * m)), clamp(0.479 + 0.964 * m + 0.326 * n)];
  },
  { cols: 4, rows: 4, side: 128 },
);
mask(
  'current_wake',
  'Diverging water trails shedding foam in a V behind a moving hull',
  (x, y, i) => {
    const u = i / 15,
      s = 0.66 - 0.914 * x,
      t = abs(y);
    const f = turbulence(8.1 * x + u * 0.516, 11 * t + u * 0.743);
    const edge = t - 0.468 * s + 0.16 * (f - 0.52);
    const section = ring(edge, 0.096) + 0.374 * ring(edge + 0.19, 0.106);
    const chop = noise(x * 31, y * 29);
    return [
      clamp(section * (0.236 + f) + 0.593 * chop * ring(edge, 0.162)) *
        smooth(-0.964, -0.473, x) *
        smooth(0.612, 0.3, x) *
        smooth(0.99, 0.881, t),
      clamp(0.51 + 0.826 * chop),
    ];
  },
  { cols: 4, rows: 4, side: 152 },
);
mask('current_pulse', 'Concentric double acoustic bands with subtle turbulence', (x, y) => {
  const r = hypot(x, y),
    n = turbulence(x * 3.57, y * 3.02);
  const f = r + 0.028 * (n - 0.493);
  return [
    clamp(ring(f - 0.846, 0.031) + 0.37 * ring(f - 0.754, 0.064) + 0.229 * ring(f - 0.6, 0.164)),
    0.548 + 0.684 * n,
  ];
});
