import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { switches } from './switches.mjs';
import { pool } from './pool.js';

export async function loadSwitches() {
  const loader = new GLTFLoader();
  return Promise.all(
    switches.map(({ id }) => {
      const data = window.gateFiles?.[id];
      if (!data) return loader.loadAsync('models/' + id + '.glb');
      const bytes = Uint8Array.from(atob(data), (s) => s.charCodeAt(0));
      return loader.parseAsync(bytes.buffer, '');
    }),
  );
}

const narrow = [
  [-2.13, 3.69],
  [-2.13, -3.69],
  [2.13, -3.69],
  [2.13, 3.69],
];
const wide = [
  [-6.35, 0.82],
  [-2.17, -0.84],
  [2.04, 0.82],
  [6.25, -0.84],
];

function build(compact) {
  const scene = new T.Scene();
  const points = (compact ? narrow : wide).map(([x, z]) => new T.Vector3(x, 0, z));
  const joins = pool(scene, points);
  const rings = points.map((point, i) => {
    const ring = new T.Mesh(
      new T.RingGeometry(1.36, 1.45, 72),
      new T.MeshBasicMaterial({ color: switches[i].color }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(point).y = 0.006;
    scene.add(ring);
    return ring;
  });
  return { compact, scene, points, joins, rings };
}

export function temple(canvas, models, chain) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 64);
  let set;
  const bounds = (x) => Math.max(0, Math.min(1, x));
  function draw() {
    const ratio = Math.min(2, window.devicePixelRatio);
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false);
    const aspect = w / h;
    const compact = aspect < 1.58;
    if (!set || set.compact !== compact) {
      if (set) {
        for (const m of models) m.scene.removeFromParent();
        set.scene.traverse((o) => {
          o.geometry?.dispose();
          o.material?.map?.dispose();
          o.material?.dispose();
        });
        set.scene.background.dispose();
      }
      set = build(compact);
      for (const [i, { scene }] of models.entries()) {
        scene.position.copy(set.points[i]);
        scene.rotation.y = [0.32, -0.26, -0.03, 0.33][i];
        set.scene.add(scene);
      }
    }
    const height = compact ? Math.max(9.37, 8.63 / aspect) : Math.max(5.77, 16.99 / aspect);
    const center = compact ? 0.45 : 0.36;
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = (aspect * height) / 2;
    camera.left = -camera.right;
    const pitch = compact ? 0.645 : 0.54;
    camera.position.set(0, center + 19 * Math.sin(pitch), 19 * Math.cos(pitch));
    camera.lookAt(0, center, 0);
    camera.updateProjectionMatrix();
    for (const [i, step] of chain.steps.entries()) {
      const u = (chain.time - step.cue) / 0.34;
      const ring = set.rings[i];
      ring.visible = u >= 0;
      ring.scale.setScalar(1 + 0.117 * Math.sin(bounds(u) * Math.PI));
      // A lit line trails the trigger. The next prop begins to move at
      // the trigger itself, regardless of how often the stage is drawn.
      set.joins[i]?.(bounds(u));
    }
    renderer.render(set.scene, camera);
  }
  return draw;
}
