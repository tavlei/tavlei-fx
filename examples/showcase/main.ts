// A small arena that plays every tavlei-fx effect through the public API.
//   keys 1-7 (or the buttons) cast an action, A toggles autoplay.
//   ?renderer=webgpu  draws with WebGPURenderer (its WebGL2 backend where WebGPU is missing).
//   ?capture=<action> hides the UI and steps time only through window.__step(dt) (used to record the README GIFs).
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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  // 2. An ordinary scene: ground, a hero, an enemy, two torch posts.
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d0f13');
  scene.fog = new THREE.Fog('#0d0f13', 12, 26);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 2.3, 7.2);
  camera.lookAt(0, 0.8, 0);
  const cam = params.get('cam')?.split(',').map(Number); // ?cam=x,y,z,lookX,lookY,lookZ (close-ups for recordings)
  if (cam?.length === 6) {
    camera.position.set(cam[0]!, cam[1]!, cam[2]!);
    camera.lookAt(cam[3]!, cam[4]!, cam[5]!);
  }

  scene.add(new THREE.HemisphereLight('#8090b0', '#101014', 0.9));
  const key = new THREE.DirectionalLight('#ffffff', 1.2);
  key.position.set(3, 6, 4);
  scene.add(key);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: '#23262e', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const body = (color: string, x: number): THREE.Group => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.5, 6, 16), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    m.position.y = 0.53;
    g.add(m);
    g.position.set(x, 0, 0);
    scene.add(g);
    return g;
  };
  const hero = body('#4c6fd6', -2.4);
  const enemy = body('#b04646', 2.4);

  const posts: THREE.Vector3[] = [new THREE.Vector3(-4.2, 1.6, -2.2), new THREE.Vector3(4.2, 1.6, -2.2)];
  for (const p of posts) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.6, 8), new THREE.MeshStandardMaterial({ color: '#3a3028' }));
    post.position.set(p.x, 0.8, p.z);
    scene.add(post);
  }

  // 3. One `fx` per scene. `update(dt)` every frame steps all effects.
  const fx = createFx({ scene, renderer, camera });
  fx.shakeCamera = camera; // effects with camera shake move this camera

  type Vec3 = [number, number, number]; // a target is [x, y, z] or an Object3D (followed while the effect plays)
  const at = (o: THREE.Object3D, dx: number, dy: number): Vec3 => [o.position.x + dx, o.position.y + dy, o.position.z];
  const hand = (): Vec3 => at(hero, 0.45, 0.8);
  const chest = (): Vec3 => at(enemy, -0.2, 0.7);
  const torches: FxLoop[] = [];
  let shield: FxLoop | null = null;

  // 4. Each action is one call. The code shown on screen is the call itself.
  const actions: { name: string; label: string; code: string; run: () => void }[] = [
    {
      name: 'fireball', label: 'Fireball → burn', code: "fx.play('projectile/orb:fire', { from, to }).onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }))",
      run: () =>
        fx.play('projectile/orb:fire', { from: hand(), to: chest() }).onHit(() => {
          window.__hits++;
          fx.status(enemy, 'status/burn', { seconds: 3 });
        }),
    },
    {
      name: 'frost', label: 'Frost orb', code: "fx.play('projectile/orb:ice', { from, to })",
      run: () => fx.play('projectile/orb:ice', { from: hand(), to: chest() }).onHit(() => window.__hits++),
    },
    {
      name: 'beam', label: 'Holy beam', code: "fx.play('beam/pillar:holy', { from, to })",
      run: () => fx.play('beam/pillar:holy', { from: hand(), to: at(enemy, 0, 0) }),
    },
    {
      name: 'slash', label: 'Sword slash', code: "fx.play('slash/arc', { from, to })",
      run: () => fx.play('slash/arc', { from: at(enemy, -2.4, 1), to: at(enemy, 0.1, 1) }),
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
  ];

  const codeEl = document.getElementById('code')!;
  const ui = document.getElementById('ui')!;
  const spell = params.get('spell');
  const shared = spell === 'fireball' || spell === 'frost' ? spell : null;
  let auto = !capture && !shared;
  const copy = document.createElement('button');
  copy.textContent = 'Copy link';
  copy.hidden = true;
  const spellUrl = (name: string) => {
    const url = new URL(location.origin + location.pathname);
    if (params.get('renderer') === 'webgpu') url.searchParams.set('renderer', 'webgpu');
    if (name === 'fireball' || name === 'frost') url.searchParams.set('spell', name);
    return url;
  };
  copy.onclick = async () => {
    const url = spellUrl(copy.dataset.spell!);
    auto = false;
    try {
      await navigator.clipboard.writeText(url.href);
      copy.textContent = 'Copied';
    } catch {
      window.prompt('Copy this link', url.href);
    }
  };
  const select = (name: string) => {
    auto = false;
    cast(name);
    if (!capture) history.replaceState(history.state, "", spellUrl(name));
  };
  const cast = (name: string): void => {
    const a = actions.find((x) => x.name === name);
    if (!a) throw new Error(`no action "${name}": ${actions.map((x) => x.name).join(', ')}`);
    a.run();
    copy.hidden = name !== 'fireball' && name !== 'frost';
    copy.dataset.spell = name;
    copy.textContent = 'Copy link';
    copyCode.textContent = 'Copy code';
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
      copyCode.textContent = 'Code copied';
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
  const autoOrder = ['fireball', 'beam', 'frost', 'slash', 'coin', 'fireball', 'shield'];
  const autoBtn = document.createElement('button');
  autoBtn.innerHTML = '<kbd>A</kbd>Autoplay';
  autoBtn.onclick = () => (auto = !auto);
  ui.append(autoBtn);
  addEventListener('keydown', (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= actions.length) select(actions[n - 1]!.name);
    if (e.key.toLowerCase() === 'a') auto = !auto;
  });

  const resize = (): void => {
    const w = capture ? Number(params.get('w') ?? 640) : innerWidth;
    const h = capture ? Number(params.get('h') ?? 360) : innerHeight;
    renderer.setSize(w, h, !!capture);
    camera.aspect = w / h;
    // Preserve the recording camera and custom close-ups. Fit both characters in portrait.
    if (!capture && cam?.length !== 6) {
      camera.zoom = Math.min(1, camera.aspect / 1.42);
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
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => frame(Math.min(clock.getDelta(), 0.1)));
  }
  window.__ready = true;
}

void main();
