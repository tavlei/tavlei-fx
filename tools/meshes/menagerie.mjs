// Original miniature models for summon and transformation effects.
// Each root sits at its support point, in metres. The forms face +Z.
// node tools/meshes/menagerie.mjs [--check]
import { modelWriter, add, all, tau } from './solids.mjs';
import { generator, bell, clamp, noise, turbulence } from '../textures/procedural/mask.mjs';
const model = modelWriter(import.meta.url),
  mask = generator(import.meta.url);
const { cos, sin, PI } = Math;
const move = (x, y, z) => (p) => add(p, [x, y, z]);
const toZ = ([x, y, z]) => [x, -z, y];
const turn =
  (a) =>
  ([x, y, z]) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)];
const tilt =
  (a) =>
  ([x, y, z]) => [x * cos(a) - y * sin(a), y * cos(a) + x * sin(a), z];
const both = [-1, 1];

for (const [name, kind, bands] of [
  [
    'amber_coat',
    'Russet fur, cream bib, black whiskers and teal stone',
    [
      [1.27, 0.57, 0.264],
      [1.19, 1.092, 0.943],
      [0.145, 0.102, 0.165],
      [0.213, 1.16, 1.156],
    ],
  ],
  [
    'moss_coat',
    'Spring green, ivory, aubergine and sunflower enamel',
    [
      [0.496, 1.154, 0.429],
      [1.131, 1.097, 0.977],
      [0.151, 0.134, 0.257],
      [1.331, 0.701, 0.197],
    ],
  ],
  [
    'burrow_coat',
    'Chocolate fur, pale claws, dark eyes and a blush nose',
    [
      [0.59, 0.386, 0.337],
      [1.119, 0.916, 0.743],
      [0.093, 0.079, 0.127],
      [1.16, 0.49, 0.497],
    ],
  ],
  [
    'cliff_coat',
    'Rough granite, gilded corners, slate and luminous moonstone',
    [
      [0.749, 0.813, 0.906],
      [1.327, 0.831, 0.334],
      [0.208, 0.273, 0.418],
      [0.156, 1.375, 1.474],
    ],
  ],
  [
    'violet_coat',
    'Violet wool, gold braid, indigo velvet and cold jade',
    [
      [0.634, 0.477, 1.078],
      [1.307, 0.891, 0.486],
      [0.171, 0.168, 0.37],
      [0.37, 1.287, 1.21],
    ],
  ],
]) {
  mask(
    name,
    kind,
    (x, y) => {
      const rough = name === 'cliff_coat';
      const n = turbulence(18 * x, 28 * y),
        fleck = noise(17 * x, 101 * y);
      return [
        1,
        clamp(0.129 + 0.824 * 0.5 * (x + 1) + (rough ? 0.43 : 0.156) * (n - 0.47) + 0.096 * (fleck - 0.481)),
      ];
    },
    {
      side: 128,
      palette: (l, u, v) => {
        const b = Math.floor(v * 4),
          d = b === 3 ? 0.149 * bell((u - 0.792) * 11) : 0;
        return bands[b].map((value, i) => value * l + d + (b === 0 && i === 0 ? 0.047 : 0.012));
      },
    },
  );
}
function tools({ lathe, material, bevel }) {
  const oval = (band, x, y, z, rx, ry, rz, value = 1, n = 9, rot = 0) => {
    material(band);
    const count = n < 8 ? 4 : 6;
    lathe(
      all(count + 1, (k) => {
        const a = PI * (-0.456 + (0.912 * k) / count);
        return [ry * sin(a), rx * cos(a), rz * cos(a)];
      }),
      n,
      value,
      (p) => add(tilt(rot)(p), [x, y, z]),
    );
  };
  const eyes = (width, y, z, r) => {
    for (const s of both) {
      oval(2, s * width, y, z, r, r * 1.224, 0.71 * r, 0.579, 8);
      oval(1, s * width - r * 0.221, y + 0.307 * r, z + 0.61 * r, r * 0.256, r * 0.302, r * 0.212, 1.519, 6);
    }
  };
  const block = (band, x, y, z, w, h, t, c, k = 1) => {
    material(band);
    bevel(
      [
        [-h, w * 0.9, t * 0.91, c],
        [-0.71 * h, w, t, c],
        [h * 0.71, w, t, c],
        [h, w * 0.86, t * 0.92, c],
      ],
      k,
      move(x, y, z),
    );
  };
  return { oval, eyes, block };
}

