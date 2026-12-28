// The mesh and pigment are sampled from the same contact field.
// Toe points along +X. A compacted patch sits just above the ground;
// the lip is built up with real geometry and tapers into transparent edges.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { generator, smooth, clamp, bell, mix, sdBox, noise, segment } from '../textures/procedural/mask.mjs';
import { modelWriter } from './solids.mjs';
const date = '2026-12-28';
const paint = generator(import.meta.url, date);
const model = modelWriter(import.meta.url, date);
const { abs, min, max, sin, cos, hypot, atan2, floor } = Math;
const oval = (x, z, a, b) => (hypot(x / a, z / b) - 1) * min(a, b);
const union = (a, b, k = 0.04) => {
  const w = clamp(0.5 + (0.5 * (b - a)) / k);
  return mix(b, a, w) - k * w * (1 - w);
};
const repeat = (n, span) => n - span * Math.round(n / span);
const box = (x, y, w, h, r = 0.012) => sdBox(x, y, w, h, r);
const circle = (x, y, r) => hypot(x, y) - r;

// Signed distance to the silhouette and the compressed area inside it.
function boot(x, z) {
  // A lugged sole with a narrow arch and a pair of split heel blocks.
  const side = abs(z);
  const fore = union(oval(x - 0.41, z, 0.421, 0.343), box(x - 0.187, z, 0.276, 0.274, 0.121), 0.111);
  const heel = box(x + 0.534, z, 0.27, 0.237, 0.126);
  const waist = box(x + 0.187, z, 0.235, 0.152, 0.07);
  const edge = union(union(fore, waist, 0.153), heel, 0.12);
  const bars = abs(repeat(x + 0.418 * side - 0.052, 0.194)) - 0.043;
  const chevron = max(bars, side - 0.173, 0.021 - side, -0.021 - x, x - 0.673);
  const sidewall = max(0.196 - side, abs(repeat(x - 0.228 * side, 0.179)) - 0.056);
  const heelBars = max(abs(repeat(x - 0.021, 0.153)) - 0.043, side - 0.2, 0.024 - side, x + 0.336);
  const toe = max(0.644 - x, abs(repeat(z, 0.145)) - 0.043);
  return [edge, max(edge + 0.029, min(chevron, sidewall, heelBars, toe))];
}

function mud(x, z) {
  // A separate heel and a tread that alternates direction across the sole.
  const heel = box(x + 0.595, z, 0.226, 0.247, 0.105);
  const toe = union(oval(x - 0.415, z, 0.386, 0.298), box(x - 0.14, z, 0.33, 0.28, 0.105), 0.074);
  const edge = union(heel, toe, 0.031);
  const slats = max(abs(repeat(x + (x < 0 ? -0.52 : 0.52) * z, 0.142)) - 0.031, abs(z) - 0.158);
  const rivets = circle(repeat(x, 0.137), abs(z) - 0.214, 0.035);
  const grip = min(slats, rivets, abs(edge + 0.05) - 0.017);
  return [edge, max(grip, edge + 0.03)];
}
function fox(x, z) {
  // Three rear lobes and four tapering digital pads with a claw ahead.
  const side = abs(z);
  let heel = union(oval(x + 0.321, z, 0.306, 0.263), oval(x + 0.463, side - 0.216, 0.187, 0.164), 0.088);
  heel = union(heel, oval(x + 0.574, z, 0.156, 0.154), 0.055);
  let pads = 99;
  for (const [u, v, r, h, a, reach] of [
    [0.349, 0.158, 0.237, 0.129, 0.16, 0.816],
    [0.141, 0.464, 0.219, 0.119, 0.352, 0.557],
  ]) {
    const dx = x - u,
      dy = side - v;
    const k = dx * cos(a) - dy * sin(a),
      j = dx * sin(a) + dy * cos(a);
    const pad = oval(k, j, r, h * (1 - 0.183 * clamp(k / r)));
    const t = clamp((x - (u + r + 0.046)) / (reach - u - r - 0.046));
    const claw = segment(x, dy + (x - u) * sin(a), u + r + 0.083, 0, reach, 0) - 0.061 * (1 - 0.81 * t);
    pads = min(pads, pad, claw);
  }
  const edge = min(pads, heel);
  return [edge, edge + 0.031];
}
function hoof(x, z) {
  // A broad metal shoe follows the outside wall of the hoof. The central
  // frog and the nail seats break the outline at a grazing angle.
  const y = abs(z);
  const wall = oval(x - 0.015, z, 0.776, 0.627);
  const opening = box(x + 0.768, z, 0.423, 0.328, 0.133);
  const edge = max(wall, -opening);
  let shoe = max(wall + 0.018, -0.195 - wall);
  const nails = [
    [0.56, 0.343],
    [0.34, 0.455],
    [0.084, 0.505],
    [-0.166, 0.488],
    [-0.395, 0.414],
  ];
  for (const [cx, cy] of nails) shoe = max(shoe, -box(x - cx, y - cy, 0.041, 0.039, 0.009));
  const frog = segment(x, y, -0.333, 0.19, 0.249, 0) - 0.057;
  return [edge, min(shoe, frog)];
}

