// A meter-scale game environment for inspecting the VFX against geometry.
// Generated once on demand. It has its own seeded layout, no external assets,
// and stays outside the exported effect. Water level is below the stone pier.
import * as T from 'three';
import { hitTime } from '../../spec/src/semantics/timeline';
import { sceneName } from '../embed/links.mjs';
import { createActors } from '../showcase/actors.ts';

const { sin, cos, PI, abs } = Math;
const tau = PI * 2;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn((i * tau) / n, i));
const polar = (a, r, y = 0) => [r * cos(a), y, r * sin(a)];
const shifted = ([x, y, z], [u, v, w]) => [x + u, y + v, z + w];
function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function sunset(rng) {
  const sky = paint(3072, 1536, (g, w, h) => {
    const fade = g.createLinearGradient(0, h * 0.25, 0, h * 0.57);
    for (const [u, c] of [
      [0, '#111333'],
      [0.29, '#241846'],
      [0.49, '#3a3679'],
      [0.657, '#90608a'],
      [0.75, '#de8773'],
      [0.807, '#fab985'],
      [1, '#3e4465'],
    ])
      fade.addColorStop(u, c);
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const x = rng() * w,
        y = rng() * h * 0.48,
        r = rng() ** 5 * 1.71 + 0.387;
      g.fillStyle = 'rgba(219,237,255,' + (0.19 + 0.72 * rng()) + ')';
      g.beginPath();
      g.arc(x, y, r, 0, tau);
      g.fill();
      if (r > 1.93) {
        g.fillRect(x - 0.51, y - 5.6, 1, 11.2);
        g.fillRect(x - 3.8, y - 0.53, 7.6, 1);
      }
    }
    const x = w * 0.789,
      y = h * 0.459;
    const halo = g.createRadialGradient(x, y, 12, x, y, 214);
    halo.addColorStop(0, '#fff3bfde');
    halo.addColorStop(0.26, '#ffb87e7c');
    halo.addColorStop(1, '#f7866f00');
    g.fillStyle = halo;
    g.fillRect(x - 222, y - 222, 444, 444);
    g.fillStyle = '#fff1c3';
    g.beginPath();
    g.arc(x, y, 33, 0, tau);
    g.fill();
    for (let j = 0; j < 87; j++) {
      const ax = rng() * w,
        ay = h * (0.407 + 0.083 * rng()),
        s = 0.169 + rng() * 0.697;
      g.fillStyle = ay > h * 0.455 ? '#f9b59470' : '#f1a88a45';
      g.beginPath();
      g.moveTo(ax, ay);
      for (let k = 1; k <= 7; k++) g.lineTo(ax + 34 * k * s, ay - s * (4 + 14 * rng() + 8 * cos(k)));
      g.lineTo(ax + 298 * s, ay);
      g.closePath();
      g.fill();
    }
  });
  return new T.Mesh(
    new T.SphereGeometry(62, 80, 44),
    new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false, depthWrite: false }),
  );
}

