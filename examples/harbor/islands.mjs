// The causeway and the collision path use the same distance sampler.
// Bake the static scenery to vertex colors and draw it in one batch.
import * as T from 'three';
import { pads, beacon, roadLength, onRoad } from './harbor.mjs';

export const deck = 0.516,
  pier = 0.558;
const tau = 2 * Math.PI;
const { sin, cos } = Math;
const sea = {
  vertexShader:
    'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `
    varying vec3 v;
    uniform float clock;
    void main(){
      float n = 0.42*sin(0.81*v.x+0.53*v.z)+0.58*cos(1.63*v.z+0.28*v.x);
      float a = 0.03*sin(clock*0.8+v.x*.91+v.z*2.1)+0.017*cos(v.z*3.1-clock);
      vec3 deep=vec3(.009,.137,.226), light=vec3(.009,.446,.488);
      float d=clamp(.56+.21*n+.29*sin(.411*v.x+.593*v.z+.926)+a,0.,1.);
      vec3 rgb=mix(deep,light,floor(18.*d)/18.);
      float line=sin(7.*v.z+1.38*sin(1.1*v.x+clock*.48)+clock*.87);
      float w=max(0.,cos(3.61*v.x-1.422*v.z-clock*.516)) * max(0.,sin(1.41*v.z+1.49*v.x+.237*clock));
      rgb+=vec3(.13,.39,.31)*smoothstep(.93,.99,line)*smoothstep(.38,.80,w);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }
`,
};

export function harbor(scene) {
  let seed = 588;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const vec = (...p) => new T.Vector3(...p);
  const waterGeometry = new T.PlaneGeometry(85, 85).rotateX(-Math.PI / 2);
  const clock = { value: 0 };
  const water = new T.Mesh(waterGeometry, new T.ShaderMaterial({ ...sea, uniforms: { clock } }));
  scene.add(water);
  const xyz = [],
    rgb = [],
    pool = new Map(),
    colors = new Map();
  const light = vec(-0.57, 0.831, 0.474).normalize(),
    edge = vec(),
    normal = vec();
  function face(a, b, c, color, ambient = false) {
    if (!colors.has(color)) colors.set(color, new T.Color(color));
    const tint = colors.get(color);
    normal.subVectors(b, a).cross(edge.subVectors(c, a)).normalize();
    const m = ambient ? 1 : 0.44 + 0.608 * Math.max(0, normal.dot(light)) + 0.076 * normal.y;
    for (const p of [a, b, c]) {
      xyz.push(p.x, p.y, p.z);
      rgb.push(tint.r * m, tint.g * m, tint.b * m);
    }
  }
  function shape(key, make, x, y, z, w, h, d, color, yaw = 0, roll = 0, tilt = 0) {
    if (!pool.has(key)) {
      const geom = make(),
        g = geom.index ? geom.toNonIndexed() : geom,
        p = g.attributes.position;
      pool.set(
        key,
        Array.from({ length: p.count }, (_, i) => vec().fromBufferAttribute(p, i)),
      );
      geom.dispose();
      if (g !== geom) g.dispose();
    }
    const matrix = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(tilt, yaw, roll, 'YXZ'))
      .scale(vec(w, h, d))
      .setPosition(x, y, z);
    const source = pool.get(key);
    const pt = (i) => source[i].clone().applyMatrix4(matrix);
    for (let i = 0; i < source.length; i += 3) face(pt(i), pt(i + 1), pt(i + 2), color);
  }
  const box = (...args) => shape('box', () => new T.BoxGeometry(1, 1, 1), ...args);
  const stone = (...args) => shape('stone', () => new T.DodecahedronGeometry(1), ...args);
  const spike = (...args) => shape('spike', () => new T.CylinderGeometry(0.048, 1, 1, 8), ...args);
  const post = (...args) => shape('post', () => new T.CylinderGeometry(1, 1, 1, 8), ...args);
  const brick = (...args) => shape('brick', () => new T.CylinderGeometry(1, 1, 1, 14), ...args);
  function ring(x, y, z, w, d, width, start, turn, color, n = 40) {
    const p = (a, v) => vec(x + (w - v) * sin(a), y, z + (d - v) * cos(a));
    for (let i = 0; i < n; i++) {
      const a = start + (i * turn) / n,
        b = start + ((i + 1) * turn) / n;
      face(p(a, 0), p(b, 0), p(a, width), color, true);
      face(p(a, width), p(b, 0), p(b, width), color, true);
    }
  }
  function disk(x, y, z, w, d, color) {
    const q = vec(x, y, z),
      at = (a) => vec(x + w * sin(a), y, z + d * cos(a));
    for (let i = 0; i < 28; i++) face(q, at((i * tau) / 28), at(((i + 1) * tau) / 28), color, true);
  }
  const dark = 0x28425b,
    stoneBlue = 0x556b79,
    brown = 0x834734,
    cream = 0xffda95;
  function island(x, z, rx, rz, green = 0x6fbb73) {
    const n = 20,
      phase = random() * tau;
    const edge = Array.from({ length: n }, (_, i) => {
      const a = (tau * i) / n + phase,
        r = 1 + random() * 0.08;
      return [rx * r * sin(a), rz * r * cos(a)];
    });
    const layer = (scale, y) => edge.map(([u, v]) => vec(x + u * scale, y, z + v * scale));
    const rims = [
      [1.33, 0.016],
      [1.23, 0.023],
      [1.14, 0.038],
      [1.075, 0.166],
      [1, 0.278],
      [1.021, 0.349],
      [0.96, 0.386],
    ];
    const bands = [0x208994, 0x55bfae, 0xce8c58, 0xfad992, 0x8ba952, green];
    for (let i = 0; i < rims.length - 1; i++) {
      const lower = layer(...rims[i]),
        upper = layer(...rims[i + 1]);
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        face(lower[j], lower[k], upper[j], bands[i], i < 2);
        face(lower[k], upper[k], upper[j], bands[i], i < 2);
      }
    }
    const top = layer(...rims.at(-1)),
      center = vec(x, 0.386, z);
    for (let i = 0; i < n; i++) face(center, top[i], top[(i + 1) % n], green, true);
    for (let k = 0; k < 4; k++) {
      const offset = phase + (k * tau) / 4;
      ring(x, 0.048, z, rx * 1.187, rz * 1.187, 0.024, offset, 0.42 + random() * 0.64, 0x95eee1, 9);
    }
  }
  function rock(x, z, r, ground = 0.067) {
    const colors = [0x626a88, 0x637b95, 0x59627a, 0x92a1ad];
    disk(x + r * 0.19, 0.056, z + r * 0.18, r * 1.31, r * 1.19, 0x27777c);
    stone(
      x,
      ground,
      z,
      r,
      r * (0.86 + random() * 0.42),
      r * (0.64 + random() * 0.427),
      colors[Math.floor(random() * 4)],
      random() * tau,
      0.42,
    );
    ring(x, 0.075, z, r * 1.122, r * 0.945, 0.024, 0.482, 1.851, 0xc6fff5, 14);
  }
  function tree(x, z, h, warm = false) {
    const y = 0.38;
    disk(x + 0.116 * h, y + 0.018, z + 0.091 * h, 0.34 * h, 0.229 * h, 0x3c8e5d);
    post(x, y + 0.287 * h, z, 0.067 * h, 0.621 * h, 0.067 * h, brown);
    const colors = warm ? [0xc14e33, 0xff762c, 0xffc34d] : [0x17515a, 0x137267, 0x2da675];
    for (let i = 0; i < 3; i++) {
      const r = (0.343 - 0.049 * i) * h;
      spike(x, y + h * (0.448 + 0.194 * i), z, r, h * (0.479 - 0.032 * i), r, colors[i], 0.14 * i);
    }
  }
  function shrub(x, z, r, flower = false) {
    disk(x + 0.061, 0.399, z + 0.03, r * 1.26, r * 0.948, 0x428b62);
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3;
      stone(
        x + r * 0.56 * sin(a),
        0.398 + r * 0.206,
        z + r * 0.42 * cos(a),
        r * 0.743,
        r * (i === 0 ? 1.041 : 0.77),
        r * 0.713,
        [0x429155, 0x70b343, 0xafd84f][i],
        0.25 * i,
      );
    }
    if (flower)
      for (let i = 0; i < 3; i++)
        stone(
          x + (random() - 0.5) * r,
          0.408 + r * 1.156,
          z + (random() - 0.5) * r,
          0.052,
          0.059,
          0.049,
          i ? 0xffdd55 : 0xff8353,
        );
  }
  island(...beacon, 1.741, 1.696, 0x59a66a);
  island(-7.481, 0.51, 2.94, 2.369);
  island(-0.607, -0.254, 2.12, 3.132, 0x7dbd62);
  island(6.349, 1.409, 2.706, 4.092, 0x89b55c);
  for (const [x, z, rx, rz] of [
    [-9.97, 5.34, 3.1, 1.73],
    [9.581, 5.988, 3.416, 2.139],
    [-8.64, -7.48, 3.56, 2.614],
    [-0.837, -8.11, 3.904, 1.827],
    [9.833, -8.102, 3.537, 2.335],
  ]) {
    island(x, z, rx, rz);
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      tree(x + rx * 0.618 * sin(a), z + rz * 0.515 * cos(a), 0.84 + random() * 1.6, i % 4 === 0);
    }
  }
  for (const [x, z, h, w] of [
    [-8.79, -0.64, 1.49],
    [-8.14, -1.068, 1.14, 1],
    [-7.526, -1.18, 0.828],
    [-8.144, 1.437, 1.895],
    [-7.334, 1.94, 1.007],
    [-6.827, 1.788, 0.72, 1],
    [-5.51, 1.563, 0.85],
    [-1.032, -2.764, 0.983],
    [0.416, -2.184, 1.526],
    [0.779, -1.678, 1.018, 1],
    [0.948, -0.971, 0.748],
    [-2.126, 0.537, 0.715],
    [6.626, -1.484, 1.357],
    [7.419, -0.79, 1.061, 1],
    [6.682, 0.049, 0.935],
    [7.91, 1.15, 1.566],
    [6.504, 2.928, 1.259],
    [7.528, 3.036, 1.722, 1],
    [6.891, 4.445, 1.172],
    [5.958, 4.792, 0.774],
    [8.726, -2.664, 0.69, 1],
    [8.833, -3.538, 0.871],
  ])
    tree(x, z, h, w);
  for (const [x, z] of [
    [-8.42, 0.017],
    [-6.18, -1.03],
    [-7.65, 2.21],
    [-5.24, 0.88],
    [-6.42, 2.059],
    [-2.159, -0.72],
    [-0.04, -0.448],
    [-1.396, 1.879],
    [0.926, 0.624],
    [5.737, 1.064],
    [6.203, 2.649],
    [5.913, 4.389],
    [4.678, 2.559],
    [4.388, 0.856],
    [8.609, -2.122],
    [7.317, -1.989],
    [6.909, -4.112],
  ])
    shrub(x, z, 0.207 + random() * 0.199, random() > 0.38);
  for (const [x, z, r] of [
    [-9.216, -1.845, 0.362],
    [-9.382, -1.446, 0.274],
    [-8.534, 2.837, 0.531],
    [-7.906, 3.112, 0.231],
    [-5.196, 2.374, 0.335],
    [-4.952, 2.783, 0.203],
    [1.037, -3.797, 0.403],
    [1.381, -4.012, 0.221],
    [1.798, -5.086, 0.315],
    [5.795, -5.196, 0.534],
    [5.174, -5.359, 0.243],
    [8.833, -4.929, 0.301],
    [8.728, 3.526, 0.352],
    [3.575, 4.944, 0.398],
    [2.967, 5.426, 0.236],
    [-2.894, 5.226, 0.447],
    [-3.29, 5.58, 0.257],
    [-8.623, 3.959, 0.613],
  ])
    rock(x, z, r);

  // Each plank spans two samples of the centre line. This closes the
  // outside of a bend without the boards overlapping on the inside.
  function roadPoint(t, offset, y) {
    const { x, z, yaw } = onRoad(t);
    return vec(x + offset * cos(yaw), y, z - offset * sin(yaw));
  }
  const boards = 107;
  for (let i = 0; i < boards; i++) {
    const a = (i * roadLength) / boards,
      b = ((i + 1) * roadLength) / boards;
    const shade = [0xe5aa6c, 0xf4bd7a, 0xeeb271, 0xe9ab6b, 0xf2b979][i % 5];
    const edge = (p, q, v, w, k) => {
      face(p, q, v, k, true);
      face(p, v, w, k, true);
    };
    const planks = (t, s, h, x, y, k) => {
      edge(roadPoint(t, x, h), roadPoint(s, x, h), roadPoint(s, y, h), roadPoint(t, y, h), k);
    };
    planks(a, b, deck - 0.025, -0.744, 0.744, 0x774330);
    planks(a + 0.009, b - 0.009, deck, -0.748, 0.748, shade);
    if (i % 3 !== 0) {
      const z = random() * 0.982 - 0.582;
      planks(a + 0.119, b - 0.127, deck + 0.004, z, z + 0.24, 0xd89e5f);
    }
    for (const side of [-1, 1]) {
      const h = side * 0.748;
      const q = (t, y) => roadPoint(t, h, y);
      if (side === 1) edge(q(a, 0.127), q(b, 0.127), q(b, deck), q(a, deck), 0x874838);
      else edge(q(a, deck), q(b, deck), q(b, 0.127), q(a, 0.127), 0x9a5337);
      const p = roadPoint((a + b) * 0.5, side * 0.606, deck + 0.007);
      disk(p.x, p.y, p.z, 0.025, 0.025, 0x855443);
      if ((i % 6 === 0 || i === boards - 1) && i < boards - 3) {
        const pt = roadPoint((a + b) * 0.5, side * 0.798, 0);
        const cap = i % 18 === 0;
        post(pt.x, 0.353, pt.z, 0.095, 0.661, 0.095, 0x743e32, 0.396);
        post(pt.x, 0.548, pt.z, 0.102, 0.096, 0.102, 0xf8d392, 0.398);
        post(pt.x, 0.693, pt.z, 0.094, 0.072, 0.094, cap ? 0xff694b : 0xdda468, 0.398);
        if (cap) {
          post(pt.x, 0.784, pt.z, 0.068, 0.167, 0.068, 0xffec8c);
          spike(pt.x, 0.891, pt.z, 0.106, 0.114, 0.106, 0x366477);
        }
      }
    }
  }
  for (let i = 1; i <= 6; i++) {
    const { x, z, yaw } = onRoad(i * 4.13 + 0.56);
    for (const side of [-1, 1]) {
      box(
        x + cos(yaw) * 0.129 * side,
        deck + 0.009,
        z - sin(yaw) * 0.129 * side,
        0.333,
        0.012,
        0.072,
        0xffebaf,
        yaw + side * 0.604,
      );
    }
  }
  for (const [x, z] of pads) {
    disk(x + 0.071, 0.408, z + 0.087, 1.04, 1.068, 0x357b5b);
    brick(x, 0.444, z, 0.991, 0.101, 0.991, dark);
    brick(x, 0.507, z, 0.957, 0.09, 0.957, 0xffda97);
    brick(x, 0.546, z, 0.842, 0.025, 0.842, stoneBlue);
    ring(x, pier + 0.009, z, 0.723, 0.723, 0.027, 0, tau, 0x92bfbc);
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      post(x + 0.896 * sin(a), 0.572, z + 0.896 * cos(a), 0.046, 0.039, 0.046, brown);
    }
  }
  brick(beacon[0], 0.452, beacon[1], 1.428, 0.142, 1.428, dark);
  brick(beacon[0], 0.528, beacon[1], 1.424, 0.074, 1.424, cream);
  function crate(x, z, h, a) {
    box(x, 0.392 + h / 2, z, h, h, h, 0xba6038, a);
    for (const s of [-1, 1]) {
      const left = h * s * 0.359;
      box(x + left * cos(a), 0.393 + h / 2, z - left * sin(a), 0.072, h + 0.024, h + 0.016, 0xffba70, a);
      box(x + left * sin(a), 0.383 + h, z + left * cos(a), h, 0.053, 0.072, 0xffbe74, a);
    }
  }
  crate(-8.64, 0.657, 0.534, 0.271);
  crate(-8.154, 0.464, 0.357, -0.22);
  crate(7.63, 1.859, 0.698, 0.244);
  crate(7.086, 1.704, 0.412, -0.232);
  // Striped daymarks at the start of the path.
  for (const s of [-1, 1]) {
    const x = -8.535,
      z = -3.15 + s * 0.943;
    post(x, 0.816, z, 0.092, 1.519, 0.092, dark);
    for (let j = 0; j < 4; j++) post(x, 0.479 + j * 0.267, z, 0.094, 0.136, 0.094, 0xfcede2);
    post(x, 1.405, z, 0.145, 0.14, 0.145, 0xe5bc53);
    spike(x, 1.616, z, 0.177, 0.283, 0.177, 0xfa5c43);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  const ground = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  scene.add(ground);
  return (t) => {
    clock.value = t;
  };
}
