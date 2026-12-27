// Procedural props for the impact and casting studies. Rebuild with
// node tools/meshes/forge.mjs [--check]. Units are metres, Y up.
// A face's U coordinate is baked illumination. V selects a material band and carries its surface grain. Normals and winding stay consistent across engines.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { generator, noise, bell, hash, clamp, turbulence } from '../textures/procedural/mask.mjs';
const meshFolder = new URL('../../meshes/', import.meta.url);
const check = process.argv.includes('--check');
if (!check) mkdirSync(meshFolder, { recursive: true });
function emit(name, content) {
  const path = new URL(name, meshFolder),
    text = JSON.stringify(content, null, name.endsWith('provenance.json') ? 2 : 0) + '\n';
  if (check) {
    if (readFileSync(path, 'utf8') !== text) throw Error('Rebuild ' + name);
  } else writeFileSync(path, text);
}
const round = (x) => Number(x.toFixed(6)),
  tau = Math.PI * 2;
const sub = (p, q) => p.map((x, i) => x - q[i]);
const add = (p, q) => p.map((x, i) => x + q[i]);
const mul = (a, s) => a.map((c) => c * s);
const dot = (a, b) => a.reduce((d, v, i) => d + v * b[i], 0);
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
const unit = (p) => mul(p, 1 / Math.hypot(...p));
const forward = unit([-0.41, 0.84, 0.43]);
const upper = unit([0.38, 0.46, -0.79]);
const all = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
function model(name, describe, build) {
  let band = 0;
  const material = (n) => {
    band = n;
  };
  const data = { positions: [], normals: [], indices: [], uvs: [] };
  function triangle(a, b, c, amount = 1) {
    const normal = cross(sub(b, a), sub(c, a)),
      n = unit(normal);
    if (Math.hypot(...normal) < 1e-8) throw Error('Degenerate face in ' + name);
    const luminance =
      0.26 + 0.54 * Math.max(0, dot(n, forward)) + 0.34 * Math.max(0, dot(n, upper)) + 0.14 * Math.abs(n[0]);
    const i = data.positions.length / 3;
    for (const p of [a, b, c]) {
      data.positions.push(...p.map(round));
      data.normals.push(...n.map(round));
      data.uvs.push(
        round(0.028 + 0.944 * clamp(luminance * amount + 0.046 * p[1] + 0.056 * p[0])),
        round((band + 0.164 + 0.659 * clamp(0.19 + p[1] * 0.46 + p[2] * 0.23)) / 4),
      );
    }
    data.indices.push(i, i + 1, i + 2);
  }
  // A stack of convex, equally segmented loops. In XZ each loop is CCW,
  // with +Z on the second axis. The initial cap faces -Y.
  function stack(rings, amount = 1, transform = (p) => p, close = true) {
    const loops = rings.map((row) => row.map(transform));
    for (let j = 1; j < loops.length; j++) {
      const a = loops[j - 1],
        b = loops[j];
      if (a.length !== b.length || a.length < 3) throw Error('Incompatible rings');
      for (let i = 0; i < a.length; i++) {
        const k = (i + 1) % a.length;
        triangle(a[i], b[i], b[k], amount);
        triangle(a[i], b[k], a[k], amount);
      }
    }
    if (close)
      for (const j of [0, loops.length - 1]) {
        const row = loops[j],
          mid = mul(row.reduce(add, [0, 0, 0]), 1 / row.length);
        for (let i = 0; i < row.length; i++) {
          const a = row[i],
            b = row[(i + 1) % row.length];
          if (!j) triangle(mid, a, b, amount);
          else triangle(mid, b, a, amount);
        }
      }
  }
  function lathe(sections, n, amount = 1, transform, angle = 0) {
    const loop = sections.map(([y, rx, rz = rx]) =>
      all(n, (i) => [rx * Math.cos((i * tau) / n + angle), y, rz * Math.sin((i * tau) / n + angle)]),
    );
    stack(loop, amount, transform);
  }
  function bevel(sections, amount = 1, transform) {
    const rings = sections.map(([y, x, z, c, dx = 0]) =>
      [
        [x - c, z],
        [-x + c, z],
        [-x, z - c],
        [-x, -z + c],
        [-x + c, -z],
        [x - c, -z],
        [x, -z + c],
        [x, z - c],
      ].map(([u, v]) => [u + dx, y, v]),
    );
    stack(rings, amount, transform);
  }
  build({ triangle, stack, lathe, bevel, material });
  const allValues = Object.values(data).flat();
  if (!allValues.every(Number.isFinite) || data.positions.length < 9) throw Error('Bad geometry ' + name);
  const file = name + '.mesh.json';
  emit(file, data);
  emit(file + '.provenance.json', {
    asset: file,
    kind: describe,
    triangles: data.indices.length / 3,
    generator: {
      script: 'tools/meshes/forge.mjs',
      tool: 'Original procedural solid geometry in Node.js, no imported models',
    },
    output_licence: 'CC0-1.0',
    ai_generated: false,
    date: '2026-12-27',
  });
  console.log(name, data.indices.length / 3, 'triangles');
}
const mask = generator(import.meta.url);
mask(
  'forge_grain',
  'Lighting strip with brushed steel, aged brass, cord and red enamel samples',
  (x, y) => {
    const fine = noise(16 * x, 213 * y),
      f = turbulence(5 * x, 35 * y);
    return [
      1,
      clamp(0.09 + 0.82 * (x + 1) * 0.5 + 0.083 * (fine - 0.5) + 0.059 * (f - 0.5) + 0.14 * bell((x - 0.62) * 17)),
    ];
  },
  {
    side: 128,
    palette: (l, u, v) => {
      const spec = 0.25 * bell((u - 0.819) * 18);
      const metal = [l * 0.91 + spec, l * 0.957 + spec, l * 1.08 + spec];
      const brass = [l * 1.33 + spec, l * 0.87 + spec, l * 0.32 + spec];
      const cord = [l * 0.84 + 0.09, l * 0.55, l * 0.36];
      const red = [l * 1.19 + 0.14 + spec, l * 0.21 + spec, l * 0.13 + spec];
      return [metal, brass, cord, red][Math.floor(v * 4)];
    },
  },
);
mask(
  'forge_stone',
  'Rough shaded slate with a vein of quartz for faceted rocks',
  (x, y) => {
    const f = turbulence(13 * x, 15 * y),
      g = hash(Math.floor(92 * x), Math.floor(92 * y));
    return [1, 0.11 + 0.68 * (x + 1) * 0.5 + 0.24 * (f - 0.5) + 0.15 * (g - 0.5) + 0.14 * bell((f - 0.643) * 41)];
  },
  { side: 128 },
);
const alongX = ([x, y, z]) => [y, -x, z];