// All opaque props in the harbor share one vertex-coloured draw call.
function masonry(rng) {
  const vertices = [],
    colors = [];
  const shades = new Map();
  const tint = (tone, k) => {
    if (!shades.has(tone)) shades.set(tone, new T.Color(tone));
    const { r, g, b } = shades.get(tone);
    return [r * k, g * k, b * k];
  };
  function tri(a, b, c, t, k = 1) {
    vertices.push(...a, ...b, ...c);
    const col = tint(t, k);
    colors.push(...col, ...col, ...col);
  }
  function wall(a, b, c, d, t, k = 1) {
    tri(a, b, c, t, k);
    tri(a, c, d, t, k);
  }
  function tower(x, y, z, r, b, h, n, color, az = 0) {
    const base = [x, y, z],
      top = [x, y + h, z];
    range(n, (u) => {
      const a = az + u,
        end = a + tau / n,
        p = shifted(top, polar(a, b)),
        q = shifted(top, polar(end, b));
      wall(
        shifted(base, polar(a, r)),
        shifted(base, polar(end, r)),
        q,
        p,
        color,
        0.74 + 0.327 * cos(a - 0.23),
      );
      tri(top, p, q, color, 1.147);
    });
  }
  const column = (x, y, z, r, h, shade, n = 8) => tower(x, y, z, r, r, h, n, shade, PI / n);
  const point = (x, z, sx, sz, y) => [x + sx, y, z + sz];
  function block(x, y, z, w, h, d, color) {
    const half = [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ];
    for (let i = 0; i < 4; i++) {
      const a = half[i],
        b = half[(i + 1) % 4];
      wall(
        point(x, z, ...a, y),
        point(x, z, ...b, y),
        point(x, z, ...b, y + h),
        point(x, z, ...a, y + h),
        color,
        [0.64, 0.865, 1.051, 0.736][i],
      );
    }
    wall(...half.map((c) => point(x, z, ...c, y + h)), color, 1.336);
  }
  function arc(a, b, r, end, y, t, k = 1) {
    wall(polar(a, r, y), polar(b, r, y), polar(b, end, y), polar(a, end, y), t, k);
  }
  // Deep water, with broken glints in the wake of the landing.
  column(0, -0.928, 0, 44, 0.112, '#194c65', 76);
  for (let i = 0; i < 1250; i++) {
    const x = 42 * (rng() - 0.5),
      z = 39 * (rng() - 0.5);
    const side = rng() * 0.733 + 0.117;
    const gold = abs(x + 4.6) < 2 && z < 0;
    tri(
      [x - side, -0.813, z],
      [x + side, -0.813, z],
      [x + side * 0.3, -0.813, z + 0.041 + 0.12 * rng()],
      gold ? '#efad82' : '#3882a1',
      0.41 + 0.812 * rng(),
    );
  }
  // The fighting floor has low contrast so that a telegraph reads over it.
  column(0, -0.99, 0, 3.235, 0.923, '#22213a', 28);
  column(0, -0.516, 0, 3.268, 0.086, '#a8724b', 28);
  tower(0, -0.402, 0, 3.279, 3.368, 0.345, 36, '#444760');
  column(0, -0.061, 0, 3.367, 0.026, '#15182c', 64);
  const rims = [0.012, 0.93, 1.643, 2.237, 2.851, 3.348];
  for (let j = 1; j < rims.length; j++) {
    const n = 12 + j * 6;
    range(n, (a) => {
      const start = a + j * 0.388;
      arc(
        start,
        start + tau / n - 0.0034,
        rims[j - 1] + 0.008,
        rims[j] - 0.011,
        -0.029,
        j === 5 ? '#555574' : '#42465f',
        rng() * 0.187 + 0.826,
      );
      arc(start, start + tau / n - 0.017, rims[j] - 0.028, rims[j] - 0.019, -0.024, '#776781');
    });
  }
  range(72, (a, i) => {
    arc(a, a + tau / 72 - 0.003, 2.92, 2.966, -0.023, '#be8a61');
    arc(a, a + tau / 72 - 0.003, 3.234, 3.263, -0.023, '#9e765f');
    if (i % 3 === 0)
      tri(polar(a - 0.033, 3.012, -0.02), polar(a + 0.033, 3.012, -0.02), polar(a, 3.178, -0.02), '#e4af70');
  });
  range(18, (a, i) => {
    const [x, , z] = polar(a, 3.148);
    column(x, -0.446, z, 0.119, 0.614, '#452e3a');
    column(x, 0.024, z, 0.128, 0.091, '#ae7151');
    column(x, 0.169, z, 0.084, 0.052, '#4ba1af');
  });
  // A long breakwater, low pine-covered islands and a harbor village.
  function pine(x, y, z, h) {
    column(x, y, z, 0.047 * h, 0.626 * h, '#363048', 5);
    for (let k = 0; k < 3; k++)
      tower(
        x,
        y + h * (0.233 + 0.196 * k),
        z,
        (0.283 - 0.046 * k) * h,
        0.019,
        h * 0.455,
        7,
        ['#153841', '#194551', '#206172'][k],
        rng(),
      );
  }
  function house(x, z, y, s, slender) {
    const wallColor = ['#716077', '#855c68', '#525573', '#464866'][Math.floor(rng() * 4)];
    const roofColor = rng() > 0.4 ? '#293953' : '#713e48';
    const h = (slender ? 2.25 : 1.124 + rng() * 0.68) * s;
    block(x, y, z, 0.523 * s, h, 0.453 * s, wallColor);
    block(x, y + h - 0.107 * s, z, 0.581 * s, 0.111 * s, 0.481 * s, '#2b3046');
    tower(x, y + h, z, 0.879 * s, 0.132 * s, (slender ? 1.063 : 0.79) * s, 4, roofColor, PI / 4);
    tower(x, y + h + 0.337 * s, z, 0.568 * s, 0.241 * s, 0.213 * s, 4, '#414662', PI / 4);
    for (const dx of [-0.249, 0.249]) {
      if (rng() > 0.28)
        block(
          x + dx * s,
          y + h - 0.629 * s,
          z,
          0.071 * s,
          0.258 * s,
          0.459 * s,
          rng() > 0.2 ? '#ffc17b' : '#fff1ae',
        );
      if (rng() > 0.47) block(x, y + h - 0.625 * s, z + dx * s, 0.529 * s, 0.248 * s, 0.057 * s, '#eca368');
    }
    if (slender) column(x, y + h + 1.017 * s, z, 0.031 * s, 0.387 * s, '#edbe77');
  }
  range(26, (a, i) => {
    const r = 16 + rng() * 6,
      [x, , z] = polar(a, r),
      h = 2 + rng() * 5;
    tower(x, -1.09, z, 5.4, 0.429, h, 7, i % 3 ? '#544879' : '#655282', rng());
    for (let k = 0; k < 6; k++)
      pine(x + 1.526 * (rng() - 0.5), h * 0.832 - 1.046, z + 1.51 * (rng() - 0.5), 1 + rng() * 1.274);
  });
  range(17, (a, i) => {
    const [x, , z] = polar(a, 9.65 + rng() * 2.6);
    if (x > -3.61 && x < 2.1 && z < 0) return;
    const h = 0.864 + rng() * 0.95;
    tower(x, -1.077, z, 3.717, 2.267, h, 10, i % 2 ? '#302950' : '#393751', rng());
    tower(x, h - 1.097, z, 2.39, 2.256, 0.119, 10, '#2d5355');
    for (let k = 0; k < 3; k++)
      house(x + (k - 1) * 1.054, z + 0.557 * rng(), h - 1, 0.764 + rng() * 0.317, k === 1 && i % 3 === 0);
    for (let k = 0; k < 4; k++)
      pine(x + 3.891 * (rng() - 0.5), h - 1.033, z - 0.363 + rng() * 1.587, 0.728 + rng() * 1.69);
  });
  const bx = -4.743,
    bz = -7.349;
  tower(bx, -0.874, bz, 1.536, 0.761, 1.152, 12, '#453a56');
  tower(bx, 0.244, bz, 0.62, 0.391, 2.412, 10, '#d89374');
  tower(bx, 1.012, bz, 0.574, 0.512, 0.392, 10, '#83364d');
  column(bx, 2.58, bz, 0.683, 0.211, '#2a324a');
  column(bx, 2.795, bz, 0.397, 0.569, '#ffdc8c');
  column(bx, 3.35, bz, 0.562, 0.078, '#bf8454');
  tower(bx, 3.414, bz, 0.561, 0.028, 0.647, 10, '#383657');
  const lamps = [[bx, 3.029, bz, 2.634]];
  for (const [x, z] of [
    [-2.593, -1.512],
    [2.61, -1.457],
    [-2.971, 0.763],
    [2.961, 0.846],
  ]) {
    column(x, 0.023, z, 0.168, 0.16, '#292034');
    column(x, 0.168, z, 0.069, 0.887, '#603c40');
    column(x, 0.524, z, 0.084, 0.075, '#e1974d');
    column(x, 1.036, z, 0.189, 0.104, '#453449');
    column(x, 1.147, z, 0.138, 0.361, '#ffcb68');
    for (const t of [-1, 1]) block(x + 0.123 * t, 1.129, z, 0.017, 0.401, 0.057, '#694244');
    tower(x, 1.515, z, 0.241, 0.065, 0.174, 6, '#472a44');
    tower(x, 1.671, z, 0.06, 0.011, 0.126, 6, '#efb75c');
    lamps.push([x, 1.319, z, 0.934]);
  }
  const data = new T.BufferGeometry();
  data.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  data.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return {
    mesh: new T.Mesh(data, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })),
    lamps,
  };
}

