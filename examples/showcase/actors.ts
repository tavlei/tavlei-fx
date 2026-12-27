import * as T from 'three';

// Local +Z is the face. Batch all facets on each moving bone into a shaded and a luminous mesh.
type Point = [number, number, number];
type Ring = [number, number, number, number, number]; // y, radius x, radius z, offset x, offset z
const vec = (p: Point) => new T.Vector3(...p);
const tau = Math.PI * 2;
const sides = [-1, 1];

function bone(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const b = new T.Group();
  parent.add(b);
  b.position.set(x, y, z);
  return b;
}

function silhouette(rings: Ring[], count = 9) {
  const points: number[] = [];
  function point(index: number, j: number) {
    const [y, a, b, x, z] = rings[index];
    const t = tau * j / count;
    return [x + a * Math.sin(t), y, z + b * Math.cos(t)];
  }
  for (let i = 1; i < rings.length; ++i) {
    for (let j = 0; j < count; ++j) {
      const a = point(i - 1, j), b = point(i - 1, j + 1);
      const c = point(i, j + 1), d = point(i, j);
      points.push(...a, ...b, ...d, ...b, ...c, ...d);
    }
    if (i === 1 || i === rings.length - 1) {
      const k = i === 1 ? 0 : i;
      for (let j = 1; j < count - 1; j++) {
        points.push(...point(k, 0), ...point(k, i === 1 ? j + 1 : j), ...point(k, i === 1 ? j : j + 1));
      }
    }
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(points, 3));
}

