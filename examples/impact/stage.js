// A small mechanical range. All distances are world units. The target's origin
// sits on the front of the shield, where a homing shot should end.
import * as THREE from 'three';
import { aim, start } from './story.mjs';

const tau = Math.PI * 2;
const brass = 0xe2a753,
  lightGold = 0xffdb92,
  enamel = 0x24688b;
const steel = 0x293957,
  iron = 0x172542,
  alabaster = 0xffebbb;

function put(parent, obj, x, y, z) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}

function geometry() {
  const parts = new Map(),
    paints = new Map();
  const group = (parent, ...p) => put(parent, new THREE.Group(), ...p);
  function mesh(root, shape, args, color, pos, lit = true) {
    const kind = shape.name + '/' + args.join(','),
      paint = color + '/' + lit;
    if (!parts.has(kind)) parts.set(kind, new shape(...args));
    if (!paints.has(paint))
      paints.set(
        paint,
        lit
          ? new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.74, metalness: 0.08 })
          : new THREE.MeshBasicMaterial({ color }),
      );
    return put(root, new THREE.Mesh(parts.get(kind), paints.get(paint)), ...pos);
  }
  function box(root, size, color, pos, lit = true) {
    const m = mesh(root, THREE.BoxGeometry, [1, 1, 1], color, pos, lit);
    m.scale.set(...size);
    return m;
  }
  function drum(root, r, base, h, color, pos, sides = 12, lit = true) {
    return mesh(root, THREE.CylinderGeometry, [r, base, h, sides], color, pos, lit);
  }
  function ring(root, r, tube, color, pos, lit = true) {
    return mesh(root, THREE.TorusGeometry, [r, tube, 6, 36], color, pos, lit);
  }
  function gem(root, size, color, pos, lit = true) {
    const m = mesh(root, THREE.OctahedronGeometry, [1], color, pos, lit);
    m.scale.set(...size);
    return m;
  }
  return { box, drum, gem, ring, group };
}