// The binder is the origin for the turning leaf as well. Fore edges are
// thicker than the gutter. Each leaf can turn around its own Z axis.
mask(
  'scribe_folio',
  'Linen paper, oxblood binding, gold leaf and sepia ink',
  (x, y) => {
    const fiber = turbulence(12 * x, 59 * y);
    return [1, clamp(0.18 + 0.74 * (x + 1) * 0.5 + 0.19 * (fiber - 0.5) + 0.1 * (noise(73 * x, 27 * y) - 0.5))];
  },
  {
    side: 128,
    palette: (l, u, v) => {
      const glint = 0.22 * bell((u - 0.77) * 19);
      return [
        [l * 1.17 + 0.096, l * 1.09 + 0.074, l * 0.79 + 0.064],
        [l * 0.57 + 0.071, l * 0.114 + 0.026, l * 0.089 + 0.042],
        [l * 1.24 + glint, l * 0.78 + glint, l * 0.27 + glint],
        [l * 0.18, l * 0.101, l * 0.08],
      ][Math.floor(v * 4)];
    },
  },
);

function folio({ material, bevel, lathe }, leaf) {
  const thickness = leaf ? 0.008 : 0.073;
  for (const side of leaf ? [1] : [-1, 1]) {
    const page = ([x, y, z]) => [
      x,
      y + (leaf ? 0.013 : 0.125) * Math.abs(x) + 0.024 * Math.sin(Math.abs(x) * 4.56),
      z,
    ];
    if (!leaf) {
      material(1);
      bevel(
        [
          [-0.173, 0.388, 0.492, 0.023, side * 0.385],
          [-0.147, 0.397, 0.5, 0.018, side * 0.385],
          [-0.119, 0.39, 0.493, 0.015, side * 0.385],
        ],
        0.96,
        page,
      );
      material(2);
      for (const edge of [-1, 1])
        bevel(
          [
            [-0.167, 0.077, 0.073, 0.012, side * 0.704],
            [-0.11, 0.075, 0.072, 0.011, side * 0.704],
          ],
          1.4,
          (p) => page(add(p, [0, 0, edge * 0.423])),
        );
      material(0);
      for (const y of [-0.12, -0.09])
        bevel(
          [
            [y, 0.365, 0.471, 0.014, side * 0.375],
            [y + 0.025, 0.362, 0.469, 0.012, side * 0.375],
          ],
          0.82,
          page,
        );
    }
    material(0);
    bevel(
      [
        [-thickness, 0.359, 0.464, 0.018, side * 0.37],
        [0, 0.362, 0.468, 0.015, side * 0.37],
      ],
      1.06,
      page,
    );
    // Two rules and a broken column of horizontal strokes on each page.
    const rule = (x, z, w, d) =>
      bevel(
        [
          [0.003, w, d, 0.001, side * x],
          [0.006, w, d, 0.001, side * x],
        ],
        0.94,
        (p) => page(add(p, [0, 0, z])),
      );
    material(2);
    rule(0.641, 0, 0.008, 0.397);
    rule(0.372, -0.385, 0.263, 0.008);
    material(3);
    for (let i = 0; i < 8; i++) rule(0.347 + (i % 2) * 0.024, -0.282 + 0.085 * i, 0.238 - (i % 3) * 0.045, 0.011);
  }
  if (!leaf) {
    material(1);
    lathe(
      [
        [-0.512, 0.046],
        [-0.49, 0.073],
        [0.49, 0.073],
        [0.512, 0.046],
      ],
      8,
      1,
      (p) => [p[0], -p[2] - 0.112, p[1]],
    );
    material(2);
    bevel(
      [
        [-0.013, 0.026, 0.19, 0.003, 0.232],
        [0.008, 0.026, 0.19, 0.003, 0.235],
      ],
      1.1,
      (p) => add(p, [0, 0.05, 0.397]),
    );
  }
}
model('codex', 'Bound open volume with gutter, gilt corners, rules, script and ribbon', (kit) =>
  folio(kit, false),
);
model('folio', 'Loose page with a hinge at the binding', (kit) => folio(kit, true));