export function createActors(scene: T.Object3D) {
  const shaded = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: T.DoubleSide });
  const lit = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide });
  const batches = new Map<T.Group, { xyz: number[]; rgb: number[] }[]>();
  function add(b: T.Group, color: string, geo: T.BufferGeometry, p: Point = [0, 0, 0], rotation = 0) {
    if (!batches.has(b)) batches.set(b, [{ xyz: [], rgb: [] }, { xyz: [], rgb: [] }]);
    const glow = color.startsWith('+');
    const target = batches.get(b)![glow ? 1 : 0];
    const c = new T.Color(glow ? color.slice(1) : color);
    const pos = geo.rotateZ(rotation).translate(...p).getAttribute('position');
    const index = geo.getIndex();
    for (let i = 0; i < (index?.count ?? pos.count); i++) {
      const n = index ? index.getX(i) : i;
      target.xyz.push(pos.getX(n), pos.getY(n), pos.getZ(n));
      target.rgb.push(c.r, c.g, c.b);
    }
    geo.dispose();
  }
  function gem(b: T.Group, c: string, p: Point, w: number, h: number, d: number, a = 0) {
    add(b, c, new T.OctahedronGeometry(1).scale(w, h, d), p, a);
  }
  function rock(b: T.Group, c: string, p: Point, w: number, h: number, d: number, a = 0) {
    add(b, c, new T.DodecahedronGeometry(1).scale(w, h, d), p, a);
  }
  function strut(b: T.Group, c: string, p: Point, q: Point, bottom: number, top = bottom, n = 7) {
    const v = vec(q).sub(vec(p));
    const g = new T.CylinderGeometry(top, bottom, v.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()));
    add(b, c, g, vec(p).add(vec(q)).multiplyScalar(0.5).toArray());
  }

  const hero = bone(scene, -2.4), enemy = bone(scene, 2.4);
  hero.rotation.y = 0.78;
  enemy.rotation.y = -0.65;
  const mage = bone(hero);
  const gold = '#ffbc48', shadow = '#07132c', cyan = '+#71ffff';
  for (const s of sides) {
    rock(hero, shadow, [s * 0.13, 0.102, s * 0.085], 0.103, 0.12, 0.155);
    strut(hero, '#243669', [s * 0.13, 0.1, s * 0.085], [s * 0.1, 0.4, 0], 0.07);
  }
  // Bell skirt with an embroidered hem, high waist and layered mantle.
  add(mage, '#273665', silhouette([
    [0.18, 0.33, 0.34, -0.024, -0.1], [0.51, 0.215, 0.19, 0, -0.02],
    [0.72, 0.15, 0.145, 0, 0], [0.97, 0.206, 0.174, 0, 0],
  ]));
  add(mage, gold, silhouette([[0.18, 0.334, 0.343, -0.024, -0.1], [0.21, 0.326, 0.333, -0.023, -0.09]]));
  strut(mage, gold, [0, 0.644, 0], [0, 0.707, 0], 0.192, 0.18);
  gem(mage, '#14bcba', [0, 0.493, 0.179], 0.122, 0.30, 0.046);
  gem(mage, gold, [0, 0.49, 0.228], 0.055, 0.108, 0.01);
  gem(mage, cyan, [0, 0.49, 0.241], 0.022, 0.059, 0.01);
  const cloak = bone(mage, 0, 0.99, -0.1);
  add(cloak, '#0f818e', silhouette([
    [-0.74, 0.366, 0.07, -0.19, -0.40], [-0.42, 0.326, 0.088, -0.13, -0.27],
    [0, 0.218, 0.10, 0, 0],
  ]));
  for (const s of sides) {
    strut(cloak, gold, [s * 0.21, 0, 0], [s * 0.32 - 0.13, -0.42, -0.27], 0.012);
    strut(cloak, gold, [s * 0.32 - 0.13, -0.42, -0.27], [s * 0.36 - 0.19, -0.74, -0.4], 0.012);
  }
  add(mage, '#13b5b4', silhouette([[0.842, 0.325, 0.246, 0, 0], [1.052, 0.212, 0.204, 0, 0]]));
  strut(mage, gold, [0, 0.832, 0], [0, 0.86, 0], 0.335, 0.329, 9);
  gem(mage, gold, [0, 0.921, 0.238], 0.072, 0.088, 0.034);
  gem(mage, cyan, [0, 0.921, 0.266], 0.041, 0.054, 0.024);
  const hood = bone(mage, 0, 1.17);
  add(hood, '#206db5', silhouette([
    [-0.16, 0.237, 0.23, 0, 0], [-0.05, 0.274, 0.25, 0, -0.022],
    [0.134, 0.21, 0.199, 0, -0.038], [0.27, 0.14, 0.115, -0.043, -0.128],
    [0.337, 0.076, 0.09, -0.126, -0.225], [0.346, 0.003, 0.003, -0.237, -0.379],
  ]));
  rock(hood, gold, [0, -0.003, 0.156], 0.242, 0.20, 0.126);
  rock(hood, '+#091436', [0, -0.005, 0.172], 0.223, 0.181, 0.135);
  gem(hood, gold, [0, 0.171, 0.18], 0.047, 0.085, 0.016);
  for (const s of sides) {
    rock(hood, cyan, [s * 0.092, 0, 0.29], 0.028, 0.059, 0.022, s * -0.13);
    gem(hood, gold, [s * 0.24, -0.114, 0.069], 0.03, 0.082, 0.03);
  }
  strut(mage, '#284189', [-0.19, 0.89, 0], [-0.296, 0.659, 0.164], 0.09, 0.119);
  rock(mage, shadow, [-0.307, 0.631, 0.19], 0.086, 0.096, 0.098);
  const staff = bone(mage, 0.21, 0.9, 0.054);
  strut(staff, '#28519e', [0, 0, 0], [0.047, 0.023, 0.34], 0.108, 0.086);
  strut(staff, gold, [0.045, 0.024, 0.29], [0.047, 0.023, 0.352], 0.09);
  rock(staff, shadow, [0.05, 0.03, 0.39], 0.076, 0.086, 0.074);
  strut(staff, '#774330', [0.05, -0.75, 0.39], [0.05, 0.5, 0.39], 0.025, 0.035);
  gem(staff, gold, [0.05, -0.74, 0.39], 0.05, 0.101, 0.05);
  strut(staff, gold, [0.05, 0.274, 0.39], [0.05, 0.461, 0.39], 0.028, 0.066);
  add(staff, gold, new T.TorusGeometry(0.159, 0.022, 5, 16, Math.PI * 1.47).rotateZ(Math.PI * 0.76), [0.05, 0.583, 0.39]);
  const star = bone(staff, 0.05, 0.586, 0.39);
  gem(star, cyan, [0, 0, 0], 0.054, 0.152, 0.054);
  gem(star, '+#ffffff', [0, 0, 0], 0.126, 0.033, 0.035);

  const brute = bone(enemy, 0, 0.79);
  const lava = '+#ff4912', coal = '#39203a', iron = '#652537', edge = '#c04435';
  const arms: T.Group[] = [];
  for (const s of sides) {
    const x = s * 0.233;
    rock(enemy, coal, [x, 0.16, 0.066 * s], 0.216, 0.19, 0.26);
    rock(enemy, iron, [x, 0.282, 0.053 * s], 0.19, 0.19, 0.205);
    strut(enemy, lava, [x, 0.34, 0.05 * s], [x, 0.41, 0], 0.142, 0.126);
    rock(enemy, coal, [x * 0.8, 0.499, 0], 0.18, 0.17, 0.176);
    const arm = bone(brute, s * 0.419, 0.19);
    arms.push(arm);
    strut(arm, lava, [0, -0.07, 0], [s * 0.107, -0.37, 0.095], 0.119);
    rock(arm, iron, [s * 0.051, -0.034, 0], 0.241, 0.225, 0.236);
    gem(arm, edge, [s * 0.101, 0.112, 0], 0.149, 0.236, 0.158, -s * 0.53);
    gem(arm, coal, [s * 0.22, 0.021, 0.028], 0.108, 0.196, 0.127, -s * 0.85);
    rock(arm, coal, [s * 0.132, -0.379, 0.142], 0.244, 0.252, 0.256);
    gem(arm, edge, [s * 0.159, -0.323, 0.322], 0.169, 0.174, 0.076);
    gem(arm, lava, [s * 0.159, -0.32, 0.4], 0.036, 0.094, 0.012);
    for (let i = -1; i <= 1; i++) {
      rock(arm, iron, [s * 0.119 + i * 0.111, -0.538, 0.232], 0.074, 0.127, 0.102);
    }
  }
  rock(brute, coal, [0, 0, 0], 0.412, 0.388, 0.286);
  for (const s of sides) {
    gem(brute, iron, [s * 0.228, 0.091, 0.178], 0.188, 0.294, 0.144, -s * 0.48);
    strut(brute, lava, [s * 0.117, 0.053, 0.317], [s * 0.343, 0.174, 0.244], 0.021, 0.004);
    strut(brute, edge, [s * 0.079, -0.173, 0.222], [s * 0.32, -0.083, 0.159], 0.024);
  }
  gem(brute, edge, [0, 0.032, 0.268], 0.174, 0.215, 0.072);
  const core = bone(brute, 0, 0.032, 0.322);
  gem(core, lava, [0, 0, 0], 0.128, 0.168, 0.081);
  gem(core, '+#ffe286', [0, 0, 0.052], 0.072, 0.114, 0.048);
  const helm = bone(brute, 0, 0.407, 0.069);
  rock(helm, iron, [0, 0, 0], 0.254, 0.238, 0.241);
  rock(helm, coal, [0, -0.036, 0.14], 0.209, 0.163, 0.144);
  for (const s of sides) {
    const elbow: Point = [s * 0.309, 0.177, -0.04];
    strut(helm, edge, [s * 0.139, 0.052, 0], elbow, 0.103, 0.067);
    strut(helm, '#ff9b50', elbow, [s * 0.347, 0.427, 0.044], 0.07, 0);
    gem(helm, '+#ffbd50', [s * 0.087, -0.009, 0.263], 0.079, 0.032, 0.025, s * 0.354);
    gem(helm, edge, [s * 0.103, 0.074, 0.215], 0.152, 0.073, 0.056, s * 0.3);
    gem(helm, iron, [s * 0.105, -0.137, 0.196], 0.076, 0.105, 0.054, -s * 0.36);
  }
  for (const [b, layers] of batches) {
    layers.forEach(({ xyz, rgb }, i) => {
      if (!xyz.length) return;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, i ? lit : shaded);
      mesh.castShadow = !i;
      mesh.receiveShadow = !i;
      b.add(mesh);
    });
  }
  batches.clear();

  let action = Infinity, recoil = Infinity;
  return {
    hero, enemy,
    cast(name: string) {
      if (['torch', 'coin'].includes(name)) return;
      action = 0;
    },
    hit() { recoil = 0; },
    update(t: number, dt: number, pose?: { action: number; recoil: number }) {
      action = pose?.action ?? action + dt;
      recoil = pose?.recoil ?? recoil + dt;
      const breath = Math.sin(t * 2.73);
      const thrust = action < 0.57 ? Math.sin(Math.PI * Math.sqrt(action / 0.57)) : 0;
      const kick = recoil >= 0 && recoil < 0.52 ? Math.sin(recoil * 15) * Math.exp(-recoil * 6) : 0;
      mage.position.y = breath * 0.014;
      mage.rotation.x = thrust * 0.157;
      hood.rotation.y = 0.27 + Math.sin(t * 1.75) * 0.051;
      hood.rotation.x = 0.047 * breath - thrust * 0.15;
      cloak.rotation.x = Math.sin(t * 3.42) * 0.12 + thrust * 0.29;
      cloak.rotation.z = Math.cos(t * 2.74) * 0.089;
      staff.rotation.x = 0.118 + 0.032 * breath + thrust * 0.891;
      star.rotation.y = t * 1.75;
      star.scale.setScalar(1 + 0.12 * breath + thrust * 0.57);
      brute.position.y = 0.79 + 0.016 * Math.sin(t * 2.1);
      brute.position.x = kick * 0.138;
      brute.rotation.z = -kick * 0.257;
      helm.rotation.y = -0.28 + 0.067 * Math.cos(t * 1.8);
      helm.rotation.x = 0.038 - kick * 0.431;
      core.scale.setScalar(1 + Math.sin(t * 4.12) * 0.091 + kick * 0.38);
      arms.forEach((arm, i) => {
        arm.rotation.x = -0.126 + Math.sin(t * 2.34 + i * Math.PI) * 0.121 - kick * 0.339;
      });
    },
  };
}
