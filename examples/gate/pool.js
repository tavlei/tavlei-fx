// Static scenery uses vertex colors and a single draw. Only the signal,
// four light rings and the mechanisms change while the clock advances.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const turn = Math.PI * 2;
const up = new T.Vector3(0, 1, 0);
const look = (a, r) => new T.Vector3(r * Math.cos(a), 0, r * Math.sin(a));

function water() {
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = 840;
  const g = c.getContext('2d');
  const fade = g.createLinearGradient(0, 0, 0, c.height);
  for (const [at, tint] of [
    [0, '#2b305f'],
    [0.31, '#194568'],
    [0.71, '#145368'],
    [1, '#12364d'],
  ])
    fade.addColorStop(at, tint);
  g.fillStyle = fade;
  g.fillRect(0, 0, c.width, c.height);
  let seed = 98;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 1200; i++) {
    const x = rand() * c.width,
      y = rand() * c.height,
      r = rand() ** 4;
    g.fillStyle = i % 2 ? '#85ffeb1b' : '#061c491d';
    g.beginPath();
    g.ellipse(x, y, r * 50 + 3, rand() * 1.8 + 0.42, 0, 0, turn);
    g.fill();
    if (i % 37 === 0) {
      g.fillStyle = '#fff1bb9a';
      g.fillRect(x - 4, y, 8, 1.2);
      g.fillRect(x, y - 2, 1.2, 5);
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// A view through the arch. This backdrop belongs to the example scene,
// so the door can also open into a real game level.
function valley(scene, position) {
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 320);
  for (const [stop, color] of [
    [0, '#654bff'],
    [0.36, '#32cfee'],
    [0.59, '#fff7ad'],
    [1, '#388ada'],
  ])
    sky.addColorStop(stop, color);
  g.fillStyle = sky;
  g.fillRect(0, 0, 320, 320);
  g.fillStyle = '#ffffd2';
  g.beginPath();
  g.arc(160, 130, 45, 0, turn);
  g.fill();
  for (let i = 0; i < 35; i++) {
    g.fillRect((i * 513) % 320, (i * 39) % 125, i % 3 === 0 ? 5 : 2, 2);
  }
  for (let i = 0; i < 4; i++) {
    g.fillStyle = ['#79aeed', '#547acc', '#254e97', '#1c3277'][i];
    const y = 140 + i * 29;
    const x = i % 2 ? 320 : 0;
    g.beginPath();
    g.moveTo(x, 320);
    g.lineTo(x, y);
    g.lineTo(i % 2 ? 221 : 104, y + 68);
    g.lineTo(160, y + 74);
    g.lineTo(i % 2 ? 78 : 211, y + 86);
    g.lineTo(160, 320);
    g.fill();
  }
  for (let i = 0; i < 10; i++) {
    g.fillStyle = i % 2 ? '#f6ffc2' : '#87fff9';
    const width = 8 + i * 4;
    g.fillRect(160 - width / 2 + Math.sin(i * 7) * 9, 223 + i * 9, width, 4);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const art = new T.Mesh(new T.PlaneGeometry(1.76, 1.86), new T.MeshBasicMaterial({ map }));
  art.position.copy(position).add(new T.Vector3(0, 0.99, -0.205));
  scene.add(art);
}

export function pool(scene, points) {
  valley(scene, points[3]);
  scene.background = water();
  const pieces = [];
  const sun = new T.Vector3(-0.47, 0.75, 0.46).normalize();
  function place(source, pos, color, rotate = () => {}, shaded = true) {
    const g = source.index ? source.toNonIndexed() : source;
    if (g !== source) source.dispose();
    rotate(g);
    g.translate(pos.x, pos.y, pos.z);
    const palette = new T.Color(color);
    const rgb = [],
      normal = new T.Vector3();
    for (let i = 0; i < g.attributes.position.count; i++) {
      normal.fromBufferAttribute(g.attributes.normal, i);
      const k = shaded ? 0.69 + 0.48 * Math.max(0, sun.dot(normal)) : 1;
      rgb.push(palette.r * k, palette.g * k, palette.b * k);
    }
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    pieces.push(g);
  }
  function column(pos, radius, height, color, n = 12, top = radius) {
    place(new T.CylinderGeometry(top, radius, height, n), pos, color, (g) => g.rotateY(Math.PI / n));
  }
  function ripple(pos, radius, line, color, start = 0, length = turn) {
    const shape = new T.RingGeometry(radius - line, radius, 68, 1, start, length);
    place(shape, pos, color, (g) => g.rotateX(-Math.PI / 2), false);
  }
  function sprig(pos, angle, r) {
    column(pos, r, 0.044, 0x31857f, 9);
    for (let j = 0; j < 5; j++) {
      const a = angle + (turn * j) / 5;
      const c = pos.clone().add(look(a, r * 0.34));
      c.y += 0.07;
      const geo = new T.OctahedronGeometry(1);
      const pink = j % 2 === 0 ? 0xffaaa7 : 0xff747f;
      place(geo, c, pink, (g) =>
        g
          .scale(r * 0.66, r * 0.26, r * 0.32)
          .rotateZ(0.47)
          .rotateY(-a),
      );
    }
    place(new T.IcosahedronGeometry(r * 0.31), pos.clone().addScaledVector(up, 0.126), 0xffd66d);
  }
  function lantern(pos) {
    column(pos, 0.15, 0.16, 0x152b50, 6);
    column(pos.clone().addScaledVector(up, 0.155), 0.116, 0.175, 0xffde8b, 6);
    column(pos.clone().addScaledVector(up, 0.3), 0.19, 0.135, 0x967199, 6, 0.05);
    place(new T.OctahedronGeometry(0.049), pos.clone().addScaledVector(up, 0.4), 0xffcf72);
  }
  for (const [i, center] of points.entries()) {
    const at = (y) => center.clone().addScaledVector(up, y);
    ripple(at(-0.685), 1.92, 0.019, 0x50b6bf);
    ripple(at(-0.684), 2.05, 0.017, 0x428fa6, i, 2.19);
    ripple(at(-0.686), 2.16, 0.036, 0x2a7493, i + Math.PI, 0.84);
    column(at(-0.49), 1.68, 0.37, 0x283356, 12, 1.62);
    column(at(-0.35), 1.7, 0.088, 0xbc7957);
    column(at(-0.23), 1.59, 0.22, 0x354773);
    column(at(-0.146), 1.69, 0.1, 0xeba769);
    column(at(-0.063), 1.69, 0.11, 0x444f7c, 12, 1.61);
    ripple(at(-0.006), 1.53, 0.026, 0xdda775);
    column(at(-0.004), 1.37, 0.005, 0x29375f, 24);
    for (let j = 0; j < 12; j++) {
      const angle = ((j + 0.5) * turn) / 12;
      place(new T.OctahedronGeometry(0.058), at(-0.24).add(look(angle, 1.6)), 0xffc777);
    }
    for (const sign of [-1, 1]) {
      const p = at(-0.01).add(look(-Math.PI / 2 + sign * 1.09, 1.45));
      lantern(p);
    }
    const base = i % 2 ? 4.53 : 0.99;
    for (let j = 0; j < 6; j++) {
      const point = at(-0.66).add(look(base + j * 0.18, 2.07 + Math.sin(j * 7) * 0.28));
      if (j === 1 || j === 4) sprig(point, j * 0.2, j === 1 ? 0.29 : 0.181);
      else column(point, 0.12 + ((j * 0.069) % 0.17), 0.04, 0x297569, 8);
    }
  }
  const joins = points.slice(1).map((next, i) => {
    const dir = next.clone().sub(points[i]);
    const length = dir.length() - 3.04;
    dir.normalize();
    const cross = dir.clone().cross(up);
    const pos = points[i].clone().addScaledVector(dir, 1.52).addScaledVector(up, -0.18);
    const angle = -Math.atan2(dir.z, dir.x);
    function beam(w, h, z, y, tint) {
      const q = pos
        .clone()
        .addScaledVector(dir, length / 2)
        .addScaledVector(cross, z)
        .addScaledVector(up, y);
      place(new T.BoxGeometry(length, h, w), q, tint, (g) => g.rotateY(angle));
    }
    beam(0.58, 0.22, 0, 0, 0x353a64);
    for (const side of [-1, 1]) beam(0.041, 0.082, side * 0.25, 0.11, 0xdaa168);
    beam(0.122, 0.023, 0, 0.115, 0x76bcc9);
    const light = new T.Mesh(
      new T.BoxGeometry(1, 0.028, 0.125),
      new T.MeshBasicMaterial({ color: 0xffed8a }),
    );
    light.rotation.y = angle;
    const spark = new T.Mesh(new T.OctahedronGeometry(0.133), new T.MeshBasicMaterial({ color: 0xfff7c3 }));
    scene.add(light, spark);
    return (progress) => {
      light.visible = progress > 0;
      light.scale.x = length * progress;
      light.position
        .copy(pos)
        .addScaledVector(dir, length * progress * 0.5)
        .addScaledVector(up, 0.14);
      spark.visible = progress > 0 && progress < 1;
      spark.position
        .copy(pos)
        .addScaledVector(dir, length * progress)
        .addScaledVector(up, 0.21);
    };
  });
  const mesh = new T.Mesh(mergeGeometries(pieces), new T.MeshBasicMaterial({ vertexColors: true }));
  for (const piece of pieces) piece.dispose();
  scene.add(mesh);
  return joins;
}
