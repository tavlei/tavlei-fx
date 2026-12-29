import * as T from 'three';
import { createRegistry, createFxWithRegistry, texturesReady } from 'tavlei-fx/game';
import { createActors } from '../showcase/actors.ts';
import { createSky } from '../showcase/sky.ts';
import { buildStage } from '../showcase/stage.ts';
import defs from 'reel:effects';

// The film and stills use the same stage, actors and registry as the playable
// examples. The camera moves continuously within each five-second shot.
const stage = document.querySelector('canvas');
const renderer = new T.WebGLRenderer({ canvas: stage, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(stage.clientWidth, stage.clientHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(39, stage.clientWidth / stage.clientHeight, 0.1, 110);
createSky(scene);
scene.fog = new T.Fog('#5a5683', 11, 25);
const arena = buildStage(scene);
const actors = createActors(scene);
const { hero, enemy } = actors;
const back = new T.Object3D();
back.position.set(0, 0.76, -0.064);
hero.add(back);
const wand = new T.Object3D();
wand.position.set(0.17, 1.07, 0.455);
hero.add(wand);
const target = new T.Object3D();
target.position.set(-0.126, 0.91, 0.33);
enemy.add(target);
const registry = createRegistry(defs);
function instance() {
  return createFxWithRegistry({ scene, camera, renderer, registry });
}
const tau = 2 * Math.PI;
const unit = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  const u = unit(x);
  return u * u * (3 - 2 * u);
};
const point = new T.Vector3();
let clock,
  fx,
  mode,
  frames,
  wings,
  marks = [];
function land() {
  const landingPoint = hero.getWorldPosition(point).toArray();
  marks.push({ type: 'landing', time: clock, at: landingPoint });
  fx.play('nova/ring:ice', { at: landingPoint, style: 'toon' });
  arena.flash(landingPoint[0], '#64d8ff', 3);
}
function cast() {
  marks.push({ type: 'launch', time: clock });
  fx.play('projectile/missile:fire', { from: wand, to: target, style: 'toon' }).onHit(({ position }) => {
    const dest = target.getWorldPosition(point);
    marks.push({ type: 'hit', time: clock, error: dest.distanceTo(new T.Vector3(...position)) });
    fx.play('impact/finisher:fire', { at: position, style: 'toon' });
    arena.flash(position[0], '#ff7027', 5.5);
    actors.hit();
  });
  actors.cast('missile');
}
// Simulate at 60 Hz, including the two feet-on-ground transitions. Draw
// every other frame in the video. A still advances through the same steps.
function tick(n) {
  clock = n / 60;
  const t = clock;
  const airborne = hero.position.y > 0;
  let height = 0;
  if (mode === 0) {
    const first = t < 2.25,
      time = first ? t : t - 2.25;
    const u = unit((time - 0.14) / 1.05);
    const dir = first ? 1 : -1;
    height = 4 * 1.35 * u * (1 - u);
    const atGround = time - 1.19;
    const contact = atGround >= 0 ? Math.sin(22 * atGround) * Math.exp(-atGround * 12) : 0;
    hero.position.set(-dir * 0.864 + dir * 1.728 * u, height, 0);
    hero.rotation.y = 0.233 + dir * (0.31 - 0.62 * smooth((time - 1.74) / 0.47));
    hero.rotation.z = -dir * 0.072 * Math.sin(Math.PI * u);
    hero.scale.y = 1 - 0.2 * contact;
    if (airborne && height === 0) land();
    camera.position.set(1.1 * Math.cos(t * 0.56), 3.03 + 0.27 * Math.sin(t * 1.16), 6.45 - 0.19 * t);
    camera.lookAt(hero.position.x * 0.36, 1.08 + height * 0.49, 0);
  } else if (mode === 1) {
    const a = smooth((t - 0.18) / 1.12) - smooth((t - 3.2) / 0.86);
    height = a * (1.17 + 0.153 * Math.cos(4 * t));
    hero.position.set(0.89 * Math.sin(1.79 * t + 0.28) * a, height, 0);
    hero.rotation.y = 0.35 + 0.195 * Math.cos(1.79 * t + 0.28);
    hero.rotation.z = 0.106 * a * Math.sin(1.79 * t);
    if (!airborne && height > 0) {
      wings = fx.loop('aura/wings:fire', back, { style: 'realistic' });
      marks.push({ type: 'takeoff', time: t });
    }
    if (airborne && height === 0) {
      wings.stop();
      marks.push({ type: 'touchdown', time: t });
    }
    camera.position.set(
      -0.4 + 0.58 * Math.cos(1.06 * t),
      1.89 + 0.4 * Math.cos(0.9 * t),
      6.98 - 0.44 * Math.sin(0.73 * t),
    );
    camera.lookAt(hero.position.x * 0.54, 0.99 + height * 0.67, 0.02);
  } else {
    hero.position.set(-1.83, 0, 0);
    const attempt = n >= 201 ? 2 : n >= 112 ? 1 : 0;
    // The target starts a short jump after release and moves during flight.
    const hop = unit((n - [27, 121, 210][attempt]) / 39);
    const x = attempt === 1 ? 1 - hop : hop;
    const lift = 4.905 * 0.65 * 0.65 * hop * (1 - hop);
    enemy.position.set(1.17 + 0.875 * x, lift, 0);
    enemy.rotation.z = 0.054 * Math.sin(hop * tau) * (attempt === 1 ? 1 : -1);
    hero.rotation.y = 1.09;
    if ([18, 112, 201].includes(n)) cast();
    camera.position.set(-0.42 * Math.sin(t * 1.05), 2.37 + 0.62 * Math.cos(t * 0.96), 6.13 - 0.05 * t);
    camera.lookAt(0.03, 1.08, -0.32);
  }
  actors.update(t, 1 / 60);
  arena.alignActors(hero.position.x, mode === 2 ? enemy.position.x : 19);
  arena.liftActors(height);
  arena.update(t, 1 / 60, false);
  scene.updateMatrixWorld(true);
  fx.update(1 / 60);
}
window.startScene = async (i) => {
  if (fx) fx.dispose();
  mode = i;
  fx = instance();
  marks = [];
  frames = -1;
  hero.position.y = 0;
  hero.rotation.set(0, 0, 0);
  hero.scale.setScalar(1);
  enemy.visible = i === 2;
  if (i === 1) {
    // Prime the two texture requests before frame zero.
    fx.loop('aura/wings:fire', back, { style: 'realistic' });
    await texturesReady();
    fx.dispose();
    fx = instance();
  }
  for (let n = 0; n < 3; ++n) arena.update(0, 0, false);
};
window.frame = async (frame) => {
  for (let n = frames + 1; n <= frame * 2; n++) tick(n);
  frames = frame * 2;
  await texturesReady();
  renderer.render(scene, camera);
  return marks;
};

window.still = (width, height) => {
  const w = stage.width,
    h = stage.height;
  function resize(x, y) {
    renderer.setSize(x, y, false);
    camera.aspect = x / y;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  resize(width, height);
  const image = stage.toDataURL('image/jpeg', 0.94);
  resize(w, h);
  return image;
};
