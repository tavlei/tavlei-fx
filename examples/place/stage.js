import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createFxWithRegistry } from '../../runtimes/web/src/api';
import { disposeModel } from './assets.js';
import { needsPair, pinAt, playAt, socket, worldPin } from './anchors.mjs';

function bench() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.strokeStyle = '#93b8ce';
  for (let i = 0; i <= 32; i++) {
    g.lineWidth = i === 16 ? 2.4 : i % 4 === 0 ? 1.6 : 1;
    g.globalAlpha = i === 16 ? 0.82 : i % 4 === 0 ? 0.6 : 0.38;
    const u = i * 32;
    g.beginPath();
    g.moveTo(0, u);
    g.lineTo(1024, u);
    g.moveTo(u, 0);
    g.lineTo(u, 1024);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createRadialGradient(512, 512, 36, 512, 512, 510);
  fade.addColorStop(0, '#fff');
  fade.addColorStop(1, '#ffffff00');
  g.fillStyle = fade;
  g.fillRect(0, 0, 1024, 1024);
  const tex = new T.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = T.SRGBColorSpace;
  const grid = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide }),
  );
  grid.rotation.x = -Math.PI / 2;
  grid.renderOrder = -10;
  return grid;
}

function aim(light, x, y, z) {
  light.position.set(x, y, z);
  return light;
}