model(
  'crozier',
  'Dark shaft, brass bindings, moon fork and a suspended cut crystal',
  ({ material, lathe, bevel }) => {
    material(2);
    lathe(
      [
        [0, 0.027],
        [0.051, 0.056],
        [0.69, 0.035],
        [1.24, 0.051],
        [1.37, 0.063],
      ],
      9,
      0.69,
    );
    material(1);
    for (const y of [0.05, 0.54, 0.59, 1.12, 1.18])
      lathe(
        [
          [y, 0.059],
          [y + 0.021, 0.065],
          [y + 0.035, 0.055],
        ],
        9,
        1.09,
      );
    lathe(
      [
        [1.25, 0.052],
        [1.32, 0.123],
        [1.38, 0.13],
        [1.42, 0.057],
      ],
      9,
      1.3,
    );
    for (const side of [-1, 1]) {
      bevel(
        [
          [1.29, 0.022, 0.041, 0.009, side * 0.052],
          [1.377, 0.072, 0.054, 0.02, side * 0.151],
          [1.598, 0.041, 0.051, 0.013, side * 0.256],
          [1.791, 0.016, 0.029, 0.006, side * 0.218],
          [1.876, 0.005, 0.01, 0.003, side * 0.167],
        ],
        1.21,
      );
    }
    material(0);
    lathe(
      [
        [1.453, 0.004],
        [1.67, 0.129],
        [1.738, 0.119],
        [1.976, 0.003],
      ],
      6,
      1.4,
    );
  },
);

