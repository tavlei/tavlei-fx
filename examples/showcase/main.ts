import { showFallback } from './fallback';
import { createCues } from './cues';
import { castCombo } from './recipes';
import { shows, shotNames, highlights, key, mountLibrary, readPick, registry, title, type Pick } from './library';
import { createSky } from './sky';
import { buildStage } from './stage';
import { createActors } from './actors';
import { initHud } from './hud';
import * as THREE from 'three';
import { texturesReady, createFx, createRenderer, type EffectId, type EffectRef, type FxLoop, type FxRenderer } from 'tavlei-fx';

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
const embeddedBuild = document.querySelector('meta[name="tavlei-embed"]') !== null;
if (embeddedBuild && !capture && !['show', 'fx', 'spell'].some(k => params.has(k))) {
  params.set('show', 'void');
}

async function main(): Promise<void> {
  const canvas = document.createElement('canvas');
  document.body.prepend(canvas);
  if (capture) document.body.classList.add('capture');

  // 1. Any three.js renderer works: the classic WebGLRenderer (GLSL) or WebGPURenderer (TSL).
  let renderer: FxRenderer;
  try {
    renderer = params.get('renderer') === 'webgpu'
      ? await createRenderer(canvas)
      : new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!capture });
  } catch (error) {
    if (capture) throw error;
    console.error(error);
    showFallback(readPick(params));
    return;
  }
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
  const homeX = [hero.position.x, enemy.position.x] as const;
  const shieldCenter = new THREE.Object3D();
  shieldCenter.position.y = .92;
  hero.add(shieldCenter);
  function setStance(left: number, right: number) {
    hero.position.x = left;
    enemy.position.x = right;
    stage.alignActors(left, right);
  }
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
  const point = (v: Vec3) => v.map(x => Number(x.toFixed(6))).join(', ');
  const pathCode = (from: Vec3, to: Vec3) => `from: [${point(from)}], to: [${point(to)}]`;
  const torches: FxLoop[] = [];
  let shield: FxLoop | null = null;

  // Evaluate snippet coordinates after resetting the previous preview's stance.
  const actions: { name: string; label: string; assets: EffectId[]; code: string; run: () => void }[] = [
    {
      name: 'fireball', assets: ['projectile/orb', 'status/burn'], label: 'Fireball → burn', get code() { return `fx.play('projectile/orb:fire', { ${pathCode(hand(), chest())} }).onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }))\n// enemy is the target THREE.Object3D in your scene`; },
      run: () =>
        fx.play('projectile/orb:fire', { from: hand(), to: chest() }).onHit(() => {
          impact();
          fx.status(enemy, 'status/burn', { seconds: 3 });
        }),
    },
    {
      name: 'frost', assets: ['projectile/orb'], label: 'Frost orb', get code() { return `fx.play('projectile/orb:ice', { ${pathCode(hand(), chest())} })`; },
      run: () => fx.play('projectile/orb:ice', { from: hand(), to: chest() }).onHit(() => impact('#4adcff')),
    },
    {
      name: 'beam', assets: ['beam/pillar'], label: 'Holy beam', get code() { return `fx.play('beam/pillar:holy', { ${pathCode(hand(), at(enemy, 0, .025))} })`; },
      run: () => fx.play('beam/pillar:holy', { from: hand(), to: at(enemy, 0, 0.025) }).onHit(() => impact('#ffce66', 7)),
    },
    {
      name: 'slash', assets: ['slash/arc'], label: 'Sword slash', get code() { return `fx.play('slash/arc', { ${pathCode(at(enemy, -2.4, 1), at(enemy, .1, 1))} })`; },
      run: () => fx.play('slash/arc', { from: at(enemy, -2.4, 1), to: at(enemy, 0.1, 1) }).onHit(() => impact('#ff89a1', 10)),
    },
    {
      name: 'shield', assets: ['shield/dome'], label: 'Shield on/off', get code() { return `const loop = fx.loop('shield/dome:arcane', [${point(at(hero, 0, shieldCenter.position.y))}])\n// loop.stop()`; },
      run: () => {
        if (shield && !shield.done) {
          shield.stop();
          shield = null;
        } else shield = fx.loop('shield/dome:arcane', shieldCenter);
      },
    },
    {
      name: 'coin', assets: ['pickup/coin'], label: 'Coin pickup', code: "fx.play('pickup/coin', { at: [0, 0.9, 1] })",
      run: () => fx.play('pickup/coin', { at: [0, 0.9, 1] }),
    },
    {
      name: 'torch', assets: ['environment_loop/torch'], label: 'Torches on/off', code: "fx.loop('environment_loop/torch:fire', at)",
      run: () => {
        if (torches.length) torches.splice(0).forEach((t) => t.stop());
        else for (const p of posts) torches.push(fx.loop('environment_loop/torch:fire', p.toArray() as Vec3));
      },
    },
    {
      name: 'storm', assets: ['sky_strike/lightning_strike'], label: 'Thunderbolt', get code() { return `fx.play('sky_strike/lightning_strike:lightning', { at: [${point(at(enemy, 0, 0))}] })`; },
      run: () => fx.play('sky_strike/lightning_strike:lightning', { at: at(enemy, 0, 0) }).onHit(() => impact('#4adcff')),
    },
  ];

  // Keep the old spell names playable from bookmarks and recordings.
  const strike = (name: string, label: string, id: EffectRef, pos: () => Vec3, color: string) => ({
    name, label, assets: [id.split(':')[0] as EffectId], get code() { return `fx.play('${id}', { at: [${point(pos())}], style: 'toon' })`; },
    run: () => fx.play(id, { at: pos(), style: 'toon' }).onHit(() => impact(color, 7)),
  });
  actions.push(
    strike('sun', 'Sun Lance', 'sky_strike/orbital_beam:holy', () => at(enemy, 0, .025), '#ffd551'),
    {
      name: 'combo', assets: ['slash/combo'], label: 'Arc Flurry',
      get code() { return `fx.play('slash/combo:lightning', { ${pathCode(at(enemy, -1.85, .95), chest())}, style: 'toon' })`; },
      run: () => fx.play('slash/combo:lightning', {
        from: at(enemy, -1.85, .95), to: chest(), style: 'toon',
      }).onHit(() => impact('#bf8fff', 9)),
    },
    strike('eclipse', 'Eclipse', 'sky_strike/eclipse:dark', () => at(enemy, 0, .025), '#c979ff'),
    {
      name: 'spikes', assets: ['ground_slam/spikes'], label: 'Ember Spikes',
      code: "fx.play('ground_slam/spikes:fire', { at: [0, 0.025, 0], style: 'toon' })",
      run: () => fx.play('ground_slam/spikes:fire', { at: [0, .025, 0], style: 'toon' }),
    },
  );
  const shortcuts = ['fireball', 'frost', 'sun', 'combo', 'shield', 'eclipse', 'spikes', 'storm']
    .map(name => actions.find(a => a.name === name)!);

  const codeEl = document.getElementById('code')!;
  const ui = document.getElementById('ui')!;
  // A fresh tab can replay one-shots. Toggle actions depend on local state.
  const shareable = new Set(actions.filter(a => a.name !== 'shield' && a.name !== 'torch').map(a => a.name));
  const spell = params.get('spell') ?? '';
  const shared = shareable.has(spell) ? spell : null;
  const linked = readPick(params);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let auto = !capture && !shared && !linked;
  const unavailable = auto && ['show', 'fx', 'spell'].some(k => params.has(k));
  let paused = auto && (motion.matches || unavailable);
  const presetNotice = document.createElement('div');
  if (unavailable) {
    presetNotice.className = 'preset-status';
    presetNotice.setAttribute('role', 'status');
    presetNotice.setAttribute('aria-label', 'Preset');
    document.querySelector('#hud')!.prepend(presetNotice);
    presetNotice.textContent = 'Preset unavailable. Choose a spell or open Effects.';
  }
  // Keep the frame clock current while paused, but redraw only after a visible change.
  let dirty = true;
  const invalidate = () => { dirty = true; };
  let graphicsLost = false;
  const notice = document.createElement('div');
  notice.className = 'copy-notice';
  notice.setAttribute('role', 'status');
  notice.setAttribute('aria-label', 'Clipboard');
  let clearNotice: number | undefined;
  const copied = (message: string) => {
    window.clearTimeout(clearNotice);
    notice.textContent = message;
    clearNotice = window.setTimeout(() => { notice.textContent = ''; }, 1800);
  };
  const copy = document.createElement('button');
  const offline = location.protocol === 'file:';
  copy.textContent = offline ? 'Copy preset' : 'Copy link';
  copy.hidden = true;
  const spellUrl = (name: string) => {
    const url = new URL(location.pathname, location.href);
    if (params.get('renderer') === 'webgpu') url.searchParams.set('renderer', 'webgpu');
    if (active) new URLSearchParams(key(active)).forEach((value, k) => url.searchParams.set(k, value));
    else if (shareable.has(name)) url.searchParams.set('spell', name);
    return url;
  };
  copy.onclick = async () => {
    const url = spellUrl(copy.dataset.spell!);
    // An embed host's private asset URL is not a shareable link. Keep history on
    // this origin while sending a portable selection to the public playground.
    const link = offline ? url.search : embeddedBuild
      ? 'https://tavlei.github.io/tavlei-fx/Tavlei-Arena.html' + url.search : url.href;
    auto = false;
    try {
      await navigator.clipboard.writeText(link);
      copied(offline ? 'Preset copied' : 'Link copied');
    } catch {
      window.prompt(offline ? 'Copy this preset' : 'Copy this link', link);
    }
  };
  const select = (name: string) => {
    if (paused) setPaused(false);
    auto = false;
    cast(name);
    if (!capture && location.protocol !== 'file:') history.replaceState(history.state, '', spellUrl(name));
  };
  const cast = (name: string): void => {
    const a = actions.find((x) => x.name === name);
    if (!a) throw new Error(`no action "${name}": ${actions.map((x) => x.name).join(', ')}`);
    if (active) reset();
    actors.cast(name);
    if (name === 'frost' || name === 'fireball') stage.castOrb(name === 'frost', hand(), chest());
    if (name === 'fireball' || name === 'frost') stage.flash(hero.position.x, name === 'frost' ? '#62d8ff' : '#ff8723', 10);
    a.run();
    invalidate();
    if (paused) void texturesReady().then(invalidate);
    copy.hidden = !shareable.has(name);
    copy.dataset.spell = name;
    copy.dataset.label = a.label;
    codeEl.textContent = a.code;
    if (!capture && name !== 'torch') showSelection(null, codeEl.textContent,
      a.assets.map(id => id + '/' + registry.defaultStyle(id)));
  };
  window.__cast = cast;
  shortcuts.forEach((a, i) => {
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
    if (!code.trim()) return;
    try {
      await navigator.clipboard.writeText(code);
      copied('Code copied');
    } catch {
      window.prompt('Copy this code', code);
    }
  };
  const cues = createCues(() => { if (active) previewEffect(active); });
  const slow = document.createElement('button');
  slow.textContent = 'Slow motion ¼×';
  slow.setAttribute('aria-pressed', 'false');
  slow.onclick = () => {
    const active = slow.classList.toggle('on');
    cues.slow(active);
    slow.setAttribute('aria-pressed', String(active));
  };
  ui.append(copy, copyCode, slow);
  let autoT = 0;
  let autoI = 0;
  // Open on a sustained silhouette rather than a brief impact.
  const reel = [
    ...shows.filter(s => s.shot === 'void'),
    ...shows.filter(s => s.shot !== 'void'),
    ...highlights.filter(p => !shows.some(s => s.id === p.id)),
  ];
  const autoOrder = shortcuts.filter(a => shareable.has(a.name)).map(a => a.name);
  const autoBtn = document.createElement('button');
  autoBtn.innerHTML = '<kbd>A</kbd>Autoplay';
  const toggleAuto = () => {
    auto = paused || !auto;
    if (paused) setPaused(false);
    if (auto && !capture && !offline) {
      // A rotating reel has no single preset URL. Copy link still uses the active frame.
      const url = new URL(location.pathname, location.href);
      if (params.get('renderer') === 'webgpu') url.searchParams.set('renderer', 'webgpu');
      history.replaceState(history.state, '', url);
    }
  };
  autoBtn.onclick = toggleAuto;
  ui.append(autoBtn);
  initHud(notice, copyCode);
  const freeze = document.createElement('button');
  freeze.className = 'freeze';
  const setPaused = (value: boolean) => {
    paused = value;
    if (!paused) presetNotice.remove();
    invalidate();
    if (paused) void texturesReady().then(invalidate);
    const label = value ? 'Resume animation' : 'Pause animation';
    freeze.title = label + ' (P)';
    freeze.setAttribute('aria-label', label);
    freeze.setAttribute('aria-keyshortcuts', 'P');
    freeze.classList.toggle('paused', value);
    cues.pause(value || graphicsLost);
  };
  if (!capture) {
    // A temporary renderer outage must not change the user's pause setting.
    const status = document.createElement('div');
    status.className = 'graphics-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Graphics');
    document.body.append(status);
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      graphicsLost = true;
      cues.pause(true);
      status.textContent = '3D preview interrupted. Waiting for graphics to recover…';
    });
    canvas.addEventListener('webglcontextrestored', () => {
      graphicsLost = false;
      status.textContent = '';
      cues.pause(paused);
      invalidate();
    });
    document.querySelector('.tools')!.append(freeze);
    freeze.onclick = () => setPaused(!paused);
    setPaused(paused);
    motion.addEventListener('change', () => {
      if (motion.matches) setPaused(true);
    });
  }
  // The wide camera stays untouched for ordinary library previews and custom recordings.
  const home = camera.position.clone();
  const homeRotation = camera.quaternion.clone();
  let shotTime = 0;
  let shot = '';
  const restYaw = hero.rotation.y;
  // Target height and distance in world units. Keep the floor ring above the dock.
  const composition: Record<string, [number, number, number, number]> = {
    gate: [.52, 6.35, .50, 7.85],
    inferno: [.76, 5.25, .6, 6.35],
    tempest: [.88, 5.65, .81, 6.6],
    bloom: [.06, 5.65, -.22, 6.25],
  };
  let yaw = 0, elevation = 0, distance = 1;
  function resetOrbit() {
    yaw = elevation = 0;
    distance = 1;
  }
  // Apply input relative to each shot's own target and lens, including the off-centre Phoenix.
  function aimShot(x: number, y: number) {
    if (yaw || elevation || distance !== 1) {
      const offset = camera.position;
      const dx = offset.x - x;
      const depth = offset.z;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      offset.set(x + (dx * c + depth * s) * distance,
        y + Math.max(.18, (offset.y - y + elevation * .55) * distance),
        (depth * c - dx * s) * distance);
    }
    camera.lookAt(x, y, 0);
  }
  function focusShot(dt: number) {
    if (!shot || cam) return;
    shotTime += dt;
    const drift = !capture && motion.matches ? .5 : Math.min(1, shotTime / 3);
    const view = composition[shot];
    // Narrow views frame the spell itself. Preserve its horizontal span across phone ratios.
    if (camera.aspect < 0.9 && shot !== 'wings') {
      const overhead = shot === 'frost' || shot === 'bloom';
      const center = view?.[2] ?? (shot === 'meteor' ? 1.22 : overhead ? .24 : 1.2);
      const distance = view?.[3] ?? (shot === 'meteor' ? 6.35 : overhead ? 4.65 : 5.55);
      const height = overhead ? 5.5 : center + (shot === 'meteor' ? 1.1 : .65);
      camera.position.set((drift - .5) * .32, height, distance - .24 * drift);
      aimShot(0, center);
      const fit = shot === 'bloom' ? .79 : shot === 'void' ? .89 : 1;
      camera.zoom = fit * camera.aspect / (9 / 16);
      camera.updateProjectionMatrix();
      return;
    }
    const x = shot === 'wings' ? hero.position.x : 0;
    const y = view?.[0] ?? (shot === 'wings' ? .88 : shot === 'void' ? 1.14 : .55);
    const z = view?.[1] ?? (shot === 'wings' ? 4.1 : shot === 'void' ? 4.65 : 5.1);
    const portrait = Math.max(1, Math.min(1.48, .85 / camera.aspect));
    camera.position.set(x + (drift - .5) * .86, y + (shot === 'frost' || shot === 'bloom' ? 2.85 : 1.04), z * portrait - .4 * drift);
    aimShot(x, y);
    camera.zoom = Math.min(1, camera.aspect / .8);
    camera.updateProjectionMatrix();
  }
  function releaseShot() {
    if (!shot) return;
    hero.rotation.y = restYaw;
    shot = '';
    if (cam) return;
    camera.position.copy(home);
    camera.quaternion.copy(homeRotation);
    camera.zoom = capture ? 1 : Math.min(1, camera.aspect / 1.24);
    camera.updateProjectionMatrix();
  }
  let active: Pick | null = null;
  let preview: ReturnType<typeof createFx> | undefined;
  let ready = false;
  const reset = (switching = false) => {
    invalidate();
    cues.select('');
    preview?.dispose();
    if (active?.id === 'beam/heal') setStance(...homeX);
    if (shot && !switching) resetOrbit();
    releaseShot();
    preview = undefined;
    ready = false;
    active = null;
    if (!switching) showSelection(null);
  };
  // Catalogue anchors describe what the effect follows, not its height on the model.
  const floorEffects = new Set<EffectId>([
    'cast/ground_gather', 'status/root',
    'world_ui/capture_point', 'world_ui/checkpoint', 'world_ui/cooldown_ring',
    'world_ui/guide_path', 'world_ui/highlight', 'world_ui/move_order', 'world_ui/ping',
    'world_ui/range_ring', 'world_ui/selection_ring', 'world_ui/spawn_point',
  ]);
  function previewEffect(p: Pick, manual = true) {
    if (manual && paused) setPaused(false);
    if (manual) auto = false;
    if ((p.shot || shot) && p.shot !== shot) resetOrbit();
    reset(true);
    active = p;
    const def = registry.get(p.id, p.style)!;
    const role = def.taxonomy.role;
    const attach = def.taxonomy.attach[0];
    const travel = attach === 'from_to' || attach === 'direction' || attach === 'weapon';
    const target = ['sky_strike', 'impact', 'impact_surface', 'death', 'status'].includes(role);
    const caster = attach === 'caster' || attach === 'unit' || role === 'aura';
    const centered = ['shield/bubble', 'shield/dome', 'shield/hex', 'portal/mirror'].includes(p.id)
      || (p.id === 'portal/vertical' && p.style === 'realistic');
    const height = floorEffects.has(p.id) ? .025 : centered ? .92 : p.id === 'vortex/black_hole' ? 1.4 :
      ['impact', 'aura', 'status', 'pickup', 'world_ui', 'cast'].includes(role) ? 0.9 : 0.025;
    // Cone loops face local +X, towards the opponent. Start them at the staff.
    const staff = role === 'cone' || p.id === 'cast/hand_flash' || p.id === 'muzzle/magic';
    const pos: Vec3 = staff ? hand()
      : p.shot === 'meteor' || p.shot === 'frost' ? [0,.025,0]
      : target ? at(enemy, 0, height) : caster ? at(hero, 0, height) : [0, height, 0];
    const ref = `${p.id}:${p.element}` as const;
    // Unit paths need distinct endpoints without triggering the projectile hit response.
    const pathHeight = p.id === 'dash/air_dash' ? 1 : 0.025;
    let path: { from: Vec3; to: Vec3 } | null = attach === 'unit' && def.taxonomy.attach.includes('from_to')
      ? { from: at(hero, .45, pathHeight), to: at(enemy, -.45, pathHeight) }
      : null;
    // The toon heal ribbon travels exactly 2 m. Bring the actors to the endpoints
    // for this preview only, leaving the authored particle velocities intact.
    if (p.id === 'beam/heal' && p.style === 'toon') {
      path = { from: [-.93, 1, 0], to: [1.07, 1, 0] };
      setStance(path.from[0] - .45, path.to[0] + .2);
    }
    const loop = def.taxonomy.lifecycle === 'loop' && !travel && !path;
    const args = path ?? (travel ? { from: hand(), to: role === 'beam' ? at(enemy, 0, 0.025) : chest() } : { at: pos });
    const instance = createFx({ scene, renderer, camera, registry });
    preview = instance;
    if (!p.shot) instance.shakeCamera = camera;
    shot = p.shot ?? '';
    if (!capture && !p.layers) cues.select(shot);
    shotTime = 0;
    if (shot) {
      focusShot(0);
      if (shot === 'wings') hero.rotation.y = .12;
      codeEl.textContent = castCombo(instance, shot, p.layers, () => stage.flash(0, '#ff7516', 24));
    } else {
      if (loop) instance.loop(ref, pos, { style: p.style });
      else instance.play(ref, { ...args, style: p.style }).onHit(() => {
        if (target || (travel && !path)) impact(p.element === 'ice' ? '#62d8ff' : '#ffae65', 8);
      });
      const placement = 'from' in args
        ? pathCode(args.from, args.to)
        : 'at: [' + point(args.at) + ']';
      codeEl.textContent = loop
        ? `const loop = fx.loop('${ref}', [${point(pos)}], { style: '${p.style}' })\n// loop.stop()`
        : `fx.play('${ref}', { ${placement}, style: '${p.style}' })`;
    }
    const label = p.shot ? shotNames[shows.findIndex(item => item.shot === p.shot)]! : title(p.id);
    copy.dataset.spell = p.id;
    copy.dataset.label = label;
    copy.hidden = false;
    showSelection(p, codeEl.textContent ?? '');
    if (manual && !capture && location.protocol !== 'file:') history.replaceState(history.state, '', spellUrl(p.id));
    void texturesReady().then(() => {
      if (preview !== instance) return;
      ready = true;
      invalidate();
      cues.start();
      if (travel || target) actors.cast(p.id);
    });
  }
  const showSelection = capture ? () => {} : mountLibrary(p => previewEffect(p), () => {
    auto = false;
    reset();
    copy.hidden = true;
    copy.dataset.label = 'Choose an effect';
    copy.dataset.spell = '';
    codeEl.textContent = '';
    if (location.protocol !== 'file:') history.replaceState(history.state, '', spellUrl(''));
  }, () => { auto = false; });
  showSelection(null);

  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= shortcuts.length) select(shortcuts[n - 1]!.name);
    if (e.key.toLowerCase() === 'a') toggleAuto();
    if (!capture && !e.repeat && e.key.toLowerCase() === 'p') setPaused(!paused);
  });

  // A bounded orbit keeps the duel readable and leaves recording views untouched.
  if (!capture && !cam) {
    const pointers = new Map<number, THREE.Vector2>();
    const span = () => {
      const [a, b] = pointers.values();
      return Math.max(1, a!.distanceTo(b!));
    };
    let pinchStart = 1, pinchDistance = 1;
    const zoom = (value: number) => THREE.MathUtils.clamp(value, .84, 1.18);
    const pose = () => {
      invalidate();
      if (shot) { focusShot(0); return; }
      camera.position.set(8.4 * distance * Math.sin(yaw), .85 + distance * (2.45 + elevation), 8.4 * distance * Math.cos(yaw));
      camera.lookAt(0, .85, 0);
    };
    const orbit = (turn: number, rise: number) => {
      yaw = THREE.MathUtils.clamp(yaw + turn, -.55, .55);
      elevation = THREE.MathUtils.clamp(elevation + rise, -1.1, 2.4);
    };
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Arena camera');
    const hint = document.createElement('div');
    hint.id = 'camera-keys';
    hint.textContent = 'Arrow keys to orbit · + / − to zoom · Home to reset';
    canvas.after(hint);
    canvas.setAttribute('aria-describedby', hint.id);
    canvas.onfocus = () => { hint.hidden = false; };
    canvas.onkeydown = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      switch (e.key) {
        case 'ArrowLeft': orbit(-.08, 0); break;
        case 'ArrowRight': orbit(.08, 0); break;
        case 'ArrowUp': orbit(0, .24); break;
        case 'ArrowDown': orbit(0, -.24); break;
        case '+':
        case '=': distance = zoom(distance - .04); break;
        case '-': distance = zoom(distance + .04); break;
        case 'Home': resetOrbit(); break;
        case 'Escape': hint.hidden = true; return;
        default: return;
      }
      e.preventDefault();
      hint.hidden = true;
      pose();
    };
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.onpointerdown = e => {
      if (pointers.size >= 2) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, new THREE.Vector2(e.clientX, e.clientY));
      if (pointers.size === 2) {
        pinchStart = span();
        pinchDistance = distance;
      }
      canvas.style.cursor = 'grabbing';
    };
    canvas.onpointermove = e => {
      const previous = pointers.get(e.pointerId);
      if (!previous) return;
      if (pointers.size === 1) {
        orbit((previous.x - e.clientX) * .004, (e.clientY - previous.y) * .012);
      }
      previous.set(e.clientX, e.clientY);
      // Use the initial span so reversing a clamped pinch returns to the original view.
      if (pointers.size === 2) distance = zoom(pinchDistance * (pinchStart / span()));
      pose();
    };
    const release = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (!pointers.size) canvas.style.cursor = 'grab';
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release;
    canvas.onwheel = e => {
      distance = zoom(distance + e.deltaY * .0006);
      pose();
    };
    canvas.ondblclick = () => { resetOrbit(); pose(); };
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
    if (paused && shot) focusShot(0);
    invalidate();
  };
  resize();
  addEventListener('resize', resize);

  const frame = (dt: number): void => {
    if (graphicsLost) return;
    const cycling = auto && !paused;
    if (autoBtn.getAttribute('aria-pressed') !== String(cycling)) {
      autoBtn.setAttribute('aria-pressed', String(cycling));
      autoBtn.classList.toggle('on', cycling);
    }
    if (paused) {
      if (!dirty) return;
      dirty = false;
      renderer.render(scene, camera);
      return;
    }
    if (!capture && slow.classList.contains('on')) dt *= 0.25;
    if (auto && (!active || ready)) {
      autoT -= dt;
      if (autoT <= 0) {
        const i = autoI++ % (reel.length + autoOrder.length);
        if (i < reel.length) {
          const p = reel[i]!;
          previewEffect(p, false);
          autoT = Math.max(2.5, Math.min(5, registry.get(p.id, p.style)!.duration));
        } else {
          cast(autoOrder[i - reel.length]!);
          autoT = 2.2;
        }
      }
    }
    elapsed += dt;
    actors.update(elapsed, dt);
    stage.update(elapsed, dt, torches.length > 0);
    if (ready) {
      focusShot(dt);
      const steps = Math.max(1, Math.ceil(dt * 30));
      for (let i = 0; i < steps; i++) preview?.update(dt / steps);
    }
    fx.update(dt); // required: steps every effect, status, loop and camera shake
    renderer.render(scene, camera);
  };

  if (capture) {
    // Deterministic stepping for recordings: the page renders only when told to.
    window.__step = (dt) => frame(dt);
    if (linked) {
      cast('torch');
      previewEffect(linked);
      await texturesReady();
    } else if (capture !== 'none') for (const name of capture.split(',')) cast(name);
  } else {
    cast('torch');
    if (paused) {
      codeEl.textContent = '';
      copy.dataset.label = 'Choose a spell';
      copy.dataset.spell = '';
    }
    if (linked) previewEffect(linked);
    else if (shared) cast(shared);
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
