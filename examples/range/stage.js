import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { towers, targets, arrange, placeTarget, g } from './range.mjs';
import { planShot } from './plan-shot.mjs';
import { valley } from './valley.mjs';
import { shotArt } from './art.mjs';

const loader = new GLTFLoader();
const assets = new Map();
async function load(id) {
  const data = window.rangeFiles?.[id];
  if (!data) return loader.loadAsync('models/' + id + '.glb');
  const bytes = Uint8Array.from(atob(data), (s) => s.charCodeAt(0));
  return loader.parseAsync(bytes.buffer, '');
}
// This pool has a hard upper bound of eight models. Play the first pair
// immediately and request other models only as they are selected.
export function pairFor({ tower, target }) {
  return Promise.all(
    [towers[tower], targets[target]].map(([id]) => {
      if (!assets.has(id))
        assets.set(
          id,
          load(id).catch((e) => {
            assets.delete(id);
            throw e;
          }),
        );
      return assets.get(id);
    }),
  );
}

export function range(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const center = 1.56,
    pitch = 0.485;
  camera.position.set(0, center + 20 * Math.sin(pitch), 20 * Math.cos(pitch));
  camera.lookAt(0, center, 0);
  valley(scene);
  const drawArt = shotArt(scene, camera);
  let current = null;

  function play([tower, target], config) {
    if (current) {
      current.plan.dispose();
      current.tower.scene.removeFromParent();
      current.target.scene.removeFromParent();
    }
    scene.add(tower.scene, target.scene);
    arrange(tower, target, config.tower, config.target);
    const plan = planShot(tower, target, {
      placeTarget,
      lead: config.lead,
      flight: config.flight,
      gravity: g,
    });
    const acorn = tower.scene.getObjectByName('acorn');
    const loaded = acorn?.scale.clone();
    current = { tower, target, plan, config, acorn, loaded };
    return plan;
  }

  function draw(guides = true) {
    if (!current) return;
    const { plan, config, acorn, loaded, target } = current;
    const ratio = Math.min(2, window.devicePixelRatio);
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    const aspect = w / h;
    const height = Math.max(5.32, 11.49 / aspect);
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = (height * aspect) / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const p = drawArt(plan, config, towers[config.tower][4], target, guides);
    // The sling has an animated acorn of its own. Redirect that same mesh
    // while it flies. Restore the GLB pose for subsequent mixer samples.
    const replace = acorn && plan.time >= plan.release && plan.time < plan.release + 1.159;
    const position = replace && acorn.position.clone();
    const scale = replace && acorn.scale.clone();
    if (replace) {
      if (plan.airborne) {
        acorn.position.copy(p);
        acorn.parent.worldToLocal(acorn.position);
        acorn.scale.copy(loaded);
      } else {
        const u = (plan.time - plan.contact) / (1.159 - plan.flight);
        acorn.scale.multiplyScalar(Math.min(1, u * 1.67));
      }
    }
    try {
      renderer.render(scene, camera);
    } finally {
      if (replace) {
        acorn.position.copy(position);
        acorn.scale.copy(scale);
      }
    }
  }
  return { play, draw };
}
