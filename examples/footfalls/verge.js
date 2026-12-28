import * as T from 'three';

// The edges share one flat-shaded mesh. Keep the walkable part at y=0 so the
// soles, pads and the film of water can all meet the same contact plane.
const schemes = {
  snow: ['#dbeaf1', '#b9d4e2', '#90b7cd', '#fffdf2', '#536483', '#95a9bb', '#29536a', '#5b888b', '#d44724'],
  mud: ['#b47850', '#975437', '#70361e', '#ddaa6d', '#5f4237', '#a57661', '#697042', '#b79945', '#ecb14d'],
  fox: ['#93a94d', '#698337', '#344c22', '#c9cd67', '#455747', '#849677', '#325d35', '#8daa35', '#f99b36'],
  hoof: ['#e5b279', '#ca915c', '#af7049', '#ffdd97', '#65514d', '#bb9571', '#86673c', '#ceb054', '#e0782d'],
};
const W = 3.8,
  D = 2.6;

export function verge(surface) {
  let seed = 417;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (min, max) => min + (max - min) * rnd();
  const [light, dark, shadow, shine, slate, stone, leaf, tip, fruit] = schemes[surface];
  const winter = surface === 'snow',
    forest = surface === 'fox';
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 1024;
  const c = canvas.getContext('2d');
  const background = c.createLinearGradient(0, 0, canvas.width * 0.76, canvas.height);
  background.addColorStop(0, dark);
  background.addColorStop(0.42, light);
  background.addColorStop(0.76, light);
  background.addColorStop(1, dark);
  c.fillStyle = background;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.translate(canvas.width / 2, canvas.height / 2);
  c.scale(canvas.width / W, canvas.height / D);
  function oval(x, z, a, b, angle, color, alpha) {
    c.beginPath();
    c.ellipse(x, z, a, b, angle, 0, 2 * Math.PI);
    c.fillStyle = color;
    c.globalAlpha = alpha;
    c.fill();
  }
  for (let j = 0; j < 330; j++) {
    const x = range(-W / 2, W / 2),
      z = range(-D / 2, D / 2);
    const w = range(0.023, 0.45);
    oval(x, z, w, w * range(0.09, 0.6), -0.28, rnd() > 0.42 ? shine : dark, range(0.024, 0.09));
  }
  // Low sun catches the tops of ripples, pebbles and flecks in the soil.
  for (let i = 0; i < 7200; i++) {
    const x = range(-W / 2, W / 2),
      z = range(-D / 2, D / 2);
    const size = range(0.001, 0.005);
    oval(x, z, size * range(0.65, 2.15), size, -0.45, i % 3 ? shine : shadow, range(0.11, 0.44));
  }
  if (surface === 'mud') {
    for (const [x, z, size] of [
      [-1.35, -0.7, 0.33],
      [1.18, 0.72, 0.45],
      [0.88, 0.93, 0.21],
      [-1.24, -0.98, 0.24],
    ]) {
      oval(x, z, size, 0.11, -0.32, '#662b1f', 0.6);
      oval(x + 0.01, z + 0.019, size - 0.01, 0.092, -0.32, '#94a6a2', 0.65);
      oval(x - 0.01, z + 0.018, size * 0.77, 0.02, -0.32, '#e9e8ca', 0.58);
      oval(x + 0.08, z + 0.046, size * 0.33, 0.006, -0.32, '#f4f4e4', 0.7);
    }
  }
  const points = [],
    colors = [];
  function tint(a, b, t) {
    return new T.Color(a).lerp(new T.Color(b), t);
  }
  const lamp = new T.Vector3(-0.67, 1, -0.52).normalize();
  const u = new T.Vector3(),
    v = new T.Vector3();
  function tri(a, b, d, paint) {
    u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    v.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
    const diffuse = Math.max(0, u.cross(v).normalize().dot(lamp));
    const color = new T.Color(paint).multiplyScalar(0.56 + 0.58 * diffuse);
    points.push(...a, ...b, ...d);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }
  const pebble = new T.DodecahedronGeometry(1).getAttribute('position');
  function gem(x, y, z, a, b, d, color, cap = false) {
    const angle = rnd() * Math.PI,
      co = Math.cos(angle),
      si = Math.sin(angle);
    const corner = (i) => [
      x + a * pebble.getX(i) * co + d * pebble.getZ(i) * si,
      y + b * pebble.getY(i),
      z - a * pebble.getX(i) * si + d * pebble.getZ(i) * co,
    ];
    for (let j = 0; j < pebble.count; j += 3) {
      const p = corner(j),
        q = corner(j + 1),
        r = corner(j + 2);
      if (Math.max(p[1], q[1], r[1]) < 0) continue;
      tri(p, q, r, cap && p[1] + q[1] + r[1] > y * 3 + b * 0.52 ? light : color);
    }
  }
  function shade(x, z, a, d) {
    for (let n = 0; n < 4; n++)
      oval(
        x + a * 0.34,
        z + d * 0.35,
        a * (1.09 + n * 0.13),
        d * (1.07 + n * 0.13),
        0.32,
        winter ? '#456aa1' : '#311e14',
        0.116,
      );
  }
  function rock(x, z, size) {
    const w = size * range(0.72, 1.3);
    shade(x, z, w, size * 0.76);
    gem(
      x,
      size * 0.04,
      z,
      w,
      size * range(0.35, 0.92),
      size * 0.78,
      tint(slate, stone, rnd()),
      winter && size > 0.083,
    );
  }
  function plant(x, z, s) {
    shade(x, z, s * 0.78, s * 0.57);
    const count = forest ? 10 : 7;
    const angle = rnd() * 6;
    for (let j = 0; j < count; j++) {
      const theta = angle + j * 2.4,
        dx = Math.sin(theta),
        dz = Math.cos(theta);
      const length = range(0.43, 1.24) * s;
      const height = range(0.28, 1.05) * s;
      const w = s * (winter ? 0.118 : forest ? 0.245 : 0.113);
      const root = [x, 0.003, z];
      const spine = [x + dx * length * 0.54, height, z + dz * length * 0.54];
      const end = [x + dx * length, height * range(0.55, 1.2), z + dz * length];
      const color = tint(leaf, tip, range(0.01, 0.84));
      for (const sign of [-1, 1]) {
        const edge = [spine[0] + dz * w * sign, height * 0.7, spine[2] - dx * w * sign];
        tri(root, spine, edge, color);
        tri(spine, end, edge, tint(color, winter ? '#b8dfd3' : shine, 0.24));
      }
    }
    if (winter || forest) {
      for (let i = 0; i < 3; i++) {
        const r = range(0.064, 0.124) * s;
        gem(x + range(-0.26, 0.22) * s, s * 0.85 + r * i * 0.4, z + range(-0.25, 0.25) * s, r, r, r, fruit);
      }
    }
  }
  function pine(x, z, angle, size) {
    const dx = Math.cos(angle),
      dz = Math.sin(angle);
    for (let j = 0; j < 17; j++) {
      const t = j / 16,
        ax = x + dx * size * t,
        az = z + dz * size * t;
      const height = 0.044 + 0.1 * t;
      shade(ax, az, 0.052, 0.043);
      for (const sign of [-1, 1]) {
        const a = angle + sign * range(0.25, 0.84);
        const length = size * (1.04 - t) * range(0.12, 0.4) + 0.038;
        const end = [ax + Math.cos(a) * length, height + 0.037, az + Math.sin(a) * length];
        const root = [ax, height, az];
        const side = [
          ax + Math.cos(a) * length * 0.42 + dz * sign * 0.052,
          height + 0.01,
          az + Math.sin(a) * length * 0.42 - dx * sign * 0.052,
        ];
        tri(root, end, side, tint(leaf, tip, t * 0.72 + rnd() * 0.28));
        if (j % 3 === 0) tri([ax, height + 0.005, az], end, [side[0], height + 0.021, side[2]], light);
      }
    }
  }
  // Two asymmetric banks leave a broad diagonal path for painting.
  for (const [x, z, s] of [
    [-1.66, -0.86, 0.3],
    [-1.24, -1.18, 0.25],
    [-0.48, -1.36, 0.16],
    [1.23, 1.14, 0.31],
    [1.65, 0.84, 0.21],
    [0.41, 1.35, 0.18],
    [1.76, -1.34, 0.19],
    [-1.79, 1.35, 0.21],
  ]) {
    for (let j = 0; j < 12; j++) {
      const dx = range(-1.47, 1.4) * s,
        dz = range(-0.62, 0.84) * s;
      rock(x + dx, z + dz, s * range(0.1, 0.51));
    }
    rock(x, z, s);
    plant(x + s * 1.12, z + s * 0.04, s * 0.76);
    plant(x - s * 0.28, z + s * 0.95, s * 0.59);
    if (forest) plant(x - s * 0.74, z - 0.15, s * 1.12);
  }
  for (let i = 0; i < 108; i++) {
    const x = range(-1.93, 1.93),
      z = range(-1.33, 1.33);
    if (Math.abs(z + 0.23 * x) < 0.65) continue;
    if (i % 4 === 0) plant(x, z, range(0.032, 0.104));
    else rock(x, z, range(0.009, 0.04));
  }
  if (winter) {
    pine(-2, -0.5, -0.45, 0.87);
    pine(-1.13, -1.44, 0.88, 0.69);
    pine(1.87, 1.45, -2.45, 0.98);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const ground = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshBasicMaterial({ map: texture }));
  ground.rotation.x = -Math.PI * 0.5;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const accents = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  const object = new T.Group();
  object.add(ground, accents);
  return {
    object,
    resize(width, depth, metre) {
      object.scale.set((width / W) * metre, metre, (depth / D) * metre);
    },
    dispose() {
      object.removeFromParent();
      for (const m of [ground, accents]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      texture.dispose();
    },
  };
}
