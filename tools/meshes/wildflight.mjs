// Geometry is in metres, +Z points to the animal's nose. The inner wing
// pivots at the shoulder. Each outer wing is drawn about its own wrist.
import { modelWriter, add, mul, cross, unit, all, tau } from './solids.mjs';
const write = modelWriter(import.meta.url, '2026-12-28');
const sides = [-1, 1];
const sideName = (s) => (s < 0 ? 'left' : 'right');
const diff = (a, b) => a.map((v, i) => v - b[i]);

function shape(name, label, paint) {
  write('flight_' + name, label, ({ material, stack, lathe }) => {
    // Long dimension along the local +Z axis, ellipsoid latitude around Y.
    function oval(band, center, [x, y, z], light = 1, n = 8) {
      material(band);
      const section = [
        [-1, 0.21],
        [-0.64, 0.78],
        [0, 1],
        [0.64, 0.78],
        [1, 0.21],
      ];
      lathe(
        section.map(([k, r]) => [k * y, r * x, r * z]),
        n,
        light,
        (p) => add(p, center),
      );
    }
    // Truncated cones and small spindles between arbitrary 3D points.
    function rod(band, a, b, ra, rb, light = 1, n = 6) {
      material(band);
      const v = unit(diff(b, a));
      const u = unit(cross(v, Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      const w = cross(u, v);
      stack(
        [
          [a, ra],
          [b, rb],
        ].map(([c, r]) =>
          all(n, (i) => {
            const t = (i * tau) / n;
            return add(add(c, mul(u, Math.cos(t) * r)), mul(w, Math.sin(t) * r));
          }),
        ),
        light,
      );
    }
    // Bevel a convex marking on both sides. Keep the anatomical mirror
    // winding intact so that back face culling is safe in both engines.
    function plate(band, s, points, depth, light = 1, level = 0, bevel = 0.93) {
      material(band);
      const area = points.reduce((sum, [x, z], i) => {
        const [a, b] = points[(i + 1) % points.length];
        return sum + x * b - z * a;
      }, 0);
      if (Math.abs(area) < 0.000001) throw Error('Flat polygon in ' + name);
      const outline = area * s < 0 ? [...points].reverse() : points;
      const cx = points.reduce((u, [x]) => u + x, 0) / points.length;
      const cz = points.reduce((u, [, z]) => u + z, 0) / points.length;
      const ring = (y, k) => outline.map(([x, z]) => [s * (cx + (x - cx) * k), level + y, cz + (z - cz) * k]);
      stack([ring(-depth, bevel), ring(0, 1), ring(depth, bevel)], light);
    }
    // A stiff vane with a rounded shoulder and a pointed trailing end.
    function quill(band, s, root, end, width, height, light = 1) {
      const [x, z] = root;
      const dx = end[0] - x,
        dz = end[1] - z;
      const k = width / Math.hypot(dx, dz);
      const p = (t, w) => [x + t * dx - w * k * dz, z + t * dz + w * k * dx];
      plate(
        band,
        s,
        [p(0, -0.64), p(0.37, -1), p(0.86, -0.49), end, p(0.69, 0.71), p(0.31, 1), p(0, 0.73)],
        0.009,
        light,
        height,
        0.84,
      );
    }
    paint({ oval, rod, plate, quill });
  });
}

shape('swallow', 'Barn swallow with a split tail, ivory breast and rust bib', ({ oval, rod, plate, quill }) => {
  oval(0, [0, 0.005, -0.035], [0.097, 0.085, 0.244], 1, 10);
  oval(1, [0, -0.037, -0.006], [0.091, 0.063, 0.177], 1.17);
  oval(0, [0, 0.041, 0.146], [0.088, 0.085, 0.103], 0.94, 10);
  oval(2, [0, 0.006, 0.195], [0.072, 0.063, 0.065], 1.13);
  rod(3, [0, 0.043, 0.219], [0, 0.031, 0.304], 0.038, 0.003, 0.84);
  plate(
    0,
    1,
    [
      [-0.084, -0.39],
      [0, -0.36],
      [0.084, -0.39],
      [0.046, -0.177],
      [-0.046, -0.177],
    ],
    0.013,
    0.83,
    0.013,
  );
  for (const s of sides) {
    quill(3, s, [0.028, -0.177], [0.172, -0.58], 0.045, 0.021, 1.02);
    quill(0, s, [0.015, -0.208], [0.102, -0.436], 0.036, 0.023, 1.06);
    plate(
      1,
      s,
      [
        [0.043, -0.305],
        [0.085, -0.31],
        [0.095, -0.34],
        [0.064, -0.35],
      ],
      0.003,
      1.31,
      0.034,
    );
    oval(3, [s * 0.07, 0.067, 0.198], [0.024, 0.026, 0.026], 0.39, 6);
    oval(1, [s * 0.084, 0.08, 0.213], [0.008, 0.009, 0.007], 1.9, 5);
  }
});
shape(
  'crane',
  'Red-crowned crane with a straight bill, dark neck, long shanks and splayed toes',
  ({ oval, rod, quill }) => {
    oval(1, [0, 0, -0.044], [0.129, 0.12, 0.303], 1.14, 10);
    rod(1, [0, 0.005, 0.088], [0, 0.065, 0.278], 0.123, 0.056, 1.12, 9);
    rod(3, [0, 0.065, 0.267], [0, 0.142, 0.52], 0.052, 0.035, 1.1, 8);
    rod(3, [0, 0.142, 0.516], [0, 0.152, 0.622], 0.035, 0.038, 0.98);
    rod(1, [0, 0.091, 0.254], [0, 0.177, 0.552], 0.039, 0.021, 1.08);
    oval(1, [0, 0.152, 0.638], [0.065, 0.064, 0.087], 1.13, 9);
    oval(2, [0, 0.199, 0.645], [0.051, 0.027, 0.066], 1.34);
    rod(0, [0, 0.144, 0.693], [0, 0.119, 0.91], 0.038, 0.002, 1.22, 7);
    for (const s of sides) {
      oval(3, [s * 0.054, 0.163, 0.664], [0.019, 0.017, 0.02], 0.68, 6);
      oval(0, [s * 0.067, 0.17, 0.674], [0.006, 0.006, 0.006], 2, 5);
      quill(3, s, [0.027, -0.194], [0.145, -0.434], 0.074, 0.003);
      quill(1, s, [0.038, -0.131], [0.096, -0.392], 0.069, 0.038);
      quill(1, s, [0.015, -0.16], [0.025, -0.378], 0.057, 0.054, 1.12);
      const ankle = [s * 0.078, -0.124, -0.492],
        knee = [s * 0.065, -0.104, -0.316];
      rod(3, [s * 0.044, -0.056, -0.14], knee, 0.022, 0.016, 1.4);
      rod(3, knee, ankle, 0.016, 0.011, 1.17);
      rod(3, ankle, [s * 0.09, -0.151, -0.731], 0.012, 0.009, 1.26);
      for (const spread of [-1, 0, 1])
        rod(
          3,
          [s * 0.09, -0.151, -0.726],
          [s * 0.09 + spread * 0.033, -0.163, -0.827 + Math.abs(spread) * 0.028],
          0.009,
          0.002,
          1.03,
          4,
        );
    }
  },
);
shape('bat', 'Long-eared bat with a plum ruff, amber eyes and folded feet', ({ oval, rod, plate }) => {
  oval(3, [0, 0, -0.032], [0.093, 0.091, 0.178], 1.71, 9);
  oval(0, [0, 0.004, 0.043], [0.105, 0.109, 0.105], 0.86, 9);
  oval(3, [0, 0.019, 0.108], [0.092, 0.1, 0.113], 1.39);
  oval(1, [0, -0.016, 0.196], [0.046, 0.031, 0.033], 0.85, 7);
  rod(3, [0, 0.001, -0.104], [0, -0.008, -0.296], 0.03, 0.006);
  for (const s of sides) {
    rod(0, [s * 0.051, 0.075, 0.112], [s * 0.122, 0.216, 0.062], 0.057, 0.005, 1.04);
    rod(1, [s * 0.06, 0.096, 0.151], [s * 0.115, 0.197, 0.088], 0.023, 0.002, 1.36, 5);
    oval(2, [s * 0.062, 0.04, 0.187], [0.027, 0.022, 0.025], 1.6, 6);
    oval(3, [s * 0.064, 0.045, 0.208], [0.008, 0.017, 0.009], 0.55, 6);
    plate(
      1,
      s,
      [
        [0, -0.124],
        [0.118, -0.191],
        [0, -0.289],
      ],
      0.006,
      0.74,
      -0.007,
    );
    rod(3, [s * 0.036, -0.037, -0.105], [s * 0.119, -0.01, -0.206], 0.019, 0.009, 1.52, 5);
    rod(1, [s * 0.033, -0.04, 0.193], [s * 0.031, -0.073, 0.196], 0.01, 0.002, 1.72, 5);
  }
});
shape('monarch', 'Monarch butterfly thorax, gold-banded abdomen and clubbed antennae', ({ oval, rod }) => {
  oval(3, [0, 0, -0.068], [0.044, 0.048, 0.214], 0.93);
  oval(3, [0, 0.018, 0.083], [0.061, 0.061, 0.099], 1.41);
  oval(3, [0, 0.024, 0.174], [0.054, 0.05, 0.045], 1.82);
  for (let i = 0; i < 4; i++) {
    const t = -0.101 - i * 0.044,
      r = 0.046 - i * i * 0.0017;
    oval(i === 0 ? 1 : 0, [0, 0.003, t], [r, r + 0.002, 0.009], 1.13);
  }
  for (const s of sides) {
    const mid = [s * 0.064, 0.082, 0.296];
    const tip = [s * 0.135, 0.093, 0.358];
    rod(3, [s * 0.023, 0.044, 0.194], mid, 0.008, 0.006, 1.96, 5);
    rod(3, mid, tip, 0.006, 0.005, 1.54, 5);
    oval(1, tip, [0.014, 0.014, 0.019], 1.18, 6);
    oval(2, [s * 0.04, 0.047, 0.194], [0.013, 0.012, 0.013], 1.2, 6);
    for (let j = 0; j < 3; j++) {
      const p = [s * (0.062 + 0.016 * j), -0.063, 0.104 - j * 0.076];
      rod(3, [s * 0.024, -0.003, 0.084 - j * 0.041], p, 0.008, 0.005, 1.6, 4);
      rod(3, p, [s * (0.112 + 0.016 * j), -0.048, 0.149 - j * 0.106], 0.006, 0.002, 1.3, 4);
    }
  }
});

// Repeated primaries have slightly different camber and stagger, so they
// remain readable from above, below and in silhouette at full extension.
for (const s of sides) {
  function wing(species, joint, description, parts) {
    shape([species, sideName(s), joint].join('_'), species + ' ' + sideName(s) + ' ' + description, parts);
  }
  wing('swallow', 'arm', 'secondary feathers and pale shoulder bar', ({ plate, quill }) => {
    plate(
      0,
      s,
      [
        [-0.022, 0.074],
        [0.186, 0.122],
        [0.329, 0.085],
        [0.316, -0.072],
        [0.006, -0.106],
      ],
      0.025,
      1.12,
    );
    for (let i = 0; i < 5; i++) {
      const x = 0.016 + i * 0.063;
      quill(
        0,
        s,
        [x, 0.039],
        [x + 0.07, -0.172 - 0.027 * Math.sin(0.9 * i)],
        0.059,
        0.004 - i * 0.003,
        0.84 + i * 0.035,
      );
    }
    plate(
      1,
      s,
      [
        [0.098, 0.074],
        [0.184, 0.083],
        [0.26, -0.028],
        [0.194, -0.037],
      ],
      0.003,
      1.14,
      0.028,
    );
    quill(0, s, [0.007, 0.066], [0.176, 0.073], 0.047, 0.029, 1.25);
  });
  wing('swallow', 'hand', 'pointed and swept outer wing', ({ plate, quill }) => {
    const tips = [
      [0.153, -0.2],
      [0.233, -0.231],
      [0.339, -0.267],
      [0.439, -0.297],
      [0.525, -0.328],
    ];
    tips.forEach((p, i) =>
      quill(i === 0 ? 3 : 0, s, [-0.007, -0.043 + 0.026 * i], p, 0.052, 0.004 + 0.004 * i, 0.79 + i * 0.059),
    );
    plate(
      0,
      s,
      [
        [-0.04, 0.078],
        [0.062, 0.112],
        [0.196, 0.061],
        [0.313, -0.046],
        [0.158, -0.116],
        [-0.017, -0.077],
      ],
      0.019,
      1.25,
      0.014,
    );
    quill(0, s, [0.108, 0.07], [0.516, -0.288], 0.046, 0.031, 1.23);
    plate(
      1,
      s,
      [
        [0.09, -0.005],
        [0.162, -0.017],
        [0.254, -0.13],
        [0.194, -0.115],
      ],
      0.004,
      1.18,
      0.039,
    );
  });
  wing('crane', 'arm', 'white coverts over dark secondaries', ({ plate, quill }) => {
    for (let i = 0; i < 7; i++) {
      const x = 0.025 + i * 0.061;
      quill(3, s, [x, 0.015], [x + 0.052, -0.219 - 0.079 * Math.sin(0.51 * i)], 0.066, 0.009 - i * 0.002, 1.7);
      quill(
        1,
        s,
        [x, 0.099],
        [x + 0.053, -0.182 - 0.036 * Math.sin(0.51 * i)],
        0.071,
        0.026 + i * 0.002,
        1.05 + 0.12 * (i % 2),
      );
    }
    plate(
      1,
      s,
      [
        [-0.041, 0.099],
        [0.201, 0.17],
        [0.421, 0.148],
        [0.462, -0.044],
        [0.182, -0.105],
        [0.014, -0.082],
      ],
      0.03,
      1.24,
      0.022,
    );
    quill(1, s, [0.01, 0.085], [0.414, 0.067], 0.076, 0.058, 1.21);
  });
  wing('crane', 'hand', 'seven separated black flight feathers', ({ quill, plate }) => {
    const tips = [
      [0.106, -0.275],
      [0.208, -0.312],
      [0.339, -0.329],
      [0.449, -0.31],
      [0.538, -0.209],
      [0.605, -0.099],
      [0.587, 0.039],
      [0.502, 0.149],
    ];
    tips.forEach(([x, z], i) =>
      quill(
        3,
        s,
        [0.026, -0.076 + 0.023 * i],
        [x, z],
        0.054 + i * 0.002,
        0.002 + i * 0.004,
        1.17 + 0.29 * (i % 2),
      ),
    );
    plate(
      1,
      s,
      [
        [-0.046, 0.136],
        [0.157, 0.163],
        [0.315, 0.089],
        [0.321, -0.056],
        [0.164, -0.201],
        [-0.014, -0.164],
      ],
      0.022,
      1.1,
      0.023,
    );
    for (let i = 0; i < 5; i++)
      quill(
        1,
        s,
        [0.072, 0.065],
        [0.077 + 0.064 * i, -0.194 + 0.007 * i * i],
        0.051,
        0.039 + i * 0.003,
        1.07 + 0.11 * (i % 2),
      );
  });
  wing('bat', 'arm', 'arched forearm and trailing patagium', ({ plate, rod }) => {
    plate(
      1,
      s,
      [
        [-0.031, 0.043],
        [0.093, 0.093],
        [0.258, 0.08],
        [0.256, -0.131],
        [0.125, -0.127],
        [0.006, -0.213],
      ],
      0.011,
      0.89,
      -0.008,
    );
    plate(
      0,
      s,
      [
        [0.006, 0.052],
        [0.103, 0.087],
        [0.224, 0.058],
        [0.167, -0.082],
        [0.039, -0.146],
      ],
      0.004,
      1.13,
      0.009,
    );
    const elbow = [s * 0.095, -0.016, 0.047];
    rod(3, [0, 0, 0], elbow, 0.042, 0.036, 2);
    rod(0, elbow, [s * 0.244, 0.012, 0.074], 0.036, 0.024, 1.42);
    rod(3, [s * 0.234, 0, 0.061], [s * 0.174, 0.015, -0.171], 0.016, 0.007, 1.83);
  });
  wing('bat', 'hand', 'radial finger bones and scalloped violet membranes', ({ plate, rod }) => {
    const root = [0.012, 0.065],
      tips = [
        [-0.074, -0.16],
        [0.088, -0.259],
        [0.217, -0.231],
        [0.371, -0.152],
        [0.509, -0.063],
      ];
    for (let i = 0; i < tips.length - 1; i++) {
      const [ax, az] = tips[i],
        [bx, bz] = tips[i + 1];
      const mid = [0.345 * (ax + bx) + 0.31 * root[0], 0.345 * (az + bz) + 0.31 * root[1]];
      // Split a concave trailing edge at its scallop.
      for (const pt of [tips[i], tips[i + 1]]) plate(1, s, [root, pt, mid], 0.008, 0.84 + 0.07 * i, -0.001);
      rod(0, [s * root[0], 0.006, root[1]], [s * ax, 0.009, az], 0.018, 0.005, 1.19, 5);
    }
    plate(
      0,
      s,
      [
        [-0.022, 0.064],
        [0.041, 0.14],
        [0.225, 0.172],
        [0.343, 0.11],
        [0.512, -0.069],
        [0.193, 0.018],
      ],
      0.015,
      1.24,
      0.009,
    );
    const heel = [s * 0.232, 0.017, 0.15];
    rod(3, [0, 0.014, 0.072], heel, 0.028, 0.02, 1.89);
    rod(3, heel, [s * 0.509, 0.018, -0.066], 0.019, 0.004, 1.73);
    rod(1, [0, 0.017, 0.066], [s * 0.018, 0.024, 0.186], 0.018, 0.003, 1.38);
  });
  // Broad black margins, cells divided by actual gaps, a double row of
  // ivory spots. Fore and hindwings overlap but beat about separate axes.
  for (const front of [true, false]) {
    const joint = front ? 'fore' : 'hind';
    wing('monarch', joint, joint + 'wing with amber cells and ivory spots', ({ plate, oval }) => {
      const root = front ? [0.011, -0.031] : [0, 0.025];
      const rim = front
        ? [
            [0.277, -0.058],
            [0.471, -0.013],
            [0.587, 0.09],
            [0.614, 0.232],
            [0.571, 0.319],
            [0.461, 0.335],
            [0.307, 0.303],
            [0.186, 0.237],
            [0.029, 0.073],
          ]
        : [
            [0.289, 0.093],
            [0.462, 0.016],
            [0.491, -0.113],
            [0.437, -0.249],
            [0.329, -0.335],
            [0.173, -0.367],
            [0.074, -0.314],
            [0.011, -0.153],
          ];
      plate(3, s, [root, ...rim], 0.009, 1.08);
      const inset = (p, f) => p.map((x, k) => root[k] + (x - root[k]) * f);
      const middle = front ? [0.247, 0.109] : [0.149, -0.109];
      const slab = (band, points, light) => {
        for (const face of sides) plate(band, s, points, 0.0026, light, face * 0.011, 0.98);
      };
      for (let i = 0; i < rim.length - 1; i++) {
        const a = rim[i],
          b = rim[i + 1];
        const between = (t) => a.map((x, k) => x + (b[k] - x) * t);
        const p = between(0.067),
          q = between(0.933);
        const inner = (x) => [0.68 * middle[0] + 0.32 * x[0], 0.68 * middle[1] + 0.32 * x[1]];
        slab(
          i === 3 || i === 4 ? 1 : 0,
          [inner(p), inset(p, 0.803), inset(q, 0.803), inner(q)],
          1.05 + 0.06 * (i % 3),
        );
        for (const t of [0.26, 0.72]) {
          const [x, z] = inset(between(t), t < 0.5 ? 0.9 : 0.933);
          const r = t < 0.5 ? 0.014 : 0.009;
          oval(2, [x * s, 0, z], [r, 0.014, r], 1.55, 5);
        }
      }
      slab(
        0,
        front
          ? [
              [0.039, 0.024],
              [0.139, 0.012],
              [0.302, 0.068],
              [0.294, 0.147],
              [0.203, 0.166],
              [0.113, 0.111],
            ]
          : [
              [0.038, -0.044],
              [0.166, -0.032],
              [0.234, -0.105],
              [0.18, -0.176],
              [0.105, -0.164],
            ],
        1.28,
      );
    });
  }
}
