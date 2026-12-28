import {
  Mesh,
  CanvasTexture,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { samplePlayer } from './pose.mjs';

const points = {
  sail_0: [0.13, 0.94, 0.039],
  gate_grille: [0, -0.51, 0.061],
  dome_scope: [0, 0, 1.59],
  left_lantern: [0, -0.39, 0.125],
};

function shadow() {
  const texture = document.createElement('canvas');
  texture.width = texture.height = 128;
  const ctx = texture.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  gradient.addColorStop(0, '#3929329c');
  gradient.addColorStop(0.56, '#43364868');
  gradient.addColorStop(0.81, '#47344a2d');
  gradient.addColorStop(1, '#42364b00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const material = new MeshBasicMaterial({
    map: new CanvasTexture(texture),
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0.055, 0, -0.084);
  return mesh;
}

export function panel(source, info, keepPose) {
  const scene = new Scene();
  const model = { scene: source.scene.clone(), animations: source.animations };
  const actor = samplePlayer(model, keepPose, info);
  const ground = model.scene.children[0];
  const shade = shadow();
  const node = model.scene.getObjectByName(info.part);
  const local = new Vector3(...points[info.part]);
  scene.add(shade, model.scene);
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  function frame(aspect, turn, zoom = 1, pitch = 0.245) {
    const w = info.span / zoom;
    const h = Math.max(w, w / aspect);
    const y = info.id === 'gatehouse' ? 1.1 : info.id === 'tea-house' ? 1.29 : 1.16;
    camera.left = (-h * aspect) / 2;
    camera.right = (h * aspect) / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.position.set(10 * Math.sin(turn), y + 10 * pitch, 10 * Math.cos(turn));
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
    const width = 3.07 * ground.scale.x;
    shade.scale.set(
      info.id === 'gatehouse' ? 1.33 * width : width,
      info.id === 'gatehouse' ? width * 0.72 : width,
      1,
    );
  }
  function track() {
    const v = local.clone().applyMatrix4(node.matrixWorld).project(camera);
    return [(v.x + 1) / 2, (1 - v.y) / 2];
  }
  return { scene, camera, frame, track, ...actor };
}

export async function loadModel(info) {
  const loader = new GLTFLoader();
  // A local ZIP cannot fetch a file:// GLB in most browsers.
  const inline = window.landmarkData?.[info.id];
  if (inline) return loader.parseAsync(Uint8Array.from(atob(inline), (c) => c.charCodeAt(0)).buffer, '');
  return loader.loadAsync('Models/' + info.id + '.glb');
}

export function stage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  return {
    resize(w, h) {
      if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    },
    clear() {
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
    },
    draw(view, x, y, w, h, turn = 0, zoom, pitch) {
      view.frame(w / h, turn, zoom, pitch);
      renderer.setViewport(x, canvas.height - h - y, w, h);
      renderer.setScissor(x, canvas.height - h - y, w, h);
      renderer.render(view.scene, view.camera);
    },
  };
}