model('emberkit', 'Long-eared forest familiar with a white tail tip and a crystal collar', (kit) => {
  const { oval, eyes } = tools(kit),
    { bevel, material, lathe } = kit;
  oval(0, 0, 0.319, -0.066, 0.327, 0.327, 0.318, 1.132, 11);
  oval(1, 0, 0.318, 0.176, 0.218, 0.246, 0.115, 1.158);
  oval(0, 0, 0.728, 0.067, 0.413, 0.353, 0.326, 1.216, 12);
  for (const s of both) {
    material(0);
    bevel(
      [
        [0.831, 0.161, 0.124, 0.039, s * 0.195],
        [1.051, 0.127, 0.09, 0.023, s * 0.333],
        [1.33, 0.014, 0.02, 0.004, s * 0.412],
      ],
      1.038,
    );
    material(2);
    bevel(
      [
        [0.94, 0.082, 0.013, 0.007, s * 0.285],
        [1.243, 0.008, 0.007, 0.002, s * 0.395],
      ],
      1.344,
      move(0, 0, 0.094),
    );
    oval(0, s * 0.236, 0.181, -0.092, 0.141, 0.18, 0.223, 1.064, 8);
    oval(1, s * 0.164, 0.084, 0.196, 0.108, 0.084, 0.146, 1.16, 8);
    oval(1, s * 0.141, 0.659, 0.274, 0.182, 0.151, 0.123, 1.113);
  }
  eyes(0.149, 0.743, 0.381, 0.047);
  oval(1, 0, 0.62, 0.341, 0.132, 0.116, 0.121, 1.161);
  oval(2, 0, 0.671, 0.449, 0.052, 0.036, 0.036, 0.74, 7);
  material(3);
  lathe(
    [
      [0.358, 0.006],
      [0.44, 0.082],
      [0.472, 0.071],
      [0.551, 0.014],
    ],
    5,
    1.311,
    move(0, 0, 0.319),
  );
  material(0);
  bevel(
    [
      [0.133, 0.146, 0.143, 0.051, 0.12],
      [0.313, 0.184, 0.161, 0.062, 0.419],
      [0.631, 0.173, 0.144, 0.068, 0.582],
    ],
    1.28,
    move(0, 0, -0.223),
  );
  material(1);
  bevel(
    [
      [0.629, 0.171, 0.143, 0.061, 0.582],
      [0.779, 0.111, 0.097, 0.034, 0.599],
      [0.946, 0.019, 0.023, 0.005, 0.538],
    ],
    1.189,
    move(0, 0, -0.224),
  );
});
model('mole', 'Burrowing animal with pink snout and broad clawed hands', (kit) => {
  const { oval, eyes } = tools(kit);
  oval(0, 0, 0.235, -0.044, 0.393, 0.343, 0.352, 1.19, 11);
  oval(0, 0, 0.54, 0.024, 0.347, 0.326, 0.303, 1.371, 11);
  oval(1, 0, 0.47, 0.237, 0.198, 0.127, 0.152, 1.09);
  oval(3, 0, 0.491, 0.378, 0.11, 0.074, 0.081, 1.188);
  eyes(0.152, 0.601, 0.292, 0.049);
  for (const s of both) {
    oval(0, s * 0.361, 0.237, 0.037, 0.159, 0.189, 0.229, 1.312, 8, -s * 0.31);
    oval(3, s * 0.359, 0.243, 0.226, 0.146, 0.095, 0.121, 1.066, 8);
    for (let k = -1; k < 2; k++)
      oval(1, s * (0.354 + k * 0.078), 0.205, 0.325, 0.035, 0.049, 0.087, 1.158, 6, s * 0.14);
  }
});
model('chick', 'Hatchling with flared wings, a short beak and two small leafy ears', (kit) => {
  const { oval, eyes } = tools(kit),
    { lathe, material } = kit;
  oval(0, 0, 0.372, 0, 0.368, 0.374, 0.33, 1.118, 11);
  oval(1, 0, 0.3, 0.239, 0.236, 0.25, 0.109, 1.13);
  oval(0, 0, 0.728, 0.016, 0.38, 0.327, 0.331, 1.127, 12);
  eyes(0.176, 0.744, 0.298, 0.064);
  for (const s of both) {
    oval(0, s * 0.38, 0.465, -0.019, 0.139, 0.263, 0.111, 1.27, 9, -s * 0.926);
    oval(3, s * 0.144, 0.074, 0.089, 0.109, 0.073, 0.161, 1.09, 8);
    oval(0, s * 0.089, 1.063, 0, 0.061, 0.171, 0.04, 1.155, 8, -s * 0.581);
  }
  material(3);
  lathe(
    [
      [0, 0.101, 0.077],
      [0.07, 0.106, 0.04],
      [0.181, 0.006, 0.003],
    ],
    6,
    1.298,
    (p) => add(toZ(p), [0, 0.67, 0.318]),
  );
});
model('puddle_sprite', 'Translucent-looking droplet with dark eyes and reflected glints', (kit) => {
  const { oval, eyes } = tools(kit),
    { material, lathe } = kit;
  material(0);
  lathe(
    [
      [0.004, 0.296],
      [0.031, 0.501],
      [0.174, 0.564],
      [0.361, 0.501],
      [0.627, 0.366],
      [0.731, 0.217],
      [0.784, 0.111],
      [0.888, 0.006],
    ],
    13,
    1.239,
  );
  eyes(0.17, 0.391, 0.443, 0.059);
  oval(1, -0.248, 0.551, 0.324, 0.044, 0.109, 0.041, 1.529, 8, -0.42);
  oval(1, -0.289, 0.671, 0.204, 0.051, 0.051, 0.038, 1.339, 7);
  for (const s of both) oval(0, s * 0.434, 0.197, 0.056, 0.174, 0.126, 0.158, 1.223, 8);
});
model('lantern_bug', 'Gilt beetle with wing covers and small black feelers', (kit) => {
  const { oval } = tools(kit);
  oval(2, 0, 0, 0, 0.149, 0.117, 0.306, 0.84, 6);
  for (const s of both) {
    oval(3, s * 0.118, 0.026, 0.052, 0.126, 0.147, 0.221, 1.553, 6, -s * 0.23);
    oval(1, s * 0.291, 0.074, -0.011, 0.22, 0.024, 0.114, 1.29, 6, s * 0.177);
  }
});

