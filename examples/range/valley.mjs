// One static, vertex-colored mesh. The practice rail runs parallel to
// (-.929, 0, 1.424), the same path as placeTarget in range.mjs.
import * as T from 'three';
import { railYaw, base } from './range.mjs';
const plinth = new T.Vector3(...base);
const tau = Math.PI * 2;
const { sin, cos } = Math;

export function valley(scene) {
  let state = 706;
  const noise = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const xyz = [],
    colors = [];
  const paint = new Map();
  const light = new T.Vector3(-0.41, 0.88, 0.319).normalize();
  const ab = new T.Vector3(),
    ac = new T.Vector3();
  function face(a, b, c, hex, lit = true) {
    if (!paint.has(hex)) paint.set(hex, new T.Color(hex));
    const color = paint.get(hex);
    const n = ab.subVectors(b, a).cross(ac.subVectors(c, a)).normalize();
    const bright = lit ? 0.525 + 0.52 * Math.max(0, n.dot(light)) + 0.08 * n.y : 1;
    for (const p of [a, b, c]) {
      xyz.push(p.x, p.y, p.z);
      colors.push(color.r * bright, color.g * bright, color.b * bright);
    }
  }
  const pool = new Map();
  function shape(id, make, x, y, z, w, h, d, color, yaw = 0, lean = 0) {
    if (!pool.has(id)) {
      const mesh = make();
      const g = mesh.index ? mesh.toNonIndexed() : mesh;
      const v = g.attributes.position;
      pool.set(
        id,
        Array.from({ length: v.count }, (_, i) => new T.Vector3().fromBufferAttribute(v, i)),
      );
      g.dispose();
      if (mesh !== g) mesh.dispose();
    }
    const matrix = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(0, yaw, lean, 'YXZ'))
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z);
    const pts = pool.get(id);
    const at = (i) => pts[i].clone().applyMatrix4(matrix);
    for (let i = 0; i < pts.length; i += 3) face(at(i), at(i + 1), at(i + 2), color);
  }
  const slab = (...args) => shape('slab', () => new T.BoxGeometry(1, 1, 1), ...args);
  const gem = (...args) => shape('gem', () => new T.DodecahedronGeometry(1), ...args);
  const stone = (...args) => shape('stone', () => new T.IcosahedronGeometry(1), ...args);
  const log = (...args) => shape('log', () => new T.CylinderGeometry(1, 1, 1, 8), ...args);
  const pine = (...args) => shape('cone', () => new T.CylinderGeometry(0.045, 1, 1, 8), ...args);
  const v = (x, y, z) => new T.Vector3(x, y, z);
  function disc(x, y, z, rx, rz, color, segments = 24, start = 0, end = tau) {
    const at = (t) => v(x + rx * sin(t), y, z + rz * cos(t));
    for (let i = 0; i < segments; i++)
      face(
        v(x, y, z),
        at(start + ((end - start) * i) / segments),
        at(start + ((end - start) * (i + 1)) / segments),
        color,
        false,
      );
  }
  function bow(x, y, z, r, s, width, start, end, color) {
    const at = (a, d) => v(x + (r - d) * sin(a), y, z + (s - d) * cos(a));
    for (let i = 0; i < 18; i++) {
      const a = start + ((end - start) * i) / 18,
        b = start + ((end - start) * (i + 1)) / 18;
      face(at(a, 0), at(b, 0), at(a, width), color, false);
      face(at(a, width), at(b, 0), at(b, width), color, false);
    }
  }
  // Small change in hue from the far bank to the near bank.
  for (let i = 0; i < 46; i++) {
    const z = -18 + i * 0.81;
    const hue = new T.Color(0x15465e).lerp(new T.Color(0x338988), Math.min(1, Math.max(0, (z + 8) / 17)));
    const color = hue.getHex();
    face(v(-20, -0.027, z), v(-20, -0.027, z + 0.81), v(20, -0.027, z), color, false);
    face(v(20, -0.027, z), v(-20, -0.027, z + 0.81), v(20, -0.027, z + 0.81), color, false);
  }
  for (let i = 0; i < 226; i++) {
    const x = noise() * 21 - 10,
      z = noise() * 29 - 13.5;
    const w = 0.049 + 0.37 * noise();
    slab(
      x,
      -0.021,
      z,
      w,
      0.007,
      0.009 + 0.03 * noise(),
      [0x45949b, 0x4eafa9, 0x4ba199, 0x1b6175][i % 4],
      -0.05 + 0.1 * noise(),
    );
  }
  const wood = 0x803a38,
    bronze = 0xd87c40,
    brass = 0xffc461,
    ink = 0x192439;
  const sand = 0xedd299,
    rock = 0x575574;
  function ground(x, z, r, s, green = 0x98bc59) {
    disc(x + 0.155, -0.019, z + 0.18, r * 1.19, s * 1.18, 0x164960);
    disc(x, -0.014, z, r * 1.153, s * 1.142, 0x358788);
    bow(x, -0.008, z, 1.139 * r, 1.134 * s, 0.034, -1.18, 2.47, 0x78cabc);
    log(x, 0.049, z, r * 1.073, 0.249, s * 1.069, 0xac6b57);
    log(x, 0.171, z, r * 1.051, 0.114, s * 1.052, sand);
    log(x, 0.228, z, r, 0.092, s, green);
  }
  function tree(x, z, h, i) {
    const old = i % 4 === 0;
    const top = old
      ? [0xcf5039, 0xff783c, 0xfebf4c]
      : i % 2
        ? [0x174648, 0x1f7066, 0x34946c]
        : [0x14394c, 0x205865, 0x309384];
    disc(x + 0.079, 0.281, z + 0.073, 0.328 * h, 0.266 * h, 0x537353, 12);
    log(x, 0.264 + h * 0.23, z, 0.055 * h, 0.48 * h, 0.056 * h, wood);
    for (let j = 0; j < 3; j++) {
      const w = h * (0.333 - 0.055 * j);
      pine(x - 0.01 * j, 0.27 + h * (0.461 + 0.24 * j), z, w, 0.574 * h, w, top[j], j * 0.41, 0.02);
    }
  }
  function bush(x, z, s, c = 0x4b934d) {
    gem(x, 0.263 + s * 0.45, z, s, 0.74 * s, s * 0.93, c, 0.4);
    stone(x + 0.62 * s, 0.262 + s * 0.426, z + 0.178 * s, s * 0.742, 0.57 * s, 0.59 * s, 0xa9cd56, 0.19);
    for (let j = 0; j < 4; j++) {
      const t = j * 1.64;
      stone(
        x + 0.582 * s * sin(t),
        0.271 + s * 1.084,
        z + 0.555 * s * cos(t),
        0.043,
        0.042,
        0.043,
        j % 2 ? 0xffe67f : 0xfb9752,
      );
    }
  }
  function reeds(x, z, s) {
    for (let i = -2; i <= 2; i++) {
      const k = s * (0.296 + noise() * 0.212);
      pine(
        x + 0.05 * i,
        k / 2,
        z + 0.033 * noise(),
        s * 0.052,
        k,
        s * 0.049,
        i % 2 ? 0x599946 : 0x9cbe5d,
        0,
        -0.234 * i,
      );
    }
  }
  for (const [x, z, size] of [
    [-5.5, -4.9, 2.721],
    [-1.67, -7.935, 2.09],
    [1.7, -8.2, 1.662],
    [6.53, -4.611, 1.902],
    [7.593, -0.76, 2.202],
    [-7.454, 2.261, 2.842],
    [6.912, 4.65, 2.421],
    [-3.98, 6.791, 1.962],
    [3.8, 9.344, 3.569],
  ]) {
    ground(x, z, size, size * 0.822, 0x619950);
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.2) * tau) / 6;
      tree(x + 0.596 * size * sin(a), z + 0.472 * size * cos(a), 1.051 + noise() * 1.356, i);
    }
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7;
      stone(
        x + size * sin(a),
        0.136,
        z + size * 0.88 * cos(a),
        0.269,
        0.269 + noise() * 0.352,
        0.37,
        i % 2 ? rock : 0x937f7a,
        i * 0.7,
      );
      bush(x + 0.801 * size * cos(a), z + 0.62 * size * sin(a), 0.221 + noise() * 0.184);
    }
  }
  const { x: cx, z: cz } = plinth;
  ground(cx, cz, 2.392, 2.107);
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18;
    const x = cx + sin(a) * 2.109,
      z = cz + cos(a) * 1.842;
    if (i % 4 === 0 || i === 14) bush(x, z, 0.219 + 0.098 * noise());
    else stone(x, 0.298, z, 0.166, 0.118 + noise() * 0.111, 0.157, i % 2 ? 0x8eb043 : 0x699444, i * 0.231);
    if (i % 3 === 0) reeds(cx + 2.493 * sin(a), cz + 2.258 * cos(a), 0.831);
  }
  tree(cx - 1.638, cz - 0.427, 1.29, 1);
  tree(cx - 1.151, cz - 1.273, 1.074, 4);
  disc(cx, 0.277, cz, 1.658, 1.637, 0x61714c, 22);
  log(cx, 0.306, cz, 1.58, 0.154, 1.562, ink, 0.372);
  log(cx, 0.351, cz, 1.536, 0.078, 1.518, brass, 0.372);
  log(cx, 0.383, cz, 1.484, 0.027, 1.478, 0x897478, 0.372);
  bow(cx, 0.404, cz, 1.331, 1.331, 0.022, 0, tau, 0xffd495);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    slab(cx + 1.277 * sin(a), 0.401, cz + 1.277 * cos(a), 0.052, 0.021, 0.122, brass, a);
  }
  // A raised bridge with moving-target calibration marks.
  const rail = (s, x = 0) => [
    3.768 + s * sin(railYaw) + x * cos(railYaw),
    -2.084 + s * cos(railYaw) - x * sin(railYaw),
  ];
  const at = (s, x, y) => {
    const [u, w] = rail(s, x);
    return [u, y, w];
  };
  for (let i = -26; i < 33; i++) {
    const s = 0.368 * i;
    const color = [0xc07850, 0xe39963, 0xd78a53, 0xd68257][(i + 28) % 4];
    slab(...at(s, 0, 0.217), 2.626, 0.208, 0.353, wood, railYaw);
    slab(...at(s, 0.014, 0.322), 2.688 + 0.062 * noise(), 0.081, 0.349, color, railYaw);
    slab(...at(s, 1.205, 0.369), 0.132, 0.014, 0.061, i % 3 ? 0x883d35 : brass, railYaw);
    for (const d of [-1, 1]) {
      slab(...at(s, d * 0.773, 0.369), 0.126, 0.02, 0.376, ink, railYaw);
      slab(...at(s, d * 0.773, 0.395), 0.045, 0.03, 0.37, 0xda9462, railYaw);
      if (i % 4 === 0) {
        log(...at(s, d * 1.27, 0.063), 0.098, 0.762, 0.094, wood);
        log(...at(s, d * 1.27, 0.424), 0.109, 0.124, 0.101, brass);
        log(...at(s, d * 1.27, 0.489), 0.097, 0.055, 0.092, 0x843834);
      }
    }
  }
  for (let i = 0; i < 39; i++) {
    const x = -6 + noise() * 13,
      z = -11 + noise() * 21;
    if (
      (Math.abs(x) < 1.84 && z < -2.19 && z > -6.92) ||
      Math.hypot(cx - x, cz - z) < 2.75 ||
      Math.abs(x + 0.652 * z - 2.407) < 1.994
    )
      continue;
    const r = noise() * 0.173 + 0.124;
    disc(x, -0.014, z, r * 1.206, r * 1.05, 0x174c53, 12);
    disc(x, 0.002, z, r, r * 0.94, 0x55904b, 13, 0.42, tau);
    if (i % 4 === 0)
      for (let j = 0; j < 5; j++) {
        const a = (tau * j) / 5;
        gem(x + 0.067 * sin(a), 0.064, z + 0.067 * cos(a), 0.078, 0.051, 0.052, 0xffacc1, a);
      }
  }
  for (const [x, z, r] of [
    [-0.416, -1.755, 0.237],
    [-0.719, 2.46, 0.16],
    [3.048, 3.138, 0.232],
    [-4.409, 3.276, 0.173],
    [1.575, -5.35, 0.188],
  ]) {
    disc(x, -0.01, z, r * 1.329, r * 1.271, 0x509985, 14);
    stone(x, 0.027, z, r, r * 0.533, r * 0.948, 0x586779, 0.92);
    reeds(x + r, z - 0.046, 0.851);
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  scene.add(new T.Mesh(mesh, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
}