const plans = {
  snow: {
    field: boot,
    half: 0.492,
    tones: '263756 31577b 80b2d1 d4e9ef fffff7',
    label: 'Blue compacted snow under a split rubber tread',
  },
  mud: {
    field: mud,
    half: 0.478,
    tones: '190f1c 382026 6d3f31 ab6845 d6aa7b',
    label: 'Wet terracotta, ridged heel and recessed studs',
  },
  fox: {
    field: fox,
    half: 0.812,
    tones: '122124 203733 49683c 92ad43 e3db7a',
    label: 'Clawed fox print pressed into moss',
  },
  hoof: {
    field: hoof,
    half: 0.846,
    tones: '291922 512c2c 975337 dc9552 fce4a2',
    label: 'Horseshoe wall, nail seats and frog in dry soil',
  },
};
function palette(str) {
  const ramp = str.split(' ').map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
  return (light) => {
    const x = clamp(light) * 4,
      i = min(floor(x), 3),
      k = 0.34 * (x - i) + 0.66 * smooth(0.216, 0.782, x - i);
    return ramp[i].map((v, j) => mix(v, ramp[i + 1][j], k));
  };
}
const fields = {};
for (const [name, { field, half, tones, label }] of Object.entries(plans)) {
  function height(x, z) {
    const [a, b] = field(x * 1.1, z * 1.1);
    const grain = noise(x * 49 + 17, z * 48, 78);
    const grit = noise(x * 17, z * 18, 38) - 0.5;
    const drift = (name === 'mud' ? 0.044 : 0.018) * grit + 0.006 * (grain - 0.5);
    const d = a + drift;
    const depressed = 1 - smooth(-0.025, 0.015, d);
    const pressed = 1 - smooth(-0.014, 0.012, b + 0.34 * drift);
    const rim = bell((d - 0.037) / 0.062) * (0.73 + 0.37 * grit + 0.12 * grain);
    const trail = 1 - smooth(0.066, 0.173, d - 0.036 * grit);
    const edge = 1 - smooth(0.015, 0.118, d - 0.023 * grit);
    const altitude =
      trail * (0.035 - 0.012 * depressed - 0.018 * pressed + 0.059 * rim + 0.006 * grit + 0.002 * grain);
    return { depressed, pressed, rim, grain, d, edge, altitude };
  }
  fields[name] = height;
  paint(
    'step_' + name,
    label,
    (x, y) => {
      const z = half * y,
        h = height(x, z);
      if (h.edge < 0.001) return 0;
      const slope = (height(x + 0.013, z + 0.007).altitude - height(x - 0.013, z - 0.007).altitude) / 0.028;
      const lip = clamp(0.46 * slope);
      const occlusion = clamp(-slope * 0.55);
      let value =
        0.546 +
        0.25 * h.rim -
        0.125 * h.depressed -
        0.26 * h.pressed +
        0.342 * lip -
        0.244 * occlusion +
        0.061 * h.grain;
      value += 0.129 * bell((h.d + 0.038) / 0.017);
      if (name === 'mud' || name === 'snow') {
        const fleck = sin(96 * z + 24 * x + 4 * sin(13 * x)) + 0.252 * noise(x * 8, z * 7);
        value += h.depressed * h.pressed * smooth(1.09, 1.24, fleck) * (name === 'mud' ? 0.594 : 0.356);
      }
      return [h.edge, clamp(value)];
    },
    { side: 256, samples: 2, palette: palette(tones) },
  );
}

paint(
  'step_pool',
  'Reflected skylight pooling between the treads of a muddy print',
  (x, y) => {
    const z = y * plans.mud.half;
    const [d, cut] = mud(1.1 * x, 1.1 * z);
    if (d > -0.053 || cut > 0) return 0;
    const stripe = sin(56 * z + 11 * x + 5 * noise(4 * x, 3 * z));
    const hit = 0.573 + 0.427 * smooth(0.42, 0.87, stripe);
    return [smooth(-0.008, -0.04, cut), hit];
  },
  { side: 192, samples: 2 },
);