// Presentation is local to the viewport. Keep the regular viewer as cheap
// as before until there is a selection, including on the file:// gallery.
export function bindHarbor(scene, controls, element, refresh) {
  const choice = element('setting'),
    light = element('day');
  choice.value = sceneName(new URL(location.href).searchParams.get('stage'));
  let harbor;
  const limits = {
    maxPolarAngle: controls.maxPolarAngle,
    enablePan: controls.enablePan,
    maxDistance: controls.maxDistance,
  };
  function select() {
    const mode = choice.value;
    if (mode && !harbor) harbor = createHarbor(scene);
    harbor?.choose(mode);
    light.hidden = !!mode;
    Object.assign(
      controls,
      mode ? { maxPolarAngle: Math.PI * 0.494, enablePan: false, maxDistance: 12 } : limits,
    );
    controls.update();
  }
  select();
  choice.onchange = () => {
    select();
    refresh(choice.value);
  };
  return (t, fx) => harbor?.pose(t, fx);
}
export function createHarbor(scene) {
  let seed = 10167;
  const rng = () => (seed = (Math.imul(1103515245, seed) + 12345) >>> 0) / 4294967296;
  const root = new T.Group();
  root.name = 'Tavlei Harbor';
  const { mesh, lamps } = masonry(rng);
  const sky = sunset(rng);
  sky.renderOrder = -50;
  root.add(sky, mesh);
  const glow = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [t, a] of [
      [0, 1],
      [0.11, 0.64],
      [0.32, 0.171],
      [0.63, 0.059],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(255,255,255,' + a + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  for (const [x, y, z, w] of lamps) {
    const flare = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color: '#ff9945',
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: 0.814,
      }),
    );
    flare.scale.setScalar(w);
    flare.position.set(x, y, z + 0.174);
    root.add(flare);
  }
  const cast = new T.Group();
  root.add(cast);
  const { hero, enemy, update } = createActors(cast);
  const shadows = [hero, enemy].map(() => {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(1.62, 1.152),
      new T.MeshBasicMaterial({
        map: glow,
        color: '#090a20',
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -PI / 2;
    cast.add(shadow);
    return shadow;
  });
  const moon = new T.DirectionalLight('#9bd8ff', 1.817);
  moon.position.set(-4, 4, -5);
  const fire = new T.DirectionalLight('#ffe1b4', 1.698);
  fire.position.set(4, 3, 7);
  root.add(new T.HemisphereLight('#ffefdf', '#9781c5', 1.698), moon, fire);
  scene.add(root);
  const previousFog = scene.fog;
  const fog = new T.FogExp2('#605076', 0.041);
  function choose(mode) {
    root.visible = !!mode;
    scene.fog = mode ? fog : previousFog;
    cast.visible = mode === 'mage' || mode === 'duel';
    enemy.visible = shadows[1].visible = mode === 'duel';
    hero.position.x = enemy.visible ? -1.116 : 0;
    hero.rotation.y = enemy.visible ? 0.923 : 0.206;
    enemy.position.x = 1.131;
    hero.position.z = enemy.position.z = -0.166;
    shadows[0].position.set(hero.position.x, -0.012, -0.16);
    shadows[1].position.set(enemy.position.x, -0.012, -0.16);
  }
  function pose(t, fx) {
    // Poses derive from effect time to keep paused frames and scrubbing stable.
    if (!root.visible || !cast.visible) return;
    const once = fx.taxonomy.lifecycle === 'one_shot';
    const windup = once && fx.phases.find((p) => ['anticipation', 'release', 'travel'].includes(p.name));
    const impact = once ? hitTime(fx) : null;
    update(t, 0, {
      action: windup && t >= windup.start ? t - windup.start : Infinity,
      recoil: impact === null ? Infinity : t - impact,
    });
  }
  function dispose() {
    const resources = new Set();
    root.traverse((obj) => {
      if (obj.geometry) resources.add(obj.geometry);
      if (obj.material) resources.add(obj.material);
      if (obj.material?.map) resources.add(obj.material.map);
    });
    for (const resource of resources) resource.dispose();
    scene.remove(root);
    scene.fog = previousFog;
  }
  choose('');
  return { choose, pose, dispose };
}
