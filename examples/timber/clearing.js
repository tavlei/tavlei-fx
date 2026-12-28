// Hand-built shore and props. Distances in the clearing use the tree's
// units. All opaque scenery is packed into one flat-shaded mesh per surface.
import * as T from 'three';
const { sin, cos, PI, atan2, hypot } = Math;
const tau = 2 * PI;
const at = ([x, y, z], u, v, w) => [x + u, y + v, z + w];
const polar = (p, r, a, h = 0) => at(p, r * cos(a), h, r * sin(a));
function random(seed) {
  let x = seed;
  return () => {
    x = (1664525 * x + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

const snow = {
  earth: '#654b50',
  side: '#978589',
  edge: '#9bc7ec',
  grass: '#e1f1fb',
  light: '#fffbef',
  shadow: '#c6e2fa',
  reed: '#87abc1',
  bush: '#537d8b',
  sun: '#9dc5c5',
  flowers: '#eb7450',
  lake: '#346c94',
  glint: '#87cede',
  bank: '#aab7bb',
};
const fall = {
  earth: '#76403c',
  side: '#ae6144',
  edge: '#bd8338',
  grass: '#dfa84e',
  light: '#ffdb74',
  shadow: '#bc8141',
  reed: '#e88d2b',
  bush: '#a8542a',
  sun: '#f09222',
  flowers: '#fff1bf',
  lake: '#397385',
  glint: '#9ed7cf',
  bank: '#a7916d',
};
const mist = {
  earth: '#613943',
  side: '#a76c54',
  edge: '#528555',
  grass: '#79b57c',
  light: '#add484',
  shadow: '#59865b',
  reed: '#a5bc47',
  bush: '#317865',
  sun: '#72a345',
  flowers: '#ffb6ba',
  lake: '#476a86',
  glint: '#9edade',
  bank: '#bb988a',
};
const green = {
  earth: '#70413d',
  side: '#b06944',
  edge: '#699e39',
  grass: '#96c450',
  light: '#cae55e',
  shadow: '#6c9c3b',
  reed: '#d0c648',
  bush: '#397441',
  sun: '#79b537',
  flowers: '#fff3cf',
  lake: '#326f81',
  glint: '#79ccc4',
  bank: '#b49976',
};
const palettes = { apple: green, spruce: snow, birch: fall, cherry: mist };

function baker() {
  const positions = [],
    colors = [];
  const v = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    q = new T.Quaternion(),
    tint = new T.Color();
  const transform = new T.Matrix4();
  function tri(a, b, c, color, gain = 1) {
    tint.set(color).multiplyScalar(gain);
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
  }
  function use(geo, color, p, scale, rotation, gain = 1) {
    const a = geo.getAttribute('position');
    transform.compose(
      new T.Vector3(...p),
      rotation?.isQuaternion ? rotation : q.setFromEuler(new T.Euler(...(rotation ?? [0, 0, 0]), 'YXZ')),
      new T.Vector3(...scale),
    );
    tint.set(color).multiplyScalar(gain);
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(transform);
      positions.push(v.x, v.y, v.z);
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  const cube = new T.BoxGeometry().toNonIndexed(),
    ico = new T.IcosahedronGeometry(1),
    stone = new T.DodecahedronGeometry(1);
  const cone = new T.ConeGeometry(1, 1, 7).toNonIndexed();
  const rod = new T.CylinderGeometry(1, 1, 1, 7).toNonIndexed();
  function box(p, scale, color, yaw = 0, roll = 0, pitch = 0) {
    use(cube, color, p, scale, [pitch, yaw, roll]);
  }
  function orb(p, scale, color, angle = 0, soft = false, gain = 1) {
    use(soft ? stone : ico, color, p, scale, [0.05, angle, 0.091], gain);
  }
  function line(p, r, radius, color, tip = false) {
    const a = new T.Vector3(...p),
      b = new T.Vector3(...r),
      axis = b.clone().sub(a);
    const len = axis.length();
    if (len < 1e-5) throw Error('Short line');
    use(
      tip ? cone : rod,
      color,
      a.add(b).multiplyScalar(0.5).toArray(),
      [radius, len, radius],
      new T.Quaternion().setFromUnitVectors(up, axis.normalize()),
    );
  }
  function finish(lit = true) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const material = lit
      ? new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
      : new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    const mesh = new T.Mesh(geo, material);
    mesh.castShadow = lit;
    mesh.receiveShadow = lit;
    for (const g of [cube, ico, stone, cone, rod]) g.dispose();
    return mesh;
  }
  return { box, orb, tri, line, finish };
}
export function clearing(name) {
  const rand = random(117),
    c = palettes[name],
    snowy = c === snow;
  const land = baker(),
    props = baker(),
    pool = baker();
  const { box, orb, line } = props;
  const group = new T.Group();
  const origin = [0, 0, 0],
    water = -0.245;
  // An irregular flat clearing, stepped rim, two strata of rock and a
  // sliver of sand at the waterline. Never distort the central contact plane.
  function shore(center, radius, phase, main = false) {
    const n = main ? 28 : 16;
    const loop = Array.from({ length: n }, (_, j) => {
      const a = (j * tau) / n + phase;
      const r = radius * (1 + 0.061 * sin(3 * a + 1.8) + 0.081 * sin(5 * a) + 0.05 * (rand() - 0.5));
      return { a, r };
    });
    const rows = [
      [1, 0, c.grass],
      [1.022, -0.045, c.edge],
      [1.019, -0.092, c.edge],
      [0.992, -0.114, c.earth],
      [1, -0.197, c.side],
      [1.038, -0.241, c.bank],
      [1.05, -0.277, c.bank],
    ];
    const rings = rows.map(([s, h]) => loop.map(({ r, a }) => polar(center, r * s, a, h)));
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      land.tri(center, rings[0][k], rings[0][j], c.grass, 0.975 + 0.025 * rand());
      for (let i = 1; i < rows.length; i++) {
        const a = rings[i - 1],
          b = rings[i],
          color = rows[i][2],
          shade = 0.86 + 0.14 * rand();
        land.tri(a[j], a[k], b[k], color, shade);
        land.tri(a[j], b[k], b[j], color, shade);
      }
      const foam = (s, scale) => polar(center, loop[s].r * scale, loop[s].a, water + 0.003 - center[1]);
      const bands = [
        [1.041, 1.071, 1.19],
        [1.071, 1.139, 1.04],
        [1.139, 1.218, 1.006],
      ];
      for (const [start, end, light] of bands) {
        const v = (s) => foam(s, start),
          w = (s) => foam(s, end);
        const shade = start === 1.041 ? c.glint : c.lake;
        pool.tri(v(j), w(k), v(k), shade, light);
        pool.tri(v(j), w(j), w(k), shade, light);
      }
    }
    return loop;
  }
  const rim = shore(origin, 2.065, 0, true);
  // Lay bands of colour under the water with sparse short specular ripples.
  pool.box([0, water - 0.055, 0], [60, 0.1, 60], c.lake);
  for (let j = 0; j < 158; j++) {
    const p = polar([0, water + 0.001, 0], 2.11 + rand() * 2.25, rand() * tau);
    const radius = 0.05 + rand() * 0.28,
      angle = 0.46 + rand() * 0.22;
    pool.box(p, [radius, 0.002, 0.006 + 0.013 * rand()], j % 5 === 1 ? '#def6d9' : c.glint, angle);
  }
  const plants = (p, s, a) => {
    for (let k = 0; k < 5; k++) {
      const b = a + k * 2.375;
      const h = s * (0.4 + 0.74 * rand());
      const q = polar(p, s * 0.176, b);
      const tip = polar(q, h * 0.58, b, h);
      const mid = polar(q, h * 0.145, b, h * 0.5);
      const color = k % 2 ? c.sun : c.light;
      for (const side of [-1, 1])
        props.tri(q, polar(mid, s * 0.178, b + (side * PI) / 2), tip, color, side === 1 ? 0.9 : 1.07);
    }
  };
  function pebble(p, s, light) {
    const rotation = rand() * tau;
    orb(p, [s * 1.21, s * 0.82, s], light ? '#a7ac9d' : '#546773', rotation, true);
    if (snowy) orb(at(p, 0, 0.41 * s, 0), [s * 1.106, s * 0.534, s], c.light, rotation, true);
  }
  function shrub(p, s) {
    const n = 4 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) {
      const a = (tau * k) / n;
      const q = polar(p, s * 0.64, a, s * (0.4 + 0.26 * rand()));
      const w = s * (0.59 + rand() * 0.34);
      orb(q, [w, w, w], k % 3 ? c.bush : c.sun, a, false, 0.86 + 0.25 * rand());
      if (snowy) orb(at(q, 0, w * 0.53, 0), [w * 0.94, w * 0.61, w * 0.94], c.grass, a);
      if (k % 2 === 0)
        orb(
          at(q, 0.009, w * 0.92, 0),
          [s * 0.173, s * 0.17, s * 0.166],
          name === 'apple' ? '#ffc048' : c.flowers,
          a,
        );
    }
  }
  const dockAngle = 1.328;
  for (const [i, { a, r }] of rim.entries()) {
    const place = (depth, dh = 0) => polar(origin, r * depth, a, dh);
    const front = sin(a + 0.46) > 0.256;
    if ((i % 3 === 1 || i % 7 === 0) && Math.abs(a - dockAngle) > 0.32)
      pebble(place(1.04, water + 0.039), 0.113 + rand() * 0.104, i % 2 === 0);
    if (i % 2 === 0) plants(place(0.924), 0.074 + 0.064 * rand(), a);
    if (!front && i % 3 === 2) shrub(place(0.872), 0.107 + rand() * 0.15);
    if (i % 4 === 0 || i === 7)
      for (let j = 0; j < 4; j++) {
        const q = polar(place(1.09, water), 0.07 + rand() * 0.08, j * 1.59);
        const h = 0.103 + rand() * 0.189;
        line(q, at(q, 0.03, h, 0), 0.009, c.reed);
        if (j % 2) line(at(q, 0.03, h - 0.058, 0), at(q, 0.036, h + 0.01, 0), 0.018, '#a34b2d');
      }
  }
  // Scattered little blades and ground flowers, away from the trunk.
  for (let i = 0; i < 182; i++) {
    const a = tau * rand(),
      r = Math.sqrt(rand()) * 1.79;
    const p = polar(origin, r, a, 0.001 + rand() * 0.002);
    if (r < 0.245) continue;
    const w = 0.022 + rand() * 0.058;
    const col = i % 3 ? c.light : c.shadow;
    land.tri(p, at(p, -w, 0, w * 0.08), at(p, w * 0.72, 0, w * 0.43), col, 0.855);
    land.tri(at(p, -w, 0, w * 0.08), at(p, w * 0.72, 0, w * 0.43), at(p, w * 0.54, 0, w * 0.6), col, 0.83);
    if (r > 1.13 && i % 6 === 2) plants(p, 0.033 + rand() * 0.041, a);
    if (!snowy && i % 11 === 1 && r > 1.22) {
      line(p, at(p, 0, 0.066, 0), 0.005, c.bush);
      for (let j = 0; j < 5; j++)
        orb(polar(p, 0.028, (tau * j) / 5, 0.069), [0.021, 0.012, 0.017], i % 2 ? c.flowers : '#ffcf35', a);
      orb(at(p, 0, 0.08, 0), [0.015, 0.014, 0.015], '#f5a532', a);
    }
  }
  // Short split rail fence behind the clearing. Small caps and nails
  // catch the light at the natural edges of the board.
  const fence = [
    [-1.425, 0, -0.624],
    [-1.191, 0, -1.144],
    [-0.717, 0, -1.509],
    [-0.112, 0, -1.724],
    [0.483, 0, -1.723],
  ];
  fence.forEach((p, i) => {
    const q = fence[i + 1],
      h = 0.272 + 0.064 * rand();
    box(at(p, 0, h * 0.5, 0), [0.078, h, 0.082], '#86452c', i * 0.273);
    box(at(p, 0, h + 0.013, 0), [0.088, 0.027, 0.091], snowy ? c.light : '#d99b57', i * 0.273);
    if (!q) return;
    const angle = atan2(p[2] - q[2], q[0] - p[0]);
    const mid = at(p, (q[0] - p[0]) / 2, 0, (q[2] - p[2]) / 2);
    const size = hypot(q[0] - p[0], q[2] - p[2]);
    for (const y of [0.091, 0.217]) {
      const b = at(mid, 0.036 * sin(angle), y, 0.036 * cos(angle));
      box(b, [size + 0.048, 0.064, 0.043], i % 2 ? '#a66031' : '#c18146', angle, sin(i * 11 + y * 8) * 0.057);
      if (snowy && y > 0.1)
        box(at(b, 0, 0.039, 0), [size, 0.023, 0.054], c.light, angle, sin(i * 11 + y * 8) * 0.057);
    }
  });
  // A stack of sawlogs with two visible rings at each end.
  for (const [i, [x, y]] of [
    [1.05, 0.116],
    [1.316, 0.111],
    [1.181, 0.303],
  ].entries()) {
    const p = [x, y, -1.331],
      q = at(p, 0.111, 0, 0.621 - i * 0.053);
    line(p, q, 0.114, '#733c30');
    line(at(q, 0, 0, -0.009), at(q, 0.006, 0, 0.025), 0.098, '#efaf64');
    line(at(q, 0.006, 0, 0.025), at(q, 0.007, 0, 0.028), 0.067, '#b9713e');
    line(at(q, 0.007, 0, 0.028), at(q, 0.007, 0, 0.031), 0.048, '#f5bc74');
    if (snowy && i === 2) line(at(p, 0, 0.044, 0), at(q, 0, 0.044, 0), 0.1, c.light);
  }
  shrub([1.605, 0, -0.413], 0.134);
  shrub([-1.46, 0, -0.41], 0.194);
  // Mooring posts, a plank jetty and a small red skiff on the near shore.
  const dock = [0.034, 0.006, 1.674];
  for (const [j, x] of [-0.209, 0.209].entries()) {
    for (const z of [0.114, 0.773]) {
      const y = j === 0 ? 0.118 : 0.091;
      const p = at(dock, x, water - 0.05, z);
      line(p, at(dock, x, y, z), 0.051, '#855035');
      line(at(dock, x, y, z), at(dock, x, y + 0.012, z), 0.049, snowy ? c.light : '#f3b868');
      line(at(dock, x, 0.043, z), at(dock, x, 0.075, z), 0.054, '#deb367');
    }
    box(at(dock, x * 0.77, -0.058, 0.43), [0.061, 0.052, 0.93], '#603433');
  }
  for (let j = 0; j < 8; j++) {
    const p = at(dock, 0.016 * sin(j * 6.862), 0, 0.116 * j);
    box(p, [0.521 + 0.053 * rand(), 0.047, 0.107], j % 3 === 1 ? '#a56637' : '#c78850', 0.033 * sin(j * 2.3));
    for (const s of [-1, 1]) box(at(p, s * 0.15, 0.024, 0), [0.016, 0.002, 0.014], '#633b3c');
    if (snowy && j % 3) box(at(p, 0, 0.028, 0), [0.427, 0.014, 0.091], c.light);
  }
  const boat = [0.782, water + 0.024, 2.372],
    turn = 0.68;
  const pt = (x, y, z) => at(boat, x * cos(turn) + z * sin(turn), y, -x * sin(turn) + z * cos(turn));
  box(pt(0, 0.013, 0), [0.316, 0.05, 0.61], '#754033', turn);
  for (const s of [-1, 1]) {
    box(pt(0.168 * s, 0.064, -0.031), [0.041, 0.125, 0.65], '#c93f28', turn, -s * 0.11);
    box(pt(0.176 * s, 0.131, -0.031), [0.058, 0.018, 0.698], '#ffbf6c', turn);
    line(pt(0.165 * s, 0.067, 0.271), pt(0, 0.086, 0.504), 0.071, '#b53d26');
    line(pt(0.17 * s, 0.132, 0.27), pt(0, 0.15, 0.518), 0.024, '#ffbe6c');
  }
  box(pt(0, 0.08, -0.352), [0.341, 0.12, 0.043], '#aa3829', turn);
  for (const z of [-0.224, 0.048, 0.291]) box(pt(0, 0.099, z), [0.31, 0.034, 0.109], '#e4a052', turn);
  line(pt(-0.102, 0.127, -0.317), pt(0.244, 0.187, 0.213), 0.016, '#ffda87');
  line(pt(0.245, 0.187, 0.213), pt(0.382, 0.205, 0.428), 0.039, '#a45535');
  line(pt(-0.17, 0.11, -0.188), at(dock, 0.209, 0.082, 0.773), 0.008, '#ffe7a3');
  const left = [-2.953, -0.101, -0.986],
    far = [-0.233, -0.124, -3.722];
  shore(left, 0.58, 0.812);
  shrub(left, 0.29);
  plants(at(left, 0.379, 0, -0.058), 0.217, 2.11);
  pebble(at(left, 0.25, 0.036, 0.318), 0.148, true);
  shore(far, 0.382, 2.031);
  for (let j = 0; j < 4; j++) pebble(polar(far, 0.134, j * 2.81), 0.115 + j * 0.067, j % 2 === 0);
  for (let j = 0; j < 7; j++)
    pebble(
      [2.534 + 0.491 * rand(), water + 0.016, -0.121 + 0.685 * rand()],
      0.134 + 0.174 * rand(),
      j % 2 === 1,
    );
  for (const [x, z] of [
    [-0.872, 2.238],
    [-2.211, 0.798],
    [2.385, 0.737],
    [1.98, -1.722],
  ]) {
    for (let i = 0; i < 4; i++) {
      const pt = polar([x, water + 0.006, z], 0.091 + 0.224 * rand(), rand() * tau);
      orb(pt, [0.105, 0.009, 0.109], snowy ? '#a5ced8' : '#7aa245', i);
      if (i === 1 && !snowy) orb(at(pt, 0, 0.051, 0), [0.047, 0.061, 0.047], '#ffc4bb', i);
    }
  }
  const surface = land.finish();
  surface.castShadow = false;
  group.add(surface, props.finish(), pool.finish(false));
  return group;
}

export function dispose(root) {
  root.traverse((obj) => {
    if (obj.isInstancedMesh) obj.dispose();
    obj.geometry?.dispose();
    for (const m of [obj.material].flat()) {
      m?.map?.image?.close?.();
      m?.map?.dispose();
      m?.dispose();
    }
  });
  root.removeFromParent();
}