// A seeded mountain profile keeps the skyline stationary while dragging.
function landscape(world, camera) {
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 10),
    new THREE.ShaderMaterial({
      depthWrite: false,
      vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 v;
    void main(){
      vec2 p=(v-.5)*vec2(17.,10.);
      float h=smoothstep(-1.35,2.65,p.y);
      vec3 c=mix(vec3(.77,.50,.53),vec3(.075,.15,.295),pow(h,.6));
      float d=length(p-vec2(.32,.03));
      c+=vec3(.37,.29,.15)*exp(-d*1.12);
      c=mix(c,vec3(1.,.88,.61),1.-smoothstep(.50,.509,d));
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  );
  sky.renderOrder = -10;
  camera.add(sky);
  sky.position.z = -28;
  let seed = 133;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const starVertices = [];
  for (let i = 0; i < 126; i++) starVertices.push(random() * 10 - 5, random() * 3.3, -21);
  const points = new THREE.BufferGeometry();
  points.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
  camera.add(
    new THREE.Points(
      points,
      new THREE.PointsMaterial({
        color: 0xffefd8,
        size: 2,
        sizeAttenuation: false,
        opacity: 0.62,
        transparent: true,
      }),
    ),
  );
  // Narrow banks of high cloud and three ridges of progressively cooler rock.
  const clouds = [];
  for (const [x, y, w, h] of [
    [-2.72, 0.44, 1.13, 0.022],
    [-1.92, 0.5, 0.52, 0.012],
    [-0.44, -0.07, 0.93, 0.032],
    [0.72, -0.18, 0.6, 0.018],
    [1.76, 0.34, 0.73, 0.015],
    [3.47, 0.58, 0.84, 0.026],
  ]) {
    clouds.push(
      x - w,
      y,
      0,
      x + 0.43 * w,
      y - h,
      0,
      x + 0.2 * w,
      y + h,
      0,
      x + 0.2 * w,
      y + h,
      0,
      x + 0.43 * w,
      y - h,
      0,
      x + w,
      y,
      0,
    );
  }
  const vapor = new THREE.BufferGeometry();
  vapor.setAttribute('position', new THREE.Float32BufferAttribute(clouds, 3));
  const mist = new THREE.Mesh(
    vapor,
    new THREE.MeshBasicMaterial({
      color: 0xffd7b1,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  put(camera, mist, 0, 0, -19);
  const layers = [
    [-8, 0xb97989, 0x765481],
    [-5, 0x816593, 0x554d78],
    [-3, 0x474c74, 0x222f50],
  ];
  for (const [j, [z, lit, shade]] of layers.entries()) {
    const geo = new THREE.BufferGeometry(),
      pos = [],
      colors = [];
    const emit = (a, b, c, rgb) => {
      const color = new THREE.Color(rgb);
      const haze = new THREE.Color(j === 2 ? 0x182747 : 0x505180);
      for (const pt of [a, b, c]) {
        const tint = color.clone().lerp(haze, Math.min(1, Math.max(0, -pt[1] / 3)));
        pos.push(...pt);
        colors.push(tint.r, tint.g, tint.b);
      }
    };
    let prev = [-8, -2, z],
      foot = [-8, -6, z + 0.45];
    for (let i = 0; i < 32; i++) {
      const x = -7.5 + i * 0.5 + 0.18 * random();
      const y =
        -1.12 -
        0.21 * j +
        Math.min(1, Math.abs(x) * 0.35) * 0.79 +
        (i % 3 === j ? 0.43 : -0.14) +
        random() * 0.41;
      const top = [x, y, z + 0.3 * random()],
        bottom = [x + random() * 1.8 - 0.9, -6, z + 0.58];
      const sunny = prev[1] < top[1] === x < 0;
      const shoulder = [x + random() * 0.58 - 0.26, Math.min(y, prev[1]) - 0.34 - random() * 0.46, z + 0.61];
      emit(prev, shoulder, top, sunny ? lit : shade);
      emit(prev, foot, shoulder, shade);
      emit(foot, bottom, shoulder, shade);
      emit(shoulder, bottom, top, sunny ? shade : lit);
      prev = top;
      foot = bottom;
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    world.add(
      new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    );
  }
}

function tower(root, shape, x) {
  const { drum, group, box, gem } = shape;
  const tower = group(root, x, -0.72, 0);
  drum(tower, 0.63, 0.53, 1.75, steel, [0, -1.06, 0], 10);
  drum(tower, 0.79, 0.61, 0.25, iron, [0, -0.23, 0], 10);
  drum(tower, 0.82, 0.82, 0.077, brass, [0, -0.114, 0], 10);
  drum(tower, 0.76, 0.82, 0.15, enamel, [0, 0, 0], 10);
  drum(tower, 0.65, 0.65, 0.04, steel, [0, 0.079, 0], 10);
  drum(tower, 0.54, 0.54, 0.05, brass, [0, 0.095, 0], 24);
  drum(tower, 0.49, 0.49, 0.05, iron, [0, 0.11, 0], 24);
  for (let i = -2; i <= 2; i++) {
    const axis = group(tower, 0, 0, 0);
    axis.rotation.y = (i * tau) / 10;
    box(axis, [0.09, 0.77, 0.095], iron, [0, -0.75, 0.57]);
    box(axis, [0.064, 0.2, 0.084], brass, [0, -0.44, 0.6]);
    gem(axis, [0.052, 0.052, 0.042], lightGold, [0, -0.075, 0.803]);
  }
  const crest = group(tower, 0, -0.34, 0.67);
  gem(crest, [0.23, 0.29, 0.07], brass, [0, 0, 0]);
  gem(crest, [0.163, 0.214, 0.07], iron, [0, 0, 0.026]);
  gem(crest, [0.067, 0.135, 0.04], 0x7be8ff, [0, 0, 0.085], false);
  return tower;
}

function launcher(scene, shape) {
  const { box, drum, gem, ring, group } = shape;
  const support = group(scene, 0, 0, 0);
  tower(support, shape, -2.99);
  const base = group(support, -2.99, -0.42, 0);
  drum(base, 0.32, 0.43, 0.29, enamel, [0, 0, 0]);
  drum(base, 0.34, 0.34, 0.055, lightGold, [0, 0.106, 0]);
  const barrel = group(base, 0, 0.42, 0);
  for (const [x, w, r, c] of [
    [-0.32, 0.23, 0.18, brass],
    [0, 0.63, 0.243, enamel],
    [0.39, 0.2, 0.158, iron],
    [0.53, 0.095, 0.23, brass],
  ]) {
    drum(barrel, r, r * 0.89, w, c, [x, 0, 0]).rotation.z = -Math.PI / 2;
  }
  for (let i = 0; i < 3; i++) {
    const hoop = ring(barrel, 0.259, 0.022, i === 2 ? 0xffdf83 : brass, [0.3 - i * 0.237, 0, 0], i !== 2);
    hoop.rotation.y = Math.PI / 2;
  }
  const crystal = gem(barrel, [0.05, 0.11, 0.095], 0xffeda0, [0.663, 0, 0], false);
  for (const z of [-0.235, 0.235]) {
    box(base, [0.32, 0.414, 0.071], steel, [0, 0.28, z]).rotation.z = -0.26;
    drum(base, 0.188, 0.188, 0.14, brass, [0, 0.42, z], 12).rotation.x = Math.PI / 2;
    drum(base, 0.11, 0.11, 0.162, iron, [0, 0.42, z], 12).rotation.x = Math.PI / 2;
    gem(base, [0.042, 0.065, 0.025], lightGold, [0, 0.42, z * 1.395]);
  }
  return { barrel, crystal, support };
}

function liftingPlate(scene, shape) {
  const { box, drum, gem, ring, group } = shape;
  tower(scene, shape, aim[0]);
  const rail = group(scene, aim[0], 0, -0.555);
  box(rail, [0.068, 2.06, 0.074], iron, [0, 0.39, 0]);
  box(rail, [0.018, 2.02, 0.015], lightGold, [0, 0.4, 0.043]);
  gem(rail, [0.084, 0.13, 0.06], brass, [0, 1.455, 0]);
  for (let i = 0; i <= 6; i++) box(rail, [0.125, 0.022, 0.027], brass, [0, i * 0.2, 0.04]);
  const target = group(scene, ...aim);
  const face = group(target, 0, 0, -0.376);
  face.rotation.y = -0.21;
  for (const [r, d, z, c] of [
    [0.445, 0.14, 0, brass],
    [0.405, 0.16, 0.012, steel],
    [0.32, 0.164, 0.018, enamel],
    [0.267, 0.17, 0.02, iron],
    [0.152, 0.175, 0.022, brass],
    [0.12, 0.18, 0.025, steel],
  ]) {
    drum(face, r, r, d, c, [0, 0, z], 20).rotation.x = Math.PI / 2;
  }
  ring(face, 0.322, 0.012, 0x8dffff, [0, 0, 0.105], false);
  gem(face, [0.076, 0.105, 0.041], 0x96fbfc, [0, 0, 0.134], false);
  for (let i = 0; i < 8; i++) {
    const edge = group(face, 0, 0, 0);
    edge.rotation.z = (i * tau) / 8;
    gem(
      edge,
      [0.055, i % 2 === 0 ? 0.122 : 0.065, 0.042],
      i % 2 === 0 ? lightGold : brass,
      [0, 0.434, 0.081],
    );
    if (i % 2 === 0) gem(edge, [0.024, 0.053, 0.017], 0xddffff, [0, 0.235, 0.109], false);
  }
  // A marker remains at the original aim point after the shield moves away.
  const marker = group(scene, aim[0], aim[1], -0.025);
  ring(marker, 0.107, 0.011, alabaster, [0, 0, 0], false);
  for (let i = 0; i < 4; i++) {
    const arm = group(marker, 0, 0, 0);
    arm.rotation.z = (tau * i) / 4;
    box(arm, [0.015, 0.072, 0.015], alabaster, [0, 0.125, 0], false);
  }
  return { target, marker, face };
}

export function buildStage(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'low-power',
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 2, -2, 0.05, 48);
  scene.add(camera);
  camera.position.set(0, 1.36, 10);
  camera.lookAt(0, 0.5, 0);
  const world = new THREE.Group();
  scene.add(world);
  landscape(world, camera);
  scene.add(new THREE.HemisphereLight(0xffefd4, 0x596dc6, 1.52));
  put(scene, new THREE.DirectionalLight(0xffe0b8, 2.45), -4, 7, 5);
  put(scene, new THREE.DirectionalLight(0x7bc9ff, 1.8), 5, 1, -3);
  const parts = geometry();
  const { barrel, crystal, support } = launcher(world, parts);
  const { target, marker, face } = liftingPlate(world, parts);
  const flare = put(scene, new THREE.PointLight(0xffa341, 0, 2), ...start);
  const reflection = put(scene, new THREE.PointLight(0xffb45c, 0, 2), ...aim);
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const width = 8.3;
    camera.top = (0.5 * width * h) / w;
    camera.bottom = -camera.top;
    camera.left = -0.5 * width;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
  }
  function draw(track, fxir) {
    const ms = track.time,
      t = ms / 1000;
    const launch = fxir.phases.find((p) => p.name === 'travel').start;
    const recoil = Math.max(0, Math.min(1, (t - launch) / 0.28));
    // Keep the muzzle at the launch point while the gun changes elevation.
    const angle = Math.atan2(4 * (fxir.motion.height ?? 0), aim[0] - start[0]);
    barrel.rotation.z = angle;
    support.position.x = 0.71 * (1 - Math.cos(angle));
    support.position.y = -0.71 * Math.sin(angle);
    barrel.position.x = -0.126 * Math.sin(Math.PI * recoil) * Math.exp(-2 * recoil);
    crystal.scale.y = 0.105 + 0.056 * Math.sin(Math.PI * Math.min(1, t / launch));
    marker.visible = target.position.y > 0.55;
    face.rotation.z = -0.45 * t;
    flare.intensity = t < launch ? (1.9 * t) / launch : 2 * Math.exp(-16 * (t - launch));
    reflection.intensity = 0;
    if (track.burst) {
      reflection.position.fromArray(track.burst.position);
      reflection.position.z += 0.35;
      reflection.intensity = 5 * Math.exp(-0.01 * (ms - track.burst.ms));
    }
    renderer.render(scene, camera);
  }
  function dispose() {
    const owned = new Set();
    for (const root of [world, camera])
      root.traverse((o) => {
        if (o.geometry) owned.add(o.geometry);
        if (o.material) owned.add(o.material);
      });
    for (const item of owned) item.dispose();
    renderer.dispose();
  }
  resize();
  return { renderer, scene, camera, target, draw, resize, dispose };
}