model(
  'smith_anvil',
  'Blacksmith anvil with a tapered horn, recessed waist and bevelled feet',
  ({ bevel, lathe }) => {
    bevel(
      [
        [0, 0.501, 0.268, 0.051],
        [0.044, 0.543, 0.29, 0.054],
        [0.111, 0.543, 0.29, 0.054],
        [0.18, 0.393, 0.211, 0.044],
        [0.262, 0.283, 0.152, 0.052],
        [0.41, 0.244, 0.139, 0.058],
        [0.488, 0.292, 0.16, 0.051],
        [0.573, 0.49, 0.218, 0.033],
        [0.639, 0.539, 0.238, 0.027],
      ],
      0.91,
    );
    bevel(
      [
        [0.633, 0.545, 0.244, 0.02],
        [0.714, 0.545, 0.244, 0.02],
        [0.747, 0.517, 0.211, 0.019],
      ],
      1.19,
    );
    bevel(
      [
        [0.512, 0.157, 0.14, 0.023],
        [0.583, 0.22, 0.18, 0.028],
        [0.686, 0.217, 0.172, 0.018],
        [0.704, 0.206, 0.161, 0.02],
      ],
      0.95,
      ([x, y, z]) => [x - 0.514, y, z],
    );
    lathe(
      [
        [0.473, 0.109, 0.174],
        [0.616, 0.098, 0.153],
        [0.814, 0.055, 0.094],
        [1.067, 0.007, 0.012],
      ],
      12,
      1.04,
      (p) => add(alongX(p), [0, 0.637, 0]),
    );
    for (let side of [-1, 1]) {
      bevel(
        [
          [0.016, 0.159, 0.104, 0.026],
          [0.092, 0.165, 0.101, 0.026],
          [0.16, 0.13, 0.086, 0.023],
        ],
        1.22,
        (p) => add(p, [0.322 * side, 0, 0.224]),
      );
    }
  },
);
model(
  'watch_blade',
  'Double-edged blade with a diamond section, swept crossguard and wrapped handle',
  ({ lathe, bevel, material }) => {
    lathe(
      [
        [0, 0.001, 0.001],
        [0.236, 0.083, 0.022],
        [1.087, 0.111, 0.037],
        [1.146, 0.104, 0.041],
      ],
      4,
      1.47,
    );
    material(1);
    bevel(
      [
        [1.126, 0.133, 0.08, 0.024],
        [1.174, 0.214, 0.077, 0.033],
        [1.214, 0.144, 0.052, 0.022],
      ],
      0.93,
    );
    for (let side of [-1, 1])
      bevel(
        [
          [1.036, 0.019, 0.035, 0.011, side * 0.342],
          [1.121, 0.069, 0.047, 0.018, side * 0.267],
          [1.184, 0.123, 0.055, 0.018, side * 0.183],
          [1.21, 0.062, 0.044, 0.013, side * 0.122],
        ],
        1.22,
      );
    material(2);
    lathe(
      [
        [1.195, 0.053],
        [1.479, 0.04],
        [1.489, 0.046],
      ],
      8,
      0.51,
    );
    material(1);
    for (let j = 0; j < 5; j++)
      lathe(
        [
          [1.247 + j * 0.048, 0.051],
          [1.26 + j * 0.048, 0.05],
        ],
        8,
        0.93,
      );
    lathe(
      [
        [1.469, 0.056],
        [1.562, 0.093],
        [1.627, 0.033],
      ],
      7,
      1.37,
    );
  },
);
model('fletched_arrow', 'Steel-tipped shaft with three swept vanes', ({ lathe, bevel, material }) => {
  lathe(
    [
      [0, 0.001, 0.001],
      [0.123, 0.067, 0.024],
      [0.094, 0.018, 0.015],
    ],
    4,
    1.61,
  );
  material(2);
  lathe(
    [
      [0.091, 0.019],
      [0.81, 0.019],
    ],
    6,
    1.17,
  );
  material(3);
  for (let i = 0; i < 3; i++) {
    const t = (tau * i) / 3,
      c = Math.cos(t),
      s = Math.sin(t);
    bevel(
      [
        [0.594, 0.009, 0.005, 0.003, 0.012],
        [0.742, 0.032, 0.005, 0.003, 0.036],
        [0.82, 0.027, 0.005, 0.002, 0.036],
      ],
      1.18,
      ([x, y, z]) => [c * x - s * z, y, s * x + c * z],
    );
  }
});
model('shell', 'Long tapered projectile with reinforced tail bands', ({ lathe, material }) => {
  lathe(
    [
      [0, 0.009],
      [0.083, 0.07],
      [0.172, 0.093],
      [0.491, 0.096],
      [0.556, 0.074],
    ],
    12,
    1.16,
  );
  material(1);
  for (let j = 0; j < 2; j++)
    lathe(
      [
        [0.369 + j * 0.058, 0.101],
        [0.397 + j * 0.058, 0.101],
      ],
      12,
      0.57,
    );
  material(2);
  lathe(
    [
      [0.532, 0.074],
      [0.59, 0.096],
      [0.63, 0.09],
    ],
    10,
    0.88,
  );
});
model('basalt', 'Asymmetric weathered block with chipped ends', ({ stack }) => {
  const rows = [
    [-0.31, 0.21],
    [-0.15, 0.45],
    [0.104, 0.513],
    [0.33, 0.318],
    [0.407, 0.152],
  ].map(([y, r], j) =>
    all(8, (i) => {
      const a = (i * tau) / 8 + 0.064 * hash(j, i),
        q = r * (0.77 + 0.39 * hash(i, j));
      return [q * Math.cos(a), y + 0.051 * hash(i + 5, j), 0.84 * q * Math.sin(a) + 0.037 * j];
    }),
  );
  stack(rows, 1.19);
});
model('sleet', 'A chipped pellet of ice with contrasting facets', ({ lathe }) => {
  lathe(
    [
      [-0.41, 0.079, 0.11],
      [-0.238, 0.346, 0.36],
      [0.081, 0.42, 0.31],
      [0.235, 0.313, 0.28],
      [0.42, 0.069, 0.057],
    ],
    5,
    1.38,
  );
});
model('spur', 'Four hardened points sharing a tetrahedral centre', ({ lathe }) => {
  // One point faces up while the other three tips rest on the ground.
  const arm = (dir) => {
    const y = unit(dir),
      x = unit(cross(y, [0.24, 0.56, 1])),
      z = unit(cross(x, y));
    lathe(
      [
        [-0.048, 0.076],
        [0.064, 0.065],
        [0.123, 0.038],
        [0.335, 0.002],
      ],
      4,
      1.34,
      ([u, v, w]) => add([0, 0.112, 0], add(mul(x, u), add(mul(y, v), mul(z, w)))),
    );
  };
  arm([0, 1, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3;
    arm([(Math.cos(a) * Math.sqrt(8)) / 3, -1 / 3, (Math.sin(a) * Math.sqrt(8)) / 3]);
  }
});
