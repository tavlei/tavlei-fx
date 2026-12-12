import { createSky } from './sky';
import { buildStage } from './stage';
import { createActors } from './actors';
import { initHud } from './hud';
import * as THREE from 'three';
import { createFx, createRenderer, type FxLoop, type FxRenderer } from 'tavlei-fx';

declare global {
  interface Window {
    __ready: boolean;
    __hits: number;
    __cast: (name: string) => void;
    __step: (dt: number) => void;
  }
}
window.__ready = false;
window.__hits = 0;

const params = new URLSearchParams(location.search);
const capture = params.get('capture');

async function main(): Promise<void> {
  const canvas = document.createElement('canvas');
  document.body.prepend(canvas);
  if (capture) document.body.classList.add('capture');

  // 1. Any three.js renderer works: the classic WebGLRenderer (GLSL) or WebGPURenderer (TSL).
  const renderer: FxRenderer =
    params.get('renderer') === 'webgpu'
      ? await createRenderer(canvas)
      : new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!capture });
  if (renderer instanceof THREE.WebGLRenderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  // 2. An ordinary scene: ground, a hero, an enemy, two torch posts.
  const scene = new THREE.Scene();
  createSky(scene);
  scene.fog = new THREE.Fog('#655887', 10, 25);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 3.3, 8.4);
  camera.lookAt(0, 0.85, 0);
  const cam = params.get('cam')?.split(',').map(Number); // ?cam=x,y,z,lookX,lookY,lookZ (close-ups for recordings)
  if (cam?.length === 6) {
    camera.position.set(cam[0]!, cam[1]!, cam[2]!);
    camera.lookAt(cam[3]!, cam[4]!, cam[5]!);
  }

  const stage = buildStage(scene);
  const { posts } = stage;
  const actors = createActors(scene);
  const { hero, enemy } = actors;
  let elapsed = 0;
  function impact(color = '#ff5918', power = 16): void {
    window.__hits++;
    actors.hit();
    stage.flash(enemy.position.x, color, power);
  }

  // 3. One `fx` per scene. `update(dt)` every frame steps all effects.
  const fx = createFx({ scene, renderer, camera });
  fx.shakeCamera = camera; // effects with camera shake move this camera

  type Vec3 = [number, number, number]; // a target is [x, y, z] or an Object3D (followed while the effect plays)
  const at = (o: THREE.Object3D, dx: number, dy: number): Vec3 => [o.position.x + dx, o.position.y + dy, o.position.z];
  const hand = (): Vec3 => at(hero, 0.45, 1.0);
  const chest = (): Vec3 => at(enemy, -0.2, 0.85);
  const torches: FxLoop[] = [];
  let shield: FxLoop | null = null;

  // 4. Each action is one call. The code shown on screen is the call itself.
  const actions: { name: string; label: string; code: string; run: () => void }[] = [
    {
      name: 'fireball', label: 'Fireball → burn', code: "fx.play('projectile/orb:fire', { from, to }).onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }))",
      run: () =>
        fx.play('projectile/orb:fire', { from: hand(), to: chest() }).onHit(() => {
          impact();
          fx.status(enemy, 'status/burn', { seconds: 3 });
        }),
    },
    {
      name: 'frost', label: 'Frost orb', code: "fx.play('projectile/orb:ice', { from, to })",
      run: () => fx.play('projectile/orb:ice', { from: hand(), to: chest() }).onHit(() => impact('#4adcff')),
    },
    {
      name: 'beam', label: 'Holy beam', code: "fx.play('beam/pillar:holy', { from, to })",
      run: () => fx.play('beam/pillar:holy', { from: hand(), to: at(enemy, 0, 0.025) }).onHit(() => impact('#ffce66', 7)),
    },
    {
      name: 'slash', label: 'Sword slash', code: "fx.play('slash/arc', { from, to })",
      run: () => fx.play('slash/arc', { from: at(enemy, -2.4, 1), to: at(enemy, 0.1, 1) }).onHit(() => impact('#ff89a1', 10)),
    },
    {
      name: 'shield', label: 'Shield on/off', code: "const shield = fx.loop('shield/dome:arcane', at)   // shield.stop()",
      run: () => {
        if (shield && !shield.done) {
          shield.stop();
          shield = null;
        } else shield = fx.loop('shield/dome:arcane', at(hero, 0, 0));
      },
    },
    {
      name: 'coin', label: 'Coin pickup', code: "fx.play('pickup/coin', { at })",
      run: () => fx.play('pickup/coin', { at: [0, 0.9, 1] }),
    },
    {
      name: 'torch', label: 'Torches on/off', code: "fx.loop('environment_loop/torch:fire', at)",
      run: () => {
        if (torches.length) torches.splice(0).forEach((t) => t.stop());
        else for (const p of posts) torches.push(fx.loop('environment_loop/torch:fire', p.toArray() as Vec3));
      },
    },
    {
      name: 'storm', label: 'Thunderbolt', code: "fx.play('sky_strike/lightning_strike:lightning', { at })",
      run: () => fx.play('sky_strike/lightning_strike:lightning', { at: at(enemy, 0, 0) }).onHit(() => impact('#4adcff')),
    },
  ];

  const codeEl = document.getElementById('code')!;
  const ui = document.getElementById('ui')!;
  // A fresh tab can replay one-shots. Toggle actions depend on local state.
  const shareable = new Set(['fireball', 'frost', 'beam', 'slash', 'coin', 'storm']);
  const spell = params.get('spell') ?? '';
  const shared = shareable.has(spell) ? spell : null;
  let auto = !capture && !shared;
  const notice = document.createElement('div');
  notice.className = 'copy-notice';
  notice.setAttribute('role', 'status');
  let clearNotice: number | undefined;
  const copied = (message: string) => {
    window.clearTimeout(clearNotice);
    notice.textContent = message;
    clearNotice = window.setTimeout(() => { notice.textContent = ''; }, 1800);
  };
  const copy = document.createElement('button');
  copy.textContent = 'Copy link';
  copy.hidden = true;
  const spellUrl = (name: string) => {
    const url = new URL(location.pathname, location.href);
    if (params.get('renderer') === 'webgpu') url.searchParams.set('renderer', 'webgpu');
    if (shareable.has(name)) url.searchParams.set('spell', name);
    return url;
  };
  copy.onclick = async () => {
    const url = spellUrl(copy.dataset.spell!);
    auto = false;
    try {
      await navigator.clipboard.writeText(url.href);
      copied('Link copied');
    } catch {
      window.prompt('Copy this link', url.href);
    }
  };
  const select = (name: string) => {
    auto = false;
    cast(name);
    if (!capture && location.protocol !== 'file:') history.replaceState(history.state, '', spellUrl(name));
  };
  const cast = (name: string): void => {
    const a = actions.find((x) => x.name === name);
    if (!a) throw new Error(`no action "${name}": ${actions.map((x) => x.name).join(', ')}`);
    actors.cast(name);
    if (name === 'frost' || name === 'fireball') stage.castOrb(name === 'frost', hand(), chest());
    if (name === 'fireball' || name === 'frost') stage.flash(hero.position.x, name === 'frost' ? '#62d8ff' : '#ff8723', 10);
    a.run();
    copy.hidden = !shareable.has(name);
    copy.dataset.spell = name;
    codeEl.textContent = a.code;
  };
  window.__cast = cast;
  actions.forEach((a, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<kbd>${i + 1}</kbd>${a.label}`;
    b.onclick = () => select(a.name);
    ui.append(b);
  });

  const copyCode = document.createElement('button');
  copyCode.textContent = 'Copy code';
  copyCode.onclick = async () => {
    auto = false;
    const code = codeEl.textContent ?? '';
    try {
      await navigator.clipboard.writeText(code);
      copied('Code copied');
    } catch {
      window.prompt('Copy this code', code);
    }
  };
  const slow = document.createElement('button');
  slow.textContent = 'Slow motion ¼×';
  slow.setAttribute('aria-pressed', 'false');
  slow.onclick = () => {
    const active = slow.classList.toggle('on');
    slow.setAttribute('aria-pressed', String(active));
  };
  ui.append(copy, copyCode, slow);
  let autoT = 0;
  let autoI = 0;
  const autoOrder = ['fireball', 'storm', 'frost', 'slash', 'coin', 'shield', 'beam'];
  const autoBtn = document.createElement('button');
  autoBtn.innerHTML = '<kbd>A</kbd>Autoplay';
  autoBtn.onclick = () => (auto = !auto);
  ui.append(autoBtn);
  initHud(notice);
  addEventListener('keydown', (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= actions.length) select(actions[n - 1]!.name);
    if (e.key.toLowerCase() === 'a') auto = !auto;
  });

  // A bounded orbit keeps the duel readable and leaves recording views untouched.
  if (!capture && !cam) {
    let drag: { id: number; x: number; y: number } | undefined;
    let yaw = 0, elevation = 0, distance = 1;
    const pose = () => {
      camera.position.set(8.4 * distance * Math.sin(yaw), .85 + distance * (2.45 + elevation), 8.4 * distance * Math.cos(yaw));
      camera.lookAt(0, .85, 0);
    };
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.onpointerdown = e => {
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    };
    canvas.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      yaw = THREE.MathUtils.clamp(yaw - (e.clientX - drag.x) * .004, -.55, .55);
      elevation = THREE.MathUtils.clamp(elevation + (e.clientY - drag.y) * .012, -1.1, 2.4);
      drag.x = e.clientX;
      drag.y = e.clientY;
      pose();
    };
    canvas.onlostpointercapture = () => { drag = undefined; canvas.style.cursor = 'grab'; };
    canvas.onwheel = e => {
      distance = THREE.MathUtils.clamp(distance + e.deltaY * .0006, .84, 1.18);
      pose();
    };
    canvas.ondblclick = () => { yaw = elevation = 0; distance = 1; pose(); };
  }
  const resize = (): void => {
    const w = capture ? Number(params.get('w') ?? 640) : innerWidth;
    const h = capture ? Number(params.get('h') ?? 360) : innerHeight;
    renderer.setSize(w, h, !!capture);
    camera.aspect = w / h;
    // Preserve the recording camera and custom close-ups. Fit both characters in portrait.
    if (!capture && cam?.length !== 6) {
      camera.zoom = Math.min(1, camera.aspect / 1.24);
    }
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  const frame = (dt: number): void => {
    if (!capture && slow.classList.contains('on')) dt *= 0.25;
    if (auto) {
      autoT -= dt;
      if (autoT <= 0) {
        cast(autoOrder[autoI++ % autoOrder.length]!);
        autoT = 2.2;
      }
    }
    autoBtn.classList.toggle('on', auto);
    elapsed += dt;
    actors.update(elapsed, dt);
    stage.update(elapsed, dt, torches.length > 0);
    fx.update(dt); // required: steps every effect, status, loop and camera shake
    renderer.render(scene, camera);
  };

  if (capture) {
    // Deterministic stepping for recordings: the page renders only when told to.
    window.__step = (dt) => frame(dt);
    if (capture !== 'none') for (const name of capture.split(',')) cast(name);
  } else {
    cast('torch');
    if (shared) cast(shared);
    const timer = new THREE.Timer();
    timer.connect(document);
    renderer.setAnimationLoop(time => {
      timer.update(time);
      frame(Math.min(timer.getDelta(), 0.1));
    });
  }
  window.__ready = true;
}

void main();