export function createStage(canvas, registry, indicators, onPin) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.008, 160);
  const orbit = new OrbitControls(camera, canvas);
  orbit.maxPolarAngle = Math.PI * 0.498;
  const grid = bench();
  const turn = new T.Group();
  const pivot = new T.Group();
  turn.add(pivot);
  scene.add(
    turn,
    grid,
    new T.HemisphereLight(0xdcefff, 0xffc794, 1.56),
    aim(new T.DirectionalLight(0xffecd2, 2.08), -4, 6, 3),
    aim(new T.DirectionalLight(0xa7c6ff, 1.43), 3, 3, -4),
  );
  const ray = new T.Raycaster(),
    point = new T.Vector3(),
    origin = new T.Vector3();
  let item,
    current,
    fx,
    handle,
    points = [],
    clock = 0;
  let request = 0,
    previous = 0,
    running = false,
    spinning = false;
  const up = new T.Vector3(0, 1, 0);

  function draw() {
    if (!current) return;
    renderer.render(scene, camera);
    for (const [i, indicator] of indicators.entries()) {
      if (!points[i]) {
        indicator.hidden = true;
        continue;
      }
      points[i].getWorldPosition(point).project(camera);
      indicator.hidden = point.z > 1 || point.z < -1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1;
      indicator.style.left = (point.x + 1) * 50 + '%';
      indicator.style.top = (1 - point.y) * 50 + '%';
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  }
  function fit() {
    const span = Math.max(current.extent, 2.8);
    const distance = (span * 1.32) / Math.min(1, camera.aspect);
    camera.near = Math.max(0.001, distance * 0.00045);
    camera.far = Math.max(140, distance * 48);
    camera.position.copy(origin).addScaledVector(new T.Vector3(0.22, 0.34, 1).normalize(), distance);
    orbit.target.copy(origin);
    orbit.minDistance = Math.max(0.004, current.extent * 0.02);
    orbit.maxDistance = distance * 10;
    camera.updateProjectionMatrix();
    orbit.update();
    draw();
  }

  function reset() {
    fx?.dispose();
    fx = handle = undefined;
    for (const obj of points) obj.removeFromParent();
    points = [];
  }

  function trigger() {
    clock = 0;
    handle = playAt(fx, item.row, item.element, points[0], points[1], item.event);
  }
  function advance(dt) {
    if (spinning) turn.rotation.y += dt * 0.7;
    current.mixer?.update(dt * 0.46);
    if (item.row.lifecycle === 'one_shot' && handle.done && clock > item.duration + 0.28) trigger();
    else if (handle.remaining === 0 && clock > 4.6) trigger();
    fx.update(dt);
    clock += dt;
  }

  function frame(now) {
    if (!running || document.hidden || !fx) return;
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
    previous = now;
    let left = dt;
    while (left > 0) {
      const step = Math.min(left, 1 / 60);
      advance(step);
      left -= step;
    }
    draw();
    request = requestAnimationFrame(frame);
  }

  function run(on) {
    cancelAnimationFrame(request);
    running = on;
    previous = 0;
    if (on && !document.hidden) request = requestAnimationFrame(frame);
  }
  function place(effect, pins, playing) {
    reset();
    item = effect;
    points = pins.slice(0, needsPair(item.row) ? 2 : 1).map((pin) => socket(current.model, pin));
    fx = createFxWithRegistry({ scene, renderer, registry });
    trigger();
    // A still preview should show the chosen effect without turning the model.
    const time = playing ? 1 / 60 : Math.min(0.9, item.duration * 0.47);
    for (let i = 0; i < Math.ceil(time * 60); i++) fx.update(1 / 60);
    clock = time;
    run(playing);
    draw();
  }
  function install(data) {
    run(false);
    reset();
    if (current) {
      current.mixer?.stopAllAction();
      current.mixer?.uncacheRoot(current.model);
      disposeModel(current.model);
    }
    current = data;
    data.box.getCenter(origin);
    turn.rotation.y = 0;
    turn.position.copy(origin);
    pivot.position.copy(origin).negate();
    pivot.add(data.model);
    grid.position.copy(origin).y = data.box.min.y - data.extent * 0.0006;
    grid.scale.setScalar(Math.max(9, data.extent * 3));
    turn.updateMatrixWorld(true);
    fit();
  }

  function preset(kind) {
    const { model, box } = current;
    if (kind === 'blade' && current.mixer) {
      const sail = model.getObjectByName('sail_0');
      return pinAt(model, sail, sail.localToWorld(new T.Vector3(0.13, 0.94, 0.039)));
    }
    // The original model bounds are in scene space before the turntable spins.
    const p = origin.clone();
    if (kind === 'base') p.y = box.min.y;
    if (kind === 'top') p.y = box.max.y;
    if (kind === 'left') p.x = box.min.x - current.extent * 0.18;
    if (kind === 'right') p.x = box.max.x + current.extent * 0.18;
    return worldPin(model, pivot.localToWorld(p));
  }

  function pick(x, y) {
    ray.setFromCamera(new T.Vector2(x, y), camera);
    const model = current.model;
    const hit = ray
      .intersectObject(model, true)
      .find((i) => i.object.isMesh && i.object.visible && !i.object.isInstancedMesh);
    if (hit) return pinAt(model, hit.object, hit.point);
    const floor = new T.Plane(up, -current.box.min.y);
    const p = ray.ray.intersectPlane(floor, new T.Vector3());
    if (!p || p.distanceTo(origin) > Math.max(9, current.extent * 5)) return;
    return worldPin(model, p);
  }
  const contacts = new Set();
  let start;
  canvas.addEventListener('pointerdown', (e) => {
    contacts.add(e.pointerId);
    start = contacts.size === 1 && e.button === 0 ? [e.clientX, e.clientY] : null;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) start = null;
  });
  canvas.addEventListener('pointercancel', (e) => {
    contacts.delete(e.pointerId);
    start = null;
  });
  canvas.addEventListener('pointerup', (e) => {
    contacts.delete(e.pointerId);
    if (!current || !start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) return;
    start = null;
    const b = canvas.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width,
      y = (e.clientY - b.top) / b.height;
    let pin;
    try {
      pin = pick(x * 2 - 1, 1 - y * 2);
    } catch {}
    onPin(pin);
  });
  orbit.addEventListener('change', draw);
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', () => run(running));
  resize();
  return {
    install,
    preset,
    fit,
    place,
    run,
    spin(on) {
      spinning = on;
    },
  };
}
