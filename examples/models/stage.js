import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function dispose(root) {
  const textures = new Set();
  root.traverse((obj) => {
    if (obj.material?.map) textures.add(obj.material.map);
    obj.material?.dispose();
    obj.geometry?.dispose();
  });
  for (const map of textures) {
    map.image?.close?.();
    map.dispose();
  }
}

// The models face +Z. Fit a whole clip, so a moving part never makes
// the camera zoom or drift during a scrub. Do not move the GLB root.
export function stage(canvas, marker) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 200);
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = orbit.enableZoom = false;
  const key = new T.DirectionalLight(0xfff5e3, 2.1);
  key.position.set(3, 5, 4);
  const rim = new T.DirectionalLight(0xb8ceff, 1.6);
  rim.position.set(-4, 2, -3);
  scene.add(new T.HemisphereLight(0xfffaff, 0x8985b2, 2), key, rim);
  const circle = document.createElement('canvas');
  circle.width = circle.height = 128;
  const context = circle.getContext('2d');
  const grad = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, '#07111fe6');
  grad.addColorStop(0.5, '#09132295');
  grad.addColorStop(1, '#10153600');
  context.fillStyle = grad;
  context.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(circle),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  let asset, mixer, action, socket, bounds, sample;
  const point = new T.Vector3();
  const position = new T.Vector3();
  const direction = new T.Vector3();
  const dims = new T.Vector3();
  const center = new T.Vector3();

  function draw() {
    if (!asset || !action) return;
    renderer.render(scene, camera);
    if (!socket) return;
    socket.getWorldPosition(point);
    position.copy(point).project(camera);
    marker.style.left = (1 + position.x) * 50 + '%';
    marker.style.top = (1 - position.y) * 50 + '%';
    sample?.(point.toArray());
  }
  function seek(t) {
    if (!action) return;
    action.time = Math.min(action.getClip().duration, t);
    mixer.update(0);
    draw();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || !bounds) return;
    renderer.setSize(w, h, false);
    const height = Math.max(dims.y + dims.z * 0.34, ((dims.x + dims.z * 0.24) * h) / w) * (w < 430 ? 1.25 : 1.12);
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.left = (-height * w) / h / 2;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    draw();
  }
  function reset() {
    direction.set(-0.23, 0.36, 1).normalize();
    camera.position.copy(center).addScaledVector(direction, 40);
    orbit.target.copy(center);
    orbit.update();
    resize();
  }

  function clip(name, time) {
    if (!asset) return;
    mixer.stopAllAction();
    const animation = T.AnimationClip.findByName(asset.animations, name);
    if (!animation) throw Error('Missing clip');
    action = mixer.clipAction(animation).setLoop(T.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    action.paused = true;
    bounds = new T.Box3();
    for (let i = 0; i <= 16; i++) {
      action.time = (animation.duration * i) / 16;
      mixer.update(0);
      asset.scene.updateMatrixWorld(true);
      bounds.expandByObject(asset.scene, true);
    }
    bounds.getSize(dims);
    bounds.getCenter(center);
    const span = Math.max(dims.x, dims.z, 0.35 * dims.y);
    shadow.scale.set(span * 1.42, span * 1.12, 1);
    shadow.position.set(center.x, bounds.min.y - 0.001, center.z);
    action.time = Math.min(time, animation.duration);
    mixer.update(0);
    reset();
  }

  function clear() {
    if (asset) {
      mixer.stopAllAction();
      mixer.uncacheRoot(asset.scene);
      scene.remove(asset.scene);
      dispose(asset.scene);
    }
    asset = mixer = action = socket = bounds = sample = undefined;
    renderer.clear();
  }
  const loader = new GLTFLoader();
  async function load(data, socketName, onSocket, signal) {
    const loaded = await loader.parseAsync(data, '');
    if (signal.aborted) {
      dispose(loaded.scene);
      return;
    }
    clear();
    asset = loaded;
    mixer = new T.AnimationMixer(asset.scene);
    scene.add(asset.scene);
    if (socketName) {
      socket = asset.scene.getObjectByName(socketName);
      if (!socket) throw Error('Missing socket');
      sample = onSocket;
    }
  }

  orbit.addEventListener('change', draw);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return { load, clear, clip, seek, reset };
}
