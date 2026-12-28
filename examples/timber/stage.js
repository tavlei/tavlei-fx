// The yellow ring is the first grounded vertex of the upper crown.
// Measure it once in the mesh's own coordinate system, before applying yaw.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clearing, dispose } from './clearing.js';
import { cueTimes, end, heading } from './timing.mjs';

function lowest(obj) {
  if (!obj?.isMesh) throw Error('Expected a tree mesh');
  const attr = obj.geometry.getAttribute('position');
  const v = new T.Vector3(),
    hit = new T.Vector3(0, Infinity, 0);
  for (let i = 0; i < attr.count; i++) {
    v.fromBufferAttribute(attr, i).applyMatrix4(obj.matrixWorld);
    if (v.y < hit.y) hit.copy(v);
  }
  if (Math.abs(hit.y) > 0.002) throw Error('Contact outside of ground tolerance');
  return hit;
}
export function loadBody(data) {
  const clip = data.animations.find((c) => c.name === 'Fell');
  const events = cueTimes(data.parser.json);
  if (Math.abs(clip.duration - end) > 1e-5 || clip.userData?.events?.land !== events.land)
    throw Error('Unexpected Fell clip');
  const model = data.scene;
  model.traverse((obj) => {
    if (obj.isMesh) obj.castShadow = true;
  });
  const mixer = new T.AnimationMixer(model);
  const action = mixer.clipAction(clip);
  action.setLoop(T.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  action.paused = true;
  function pose(time) {
    action.time = Math.min(end, Math.max(0, time));
    mixer.update(0);
    model.updateMatrixWorld(true);
  }
  const part = (name) => model.getObjectByName(name);
  pose(events.brush);
  const brush = lowest(part('bough'));
  pose(events.land);
  const land = lowest(part('crown'));
  pose(0);
  return {
    model,
    events,
    pose,
    brush,
    land,
    close() {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    },
  };
}

function indicator(where) {
  const g = new T.Group();
  g.renderOrder = 10;
  function flat(geo, tint, x, z, h) {
    const mat = new T.MeshBasicMaterial({
      color: tint,
      side: T.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });
    const m = new T.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, h, z);
    // This is an aiming overlay. Show it even when the tree hides the ground.
    m.renderOrder = 30 + h * 1000;
    g.add(m);
    return m;
  }
  const { x, z } = where;
  const length = Math.hypot(x, z);
  const s = Math.atan2(z, x);
  const ink = '#24483d',
    paper = '#fffad6',
    gold = '#ffdb36';
  flat(new T.RingGeometry(0.131, 0.213, 48), ink, x, z, 0.009);
  flat(new T.RingGeometry(0.154, 0.193, 48), gold, x, z, 0.012);
  flat(new T.CircleGeometry(0.052, 24), ink, x, z, 0.01);
  flat(new T.CircleGeometry(0.031, 24), paper, x, z, 0.014);
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2 + s;
    flat(
      new T.PlaneGeometry(0.061, 0.019),
      paper,
      x + 0.239 * Math.cos(a),
      z + 0.239 * Math.sin(a),
      0.015,
    ).rotation.z = -a;
  }
  for (let r = 0.225; r < length - 0.29; r += 0.087) {
    for (const light of [false, true])
      flat(
        new T.PlaneGeometry(0.046, light ? 0.016 : 0.033),
        light ? paper : ink,
        r * Math.cos(s),
        r * Math.sin(s),
        light ? 0.013 : 0.009,
      ).rotation.z = -s;
  }
  return g;
}
// Seeded trajectories make reverse scrubbing and slow playback reproducible.
// The GLB supplies the six or three solid parts. Flecks are a separate layer.
function spray(name, body) {
  const ice = name === 'spruce',
    flowers = name === 'cherry',
    gold = name === 'birch';
  const colors = ice
    ? ['#99c7ea', '#effeff', '#ffffff']
    : flowers
      ? ['#fa85b7', '#fff0de', '#ffbdd2']
      : gold
        ? ['#fe892c', '#ffcb30', '#fff781']
        : ['#ceee64', '#87b042', '#538b36'];
  const geom = ice ? new T.IcosahedronGeometry(1) : new T.OctahedronGeometry(1);
  const mat = new T.MeshLambertMaterial();
  const mesh = new T.InstancedMesh(geom, mat, 96);
  mesh.frustumCulled = false;
  let seed = 371;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const particles = [];
  function burst(cue, count, p, tints) {
    for (let j = 0; j < count; j++) {
      const a = rand() * Math.PI * 2;
      const chip = cue === 'cut';
      const r = (chip ? 0.31 : 0.61) + rand() * (chip ? 0.531 : 1.279);
      const speed = (chip ? 1.06 : 1.491) + rand() * (chip ? 0.87 : 1.415);
      const life = (chip ? 0.335 : 0.585) + rand() * (chip ? 0.34 : 0.574);
      particles.push({
        birth: body.events[cue] + rand() * 0.044,
        life,
        center: chip ? p : p.clone().add(new T.Vector3(0.207 * Math.cos(a), 0.057, 0.207 * Math.sin(a))),
        direction: new T.Vector3(Math.cos(a) * r, speed, Math.sin(a) * r),
        gravity: chip ? 10.2 : ice ? 8.3 : 5.5,
        angle: a,
        chip,
        spin: (rand() - 0.46) * 20,
        color: tints[Math.floor(rand() * tints.length)],
        size: (0.019 + rand() * 0.035) * (chip ? 0.83 : 1),
      });
    }
  }
  burst('cut', 14, new T.Vector3(-0.053, 0.156, 0), ['#ffed9c', '#e6a356', '#dc8640']);
  burst('brush', 22, body.brush, colors);
  burst('land', ice ? 49 : 39, body.land, colors);
  const object = new T.Object3D(),
    color = new T.Color();
  function draw(seconds) {
    let i = 0;
    for (const p of particles) {
      const t = seconds - p.birth;
      if (t < 0 || t >= p.life) continue;
      const { gravity: g, direction: v, center } = p;
      const peak = (v.y + Math.sqrt(v.y * v.y + 2 * g * center.y)) / g;
      const dt = Math.max(0, t - peak);
      const size = p.size * Math.min(1, (p.life - t) * 5.3);
      const y = dt
        ? Math.max(0, 0.196 * (peak * g - v.y) * dt - 0.5 * g * dt * dt)
        : center.y + v.y * t - 0.5 * g * t * t;
      const u = Math.min(peak, t) + 0.246 * Math.min(dt, 0.125);
      const shift = p.chip || ice ? 0 : 0.064 * Math.sin(t * 11 + p.angle) * Math.sin((Math.PI * t) / p.life);
      object.position.set(center.x + v.x * u + shift, Math.max(0, y) + size * 0.516, center.z + v.z * u);
      object.scale.set(
        size * (p.chip ? 1.34 : 1),
        size * (ice && !p.chip ? 0.848 : 0.34),
        size * (p.chip ? 0.394 : 0.716),
      );
      object.rotation.set(t * p.spin, p.angle, (p.chip ? 11 : 6) * t);
      object.updateMatrix();
      mesh.setMatrixAt(i, object.matrix);
      mesh.setColorAt(i, color.set(p.color));
      i++;
    }
    mesh.count = i;
    mesh.visible = i > 0;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return { mesh, draw };
}
export function createGlade(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const sun = new T.DirectionalLight('#fff0d3', 1.93);
  sun.position.set(-3.17, 5.74, 2.08);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 0.5, far: 13 });
  sun.shadow.normalBias = 0.007;
  sun.shadow.bias = -0.00043;
  sun.shadow.radius = 2;
  const sky = new T.HemisphereLight('#fff5fb', '#e2c8ae', 1.741);
  scene.add(sun, sky);
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.02, 60);
  let world, current;
  const ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const pointer = new T.Vector2(),
    at = new T.Vector3();
  function measure() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const aspect = w / h;
    const height = Math.max(3.857, 4.606 / aspect);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    Object.assign(camera, {
      top: height / 2,
      bottom: -height / 2,
      right: (height * aspect) / 2,
      left: (-height * aspect) / 2,
    });
    camera.position.set(2.476, 4.028, 5.429);
    camera.lookAt(0.019, 0.13, 0.048);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    draw();
  }
  function angleAt(event, old) {
    const r = canvas.getBoundingClientRect();
    pointer.set((2 * (event.clientX - r.left)) / r.width - 1, 1 - (2 * (event.clientY - r.top)) / r.height);
    ray.setFromCamera(pointer, camera);
    if (!ray.ray.intersectPlane(ground, at)) return old;
    // Rotate the measured point onto the ray from the stump, even
    // when the first contact is off the model's centreline.
    const hit = current.body.land;
    return heading(at.x * hit.x + at.z * hit.z, at.z * hit.x - at.x * hit.z, old);
  }
  function draw() {
    if (!world) return;
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  async function load(buffer) {
    const gltf = await new GLTFLoader().parseAsync(buffer, '');
    return loadBody(gltf);
  }
  function install(name, body) {
    current?.body.close();
    if (world) dispose(world);
    const glade = clearing(name);
    const anchor = new T.Group();
    const marker = indicator(body.land);
    const debris = spray(name, body);
    world = new T.Group();
    world.add(glade, anchor);
    anchor.add(body.model, marker, debris.mesh);
    scene.add(world);
    current = { anchor, marker, body, debris };
  }
  function frame(angle, time) {
    if (!current) return;
    current.anchor.rotation.y = (angle * Math.PI) / 180;
    current.marker.visible = time < current.body.events.land;
    current.body.pose(time);
    current.debris.draw(time);
    draw();
  }
  const size = new ResizeObserver(measure);
  size.observe(canvas);
  measure();
  function close() {
    size.disconnect();
    current?.body.close();
    if (world) dispose(world);
    renderer.dispose();
  }
  return { install, angleAt, measure, frame, load, close };
}
