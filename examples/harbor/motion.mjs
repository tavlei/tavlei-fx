import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { gunzipSync } from 'three/addons/libs/fflate.module.js';
import { models } from './pack.mjs';
import { beacon, towers, toys } from './harbor.mjs';
import { deck, pier } from './islands.mjs';

export async function loadModels() {
  const loader = new GLTFLoader();
  const library = new Map();
  for (const { id } of [...towers, ...Object.values(toys), { id: 'harbor-beacon' }]) {
    const data = models[id];
    const asset = data
      ? await loader.parseAsync(gunzipSync(Uint8Array.from(atob(data), (s) => s.charCodeAt(0))).buffer, '')
      : await loader.loadAsync('./models/' + id + '.glb');
    library.set(id, asset);
  }
  return library;
}

// The GLBs contain rigid, named parts. Clone only their transforms.
// Each actor owns its animation cursor but shares meshes and textures.
function actor(asset, anchor) {
  const root = asset.scene.clone(true),
    mixer = new T.AnimationMixer(root);
  const pivot = root.getObjectByName(anchor);
  const actions = new Map(asset.animations.map((clip) => [clip.name, mixer.clipAction(clip)]));
  let active;
  function pose(name, t) {
    const action = actions.get(name);
    if (action !== active) {
      active?.stop();
      active = action.reset().setLoop(T.LoopOnce, 1).play();
      active.paused = active.clampWhenFinished = true;
    }
    active.time = Math.min(Math.max(t, 0), active.getClip().duration);
    mixer.update(0);
  }
  return { root, pose, point: () => pivot.getWorldPosition(new T.Vector3()), turn: 0 };
}

export function actors(scene, library) {
  const members = new Map();
  const lighthouse = actor(library.get('harbor-beacon'), 'power_socket');
  lighthouse.root.position.set(beacon[0], pier + 0.014, beacon[1]);
  lighthouse.root.rotation.y = -0.275;
  lighthouse.root.scale.setScalar(0.93);
  scene.add(lighthouse.root);
  const shade = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
  const shadeMat = new T.MeshBasicMaterial({
    color: 0x3f2335,
    transparent: true,
    opacity: 0.33,
    depthWrite: false,
  });
  function get(object, asset, anchor) {
    if (!members.has(object)) {
      const item = actor(library.get(asset.id), anchor);
      item.shadow = new T.Mesh(shade, shadeMat);
      item.turn = object.heading;
      members.set(object, item);
      scene.add(item.root, item.shadow);
    }
    return members.get(object);
  }
  function tower(slot, time, release = false) {
    const spec = towers[slot.kind];
    const item = get(slot, spec, 'muzzle');
    const { root, pose, shadow } = item;
    root.position.set(slot.x, pier + 0.018, slot.z);
    shadow.position.set(slot.x + 0.051, pier + 0.014, slot.z + 0.042);
    shadow.scale.set(0.706, 1, 0.69);
    root.scale.setScalar(0.752 + 0.071 * (slot.level - 1));
    if (slot.target || release) {
      item.turn = Math.atan2(slot.aim.x - slot.x, slot.aim.z - slot.z);
    }
    root.rotation.y = item.turn - (spec.heading * Math.PI) / 180;
    if (time < slot.built + 0.81) pose('Build', time - slot.built);
    else if (slot.plan)
      pose('Fire', release ? slot.plan.launch : ((time - slot.last) / slot.plan.period) * 2.09);
    else pose('Fire', 0);
    return item;
  }
  function target(unit, time) {
    const spec = toys[unit.type],
      item = get(unit, spec, 'bullseye');
    const { root, pose, shadow } = item;
    root.position.set(unit.x, deck + 0.021, unit.z);
    root.rotation.y = unit.yaw - (spec.heading * Math.PI) / 180 - 0.59 * Math.max(0, 1 - unit.age * 2.7);
    const size = spec.scale * (unit.boss ? 1.58 : 1);
    root.scale.setScalar(size);
    shadow.scale.set(size * 0.981, 1, size * 1.066);
    shadow.position.set(unit.x + 0.057, deck + 0.017, unit.z + 0.057);
    const reaction = (time - unit.hit) * 2.45;
    if (reaction < 1.7) pose('Hit', reaction);
    else pose('Patrol', ((unit.age || time) + unit.id * 0.283) % 1.2);
    return item;
  }
  function animate(state) {
    const active = new Set([...state.active, ...state.slots]);
    for (const [object, item] of members)
      if (!active.has(object)) {
        scene.remove(item.root, item.shadow);
        members.delete(object);
      }
    for (const slot of state.slots) if (slot) tower(slot, state.time);
    for (const unit of state.active) target(unit, state.time);
    lighthouse.pose('Upgrade', state.beaconAt === null ? 0 : state.time - state.beaconAt);
  }
  return {
    animate,
    muzzle: (slot, time) => tower(slot, time, true).point(),
    bullseye: (unit, time) => target(unit, time).point(),
    power: lighthouse.point,
  };
}

// Render actual models for the shop from a common angle. Use the game
// renderer before its first draw so we never allocate a second GL context.
export function portraits(renderer, library) {
  const stage = new T.Scene(),
    camera = new T.OrthographicCamera(-1.64, 1.64, 1.64, -1.64, 0.1, 40);
  camera.position.set(0, 4.224, 9);
  camera.lookAt(0, 1.298, 0);
  renderer.setSize(162, 162, false);
  return towers.map((spec) => {
    const item = actor(library.get(spec.id), 'muzzle');
    item.root.rotation.y = 0.74 - (spec.heading * Math.PI) / 180;
    item.pose('Fire', 0);
    stage.add(item.root);
    renderer.render(stage, camera);
    const icon = renderer.domElement.toDataURL();
    stage.remove(item.root);
    return icon;
  });
}