model('eggshell', 'Hollow shell with a broken zigzag rim', ({ stack, material, triangle }) => {
  const count = 14;
  const rim = (r, y, f = 0) =>
    all(count, (i) => {
      const a = (i * tau) / count;
      return [r * cos(a), y + (i % 2 ? 1 : -0.71) * f, r * sin(a)];
    });
  const outer = rim(0.482, 0.557, 0.111),
    inner = rim(0.435, 0.557, 0.111);
  material(1);
  stack(
    [rim(0.106, 0.008), rim(0.337, 0.102), rim(0.479, 0.361), outer, inner, rim(0.391, 0.336), rim(0.106, 0.143)],
    1.22,
    (p) => p,
    false,
  );
  for (let i = 0; i < count; i++) {
    const b = outer[i],
      c = outer[(i + 1) % count];
    triangle(
      [0, 0.116, 0],
      c.map((x) => x * 0.347),
      b.map((x) => x * 0.347),
      0.688,
    );
  }
});
model('eggtop', 'Upper half of a speckled egg with the matching broken edge', ({ stack, material }) => {
  const count = 14;
  const rim = (r, y, f = 0) =>
    all(count, (i) => [r * cos((i * tau) / count), y + (i % 2 ? 1 : -0.71) * f, r * sin((i * tau) / count)]);
  material(1);
  stack(
    [rim(0.482, 0.557, 0.111), rim(0.421, 0.793), rim(0.26, 1.078), rim(0.107, 1.177), rim(0.026, 1.191)],
    1.171,
  );
});
model('wanderer', 'Travelling mage with a swept hood, split mantle and brass clasp', (kit) => {
  const { block, oval } = tools(kit),
    { material, lathe, bevel } = kit;
  for (const s of both) {
    block(2, s * 0.146, 0.111, 0.021, 0.123, 0.103, 0.181, 0.04, 0.723);
    oval(0, s * 0.267, 0.632, 0.019, 0.133, 0.239, 0.135, 1.131, 8, -s * 0.351);
    oval(1, s * 0.349, 0.488, 0.097, 0.072, 0.073, 0.086, 1.15, 7);
  }
  material(0);
  lathe(
    [
      [0.144, 0.37, 0.237],
      [0.31, 0.314, 0.218],
      [0.64, 0.197, 0.158],
      [0.828, 0.318, 0.248],
      [0.91, 0.198, 0.168],
    ],
    10,
    1.051,
  );
  material(1);
  lathe(
    [
      [0.153, 0.373, 0.24],
      [0.192, 0.368, 0.233],
    ],
    10,
    1.162,
  );
  lathe(
    [
      [0.604, 0.219, 0.178],
      [0.658, 0.213, 0.18],
    ],
    10,
    0.98,
  );
  material(0);
  bevel(
    [
      [0.8, 0.273, 0.207, 0.119],
      [0.997, 0.304, 0.212, 0.094],
      [1.211, 0.233, 0.168, 0.076, 0.04],
      [1.414, 0.112, 0.101, 0.03, 0.131],
      [1.525, 0.028, 0.051, 0.016, 0.297],
    ],
    1.24,
  );
  oval(2, 0, 1.014, 0.171, 0.217, 0.219, 0.108, 0.77);
  for (const sign of both) oval(3, sign * 0.081, 1.034, 0.274, 0.023, 0.044, 0.02, 2.116, 7);
  oval(1, 0.044, 0.791, 0.233, 0.056, 0.057, 0.046, 1.359, 7);
  material(1);
  lathe(
    [
      [0, 0.031],
      [1.15, 0.031],
      [1.224, 0.087],
      [1.263, 0.035],
    ],
    8,
    1.17,
    move(0.412, 0, 0.117),
  );
  material(3);
  lathe(
    [
      [1.24, 0.021],
      [1.367, 0.098],
      [1.491, 0.01],
    ],
    7,
    1.396,
    move(0.412, 0, 0.117),
  );
});
model('sentinel', 'Basalt sentinel with masonry legs and a single inset eye', (kit) => {
  const { block } = tools(kit),
    { material, bevel } = kit;
  for (const s of both) {
    block(2, s * 0.207, 0.327, -0.019, 0.14, 0.304, 0.139, 0.036);
    block(0, s * 0.22, 0.18, 0.06, 0.178, 0.164, 0.224, 0.069, 1.044);
    block(1, s * 0.204, 0.431, 0.019, 0.151, 0.032, 0.173, 0.023);
    block(0, s * 0.221, 0.537, 0, 0.141, 0.134, 0.169, 0.042, 0.913);
    block(0, s * 0.469, 1.195, 0, 0.249, 0.218, 0.239, 0.084, 1.013);
  }
  block(2, 0, 0.757, 0, 0.244, 0.171, 0.196, 0.086);
  material(0);
  bevel(
    [
      [0.719, 0.267, 0.223, 0.071],
      [1.137, 0.453, 0.259, 0.089],
      [1.306, 0.392, 0.237, 0.091],
    ],
    1.088,
  );
  block(2, 0, 1.376, -0.02, 0.146, 0.103, 0.127, 0.027, 0.951);
  block(0, 0, 1.531, 0.024, 0.264, 0.186, 0.22, 0.051, 1.028);
  block(2, 0, 1.546, 0.213, 0.212, 0.05, 0.042, 0.019, 0.614);
  block(3, 0, 1.544, 0.256, 0.167, 0.024, 0.011, 0.005, 1.751);
  material(1);
  bevel(
    [
      [0.807, 0.016, 0.046, 0.007],
      [1.051, 0.224, 0.088, 0.031],
      [1.273, 0.014, 0.044, 0.006],
    ],
    1.111,
    move(0, 0, 0.207),
  );
  material(3);
  bevel(
    [
      [0.909, 0.013, 0.036, 0.005],
      [1.05, 0.124, 0.054, 0.019],
      [1.201, 0.013, 0.036, 0.005],
    ],
    1.41,
    move(0, 0, 0.287),
  );
});
model('gauntlet', 'Detached boulder fist with three jointed knuckles', (kit) => {
  const { block } = tools(kit);
  block(0, 0, 0, 0, 0.238, 0.262, 0.226, 0.061, 1.091);
  block(1, 0, 0.184, 0, 0.261, 0.058, 0.231, 0.034, 1.067);
  for (let i = -1; i < 2; i++) block(2, 0.129 * i, -0.087, 0.175, 0.056, 0.141, 0.087, 0.026, 1.271);
});
model('sentry_base', 'Rotating pedestal on three splayed feet', ({ material, lathe, bevel }) => {
  for (let i = 0; i < 3; i++) {
    const tx = turn((i * tau) / 3 + 0.236);
    material(2);
    bevel(
      [
        [0, 0.147, 0.111, 0.039, 0.424],
        [0.064, 0.159, 0.11, 0.061, 0.432],
        [0.323, 0.066, 0.091, 0.017, 0.157],
      ],
      1.259,
      tx,
    );
    material(0);
    bevel(
      [
        [0.048, 0.113, 0.128, 0.029, 0.457],
        [0.119, 0.089, 0.113, 0.033, 0.438],
      ],
      1.172,
      tx,
    );
  }
  material(0);
  lathe(
    [
      [0.289, 0.204],
      [0.327, 0.316],
      [0.412, 0.327],
      [0.499, 0.221],
    ],
    10,
    1.171,
  );
  material(1);
  lathe(
    [
      [0.391, 0.329],
      [0.425, 0.334],
    ],
    10,
    1.171,
  );
  material(2);
  lathe(
    [
      [0.491, 0.187],
      [0.641, 0.173],
    ],
    12,
    1.127,
  );
});
model('sentry_eye', 'Twin-port cylindrical drone head with recessed optical lens', (kit) => {
  const { block } = tools(kit),
    { material, lathe } = kit;
  block(0, 0, 0, 0, 0.363, 0.239, 0.296, 0.082, 1.037);
  for (const s of both) {
    block(1, s * 0.38, 0.008, 0, 0.092, 0.223, 0.267, 0.072, 1.261);
    material(2);
    lathe(
      [
        [0.173, 0.127],
        [0.511, 0.096],
        [0.572, 0.149],
        [0.663, 0.139],
      ],
      8,
      1.111,
      (p) => add(toZ(p), [s * 0.24, 0, 0]),
    );
    material(0);
    lathe(
      [
        [0.49, 0.097],
        [0.573, 0.151],
        [0.623, 0.144],
      ],
      8,
      1.308,
      (p) => add(toZ(p), [s * 0.24, 0, 0]),
    );
  }
  material(2);
  lathe(
    [
      [0.264, 0.179],
      [0.366, 0.147],
    ],
    10,
    1.109,
    toZ,
  );
  material(3);
  lathe(
    [
      [0.332, 0.132],
      [0.411, 0.121],
      [0.429, 0.076],
    ],
    10,
    1.882,
    toZ,
  );
});
model('looking_glass', 'Oval standing mirror with a gilded rim and two stone feet', (kit) => {
  const { block } = tools(kit),
    { material, stack, lathe } = kit;
  const hoop = (x, y, z) => all(32, (k) => [x * cos((k * tau) / 32), z, y * sin((k * tau) / 32)]);
  material(0);
  stack(
    [
      hoop(0.746, 1.041, -0.077),
      hoop(0.819, 1.134, -0.021),
      hoop(0.816, 1.137, 0.043),
      hoop(0.743, 1.056, 0.074),
      hoop(0.69, 0.969, 0.041),
      hoop(0.693, 0.969, -0.074),
      hoop(0.746, 1.041, -0.077),
    ],
    1.151,
    toZ,
    false,
  );
  material(1);
  stack(
    [hoop(0.727, 1.017, 0.073), hoop(0.735, 1.028, 0.083), hoop(0.757, 1.036, 0.085), hoop(0.766, 1.057, 0.074)],
    1.223,
    toZ,
    false,
  );
  for (const s of both) {
    block(2, s * 0.469, -1.048, 0, 0.147, 0.094, 0.232, 0.031, 0.961);
    block(1, s * 0.469, -0.92, 0, 0.069, 0.184, 0.116, 0.022, 1.231);
    material(3);
    lathe(
      [
        [-0.16, 0.019],
        [0, 0.097],
        [0.16, 0.02],
      ],
      6,
      1.138,
      move(s * 0.818, 0, 0),
    );
  }
});