// Build a compact height field, trimming the area outside the lip. The
// normals use finite differences in model units, with CCW winding from above.
const folder = new URL('../../meshes/', import.meta.url);
const check = process.argv.includes('--check');
if (!check) mkdirSync(folder, { recursive: true });
function emit(file, data) {
  const target = new URL(file, folder);
  const bytes = JSON.stringify(data, null, file.endsWith('.provenance.json') ? 2 : 0) + '\n';
  if (check) {
    if (readFileSync(target, 'utf8') !== bytes) throw Error('Stale ' + file);
  } else writeFileSync(target, bytes);
}
for (const [name, { half, label }] of Object.entries(plans)) {
  const data = { positions: [], normals: [], uvs: [], indices: [] };
  const n = 80,
    m = Math.round(n * half);
  const height = fields[name];
  const map = new Map(),
    round = (x) => Number(x.toFixed(6));
  function index(i, j) {
    const id = j * (n + 1) + i;
    if (map.has(id)) return map.get(id);
    const u = i / n,
      v = j / m,
      x = 2 * u - 1,
      z = half * (2 * v - 1);
    const k = data.positions.length / 3;
    map.set(id, k);
    data.positions.push(round(x * 0.5), round(height(x, z).altitude * 0.5), round(z * 0.5));
    const h = (dx, dz) => height(x + dx, z + dz).altitude;
    const normal = [h(-0.019, 0) - h(0.019, 0), 0.038, h(0, -0.019) - h(0, 0.019)];
    const len = hypot(...normal);
    data.normals.push(...normal.map((a) => round(a / len)));
    data.uvs.push(round(u), round(1 - v));
    return k;
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const x = (2 * (i + 0.5)) / n - 1,
        z = ((2 * (j + 0.5)) / m - 1) * half;
      if (height(x, z).d > 0.236) continue;
      const a = index(i, j),
        b = index(i + 1, j),
        c = index(i + 1, j + 1),
        d = index(i, j + 1);
      data.indices.push(a, d, b, b, d, c);
    }
  const file = 'step_' + name + '.mesh.json';
  const script = 'tools/meshes/footfalls.mjs';
  const meta = file + '.provenance.json';
  if (
    !check &&
    existsSync(new URL(meta, folder)) &&
    JSON.parse(readFileSync(new URL(meta, folder))).generator?.script !== script
  )
    throw Error('Existing geometry in ' + file);
  if (!Object.values(data).flat().every(Number.isFinite) || data.indices.length === 0)
    throw Error('Invalid ' + name);
  emit(file, data);
  emit(meta, {
    asset: file,
    kind: label,
    triangles: data.indices.length / 3,
    generator: { script, tool: 'Original procedural relief from analytic distance fields in Node.js' },
    output_licence: 'CC0-1.0',
    ai_generated: false,
    date,
  });
  console.log(name, data.indices.length / 3, 'triangles');
}

paint(
  'step_puff',
  'A low spray with a broken rim of fine grains',
  (x, y) => {
    const t = atan2(y, x),
      n = noise(7 * x, 8 * y);
    const r = hypot(x * 0.89, y * 1.13) + 0.083 * cos(5 * t) + 0.058 * sin(8 * t) + 0.162 * (n - 0.5);
    return [smooth(0.805, 0.593, r), clamp(0.816 - 0.214 * y + 0.133 * n)];
  },
  { side: 128, samples: 3 },
);
paint(
  'step_fleck',
  'An irregular angular grain for snow, stone and clay',
  (x, y) => {
    const a = atan2(y, x),
      r = hypot(x, y);
    const shade = y + 0.471 * x < -0.071 ? 0.983 : 0.641;
    return [smooth(0.766, 0.704, r + 0.1 * cos(3 * a) + 0.079 * sin(4 * a)), shade];
  },
  { side: 64, samples: 3 },
);
paint(
  'step_vein',
  'Two tone leaf with a scored central vein',
  (x, y) => {
    const k = x + 0.21 * (1 - y * y);
    const d = abs(k) + abs(y) ** 1.64 * 0.512;
    return [smooth(0.429, 0.399, d), abs(k) < 0.043 ? 1 : k > 0 ? 0.578 : 0.873];
  },
  { side: 96, samples: 4 },
);
paint(
  'step_flash',
  'A short cross on compacted crystals or damp ground',
  (x, y) => {
    const radius = hypot(x, y),
      theta = atan2(y, x);
    const tip = 0.127 + 0.76 * abs(cos(2 * theta)) ** 9;
    return smooth(tip + 0.019, tip - 0.019, radius);
  },
  { side: 64, samples: 3 },
);

// Solid specks tumble over the planted print. They can be reused at
// different scales and take pigment from the emitter.
model('step_chip', 'Small broken stone with cut faces', ({ bevel, material }) => {
  material(0);
  bevel(
    [
      [-0.284, 0.33, 0.248, 0.106, -0.04],
      [-0.146, 0.41, 0.33, 0.124],
      [0.217, 0.272, 0.267, 0.116],
      [0.366, 0.17, 0.17, 0.08, 0.06],
    ],
    1.16,
  );
});
paint(
  'step_facets',
  'Frost, earth and rock values for the cast fragments',
  (x) => [1, 0.483 + 0.258 * (x + 1)],
  { side: 32 },
);
