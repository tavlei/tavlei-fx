import { afterEach, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { Fxir } from '@tavlei-fx/spec';
import { createFx, createFxWithRegistry, createRegistry, type Fx } from '../src/index';
import { effectIds, type Style } from '../src/generated/ids';
import type { Pool } from '../src/pool';
import type { FxInstance } from '../src/effect';
import vector from '../../../spec/test-vectors/semantics-effect.json';

const realRandom = Math.random;
afterEach(() => {
  Math.random = realRandom;
});

const base = vector as unknown as Fxir;
const DT = 1 / 60;
const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const POS: [number, number, number] = [0, 0, 0];

// Node has no GL context: the renderer type is all `createFx` reads.
const webgl = { isWebGLRenderer: true } as unknown as THREE.WebGLRenderer;
const webgpu = { isWebGPURenderer: true } as unknown as Parameters<typeof createFx>[0]['renderer'];

/** A variant of the semantics vector (one_shot orb, hit at 1.1 s): `patch` replaces fields. */
function variant(patch: Partial<Fxir>): Fxir {
  const fx = structuredClone(base);
  fx.elements.ice = { gradients: { core: [{ t: 0, color: '#88ccff', a: 1 }, { t: 1, color: '#ffffff', a: 0 }] } };
  return Object.assign(fx, patch);
}

const loopFx = (): Fxir =>
  variant({
    id: 'status/burn',
    taxonomy: { ...base.taxonomy, role: 'status', lifecycle: 'compound' },
    duration: 1.4,
    motion: { kind: 'none' },
    phases: [
      { name: 'intro', start: 0, end: 0.2 },
      { name: 'loop', start: 0.2, end: 1 },
      { name: 'outro', start: 1, end: 1.4 },
      { name: 'proc', start: 0, end: 0.3 },
    ],
    emitters: base.emitters.map((e) => ({ ...e, phase: 'loop' as const })),
  });

it('plays only the supplied registry through the catalogue-free entry point', () => {
  const scene = new THREE.Scene();
  const registry = createRegistry({ 'projectile/orb/toon': variant({ id: 'projectile/orb' }) });
  const fx = createFxWithRegistry({ scene, renderer: webgl, registry });
  try {
    expect(() => fx.play('nova/shockwave', { at: POS })).toThrow(/unknown effect/i);
    fx.play('projectile/orb', { from: POS, to: [1, 0, 0] });
    fx.update(DT);
    expect(scene.children.length).toBeGreaterThan(0);
  } finally {
    fx.dispose();
  }
});

function setup(fxs: Record<string, Fxir> = {}, o: { style?: Style } = {}) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 0, 5);
  const registry = createRegistry({
    'projectile/orb/toon': variant({ id: 'projectile/orb' }),
    'status/burn/toon': loopFx(),
    ...fxs,
  });
  const fx = createFx({ scene, renderer: webgl, camera, registry, ...o });
  return { scene, camera, fx };
}
type LiveView = { inst: FxInstance };
const lives = (fx: Fx) => (fx as unknown as { lives: LiveView[] }).lives;
const pool = (fx: Fx) => (fx as unknown as { pool: Pool<unknown> }).pool;
const run = (fx: Fx, seconds: number) => {
  for (let i = 0; i < Math.round(seconds / DT); i++) fx.update(DT);
};
const fxObjects = (scene: THREE.Scene) => scene.children.filter((c) => c.name.startsWith('fx:'));

describe('fx.play', () => {
  it('hides the shared renderer when idle and reuses it on replay', () => {
    const { scene, fx } = setup();
    const cast = () => fx.play('projectile/orb', { from: POS, to: [2, 0, 0] });
    cast();
    const batch = scene.children.find(c => !c.name.startsWith('fx:'))!;
    expect(batch.visible).toBe(true);
    run(fx, 5);
    expect(batch.visible).toBe(false);
    cast();
    expect(batch.parent).toBe(scene);
    expect(batch.visible).toBe(true);
    const loop = fx.loop('status/burn', POS);
    run(fx, 5);
    expect(batch.visible).toBe(true);
    loop.stop();
    run(fx, 2);
    expect(batch.visible).toBe(false);
    fx.dispose();
  });

  it('onHit fires once with the target position, id and element', () => {
    const { fx } = setup();
    const hits: unknown[] = [];
    fx.play('projectile/orb:fire' as never, { from: [-2, 1, 0], to: [2, 1, 0] }).onHit((e) => hits.push(e));
    run(fx, 3);
    expect(hits).toEqual([{ position: [2, 1, 0], id: 'projectile/orb', element: 'fire' }]);
  });

  it('with only `at`, from = to = at', () => {
    const { fx } = setup();
    const hits: { position: number[] }[] = [];
    fx.play('projectile/orb' as never, { at: [1, 2, 3] }).onHit((e) => hits.push(e));
    run(fx, 3);
    expect(hits[0]!.position).toEqual([1, 2, 3]);
  });

  it('on(phase) and onDone fire once', () => {
    const { fx } = setup();
    const seen: string[] = [];
    const p = fx.play('projectile/orb' as never, { at: POS }).on('travel', () => seen.push('travel')).onDone(() => seen.push('done'));
    run(fx, 3);
    expect(seen).toEqual(['travel', 'done']);
    expect(p.done).toBe(true);
  });

  it('an unknown effect throws the exact notFound text', () => {
    const { fx } = setup();
    expect(() => fx.play('projectil/orb' as never, { at: POS })).toThrow(
      'unknown effect "projectil/orb". Did you mean "projectile/orb"?\nSearch: npx tavlei-fx search "projectil/orb"',
    );
  });

  it('an element typo throws with a suggestion; a taxonomy element without an override tints', () => {
    const { fx } = setup();
    expect(() => fx.play('projectile/orb:fyre' as never, { at: POS })).toThrow('unknown element "fyre". Did you mean "fire"?');
    expect(() => fx.play('projectile/orb:poison' as never, { at: POS })).not.toThrow();
  });

  it('an unknown style names the authored ones', () => {
    const { fx } = setup();
    expect(() => fx.play('projectile/orb' as never, { at: POS, style: 'toom' as never })).toThrow('unknown style "toom". Did you mean "toon"?');
  });

  it('a ref element and a different `element` option conflict', () => {
    const { fx } = setup();
    expect(() => fx.play('projectile/orb:fire' as never, { at: POS, element: 'ice' })).toThrow(/fire.*ice/);
  });

  it('needs `at` or `from` + `to`', () => {
    const { fx } = setup();
    expect(() => fx.play('projectile/orb' as never, { from: POS })).toThrow('play needs { at } or { from, to }');
  });

  it('100 plays in one update → 100 hits, pool retains 8 after', () => {
    const { fx, scene } = setup();
    let hits = 0;
    for (let i = 0; i < 100; i++) fx.play('projectile/orb' as never, { from: [-1, 0, 0], to: [1, 0, 0] }).onHit(() => hits++);
    expect(fxObjects(scene)).toHaveLength(100);
    fx.update(3);
    expect(hits).toBe(100);
    expect(pool(fx).retained('projectile/orb/toon/fire')).toBe(8);
    expect(fxObjects(scene)).toHaveLength(0);
  });

  it('a pooled instance is reused and behaves like a fresh one', () => {
    const { fx, scene } = setup();
    const counts = () => (lives(fx)[0]!.inst as unknown as { systems: { particleNum: number }[] }).systems.map((s) => s.particleNum);
    const trace = (): { insts: FxInstance; hits: number; counts: number[][] } => {
      let hits = 0;
      fx.play('projectile/orb' as never, { from: [-1, 0, 0], to: [1, 0, 0] }).onHit(() => hits++);
      const inst = lives(fx)[0]!.inst;
      Math.random = seeded(7); // the simulation draws Math.random; creating an instance does too, reusing does not
      const seen: number[][] = [];
      for (let i = 0; i < 150; i++) {
        fx.update(DT);
        if (lives(fx)[0]) seen.push(counts());
      }
      return { insts: inst, hits, counts: seen };
    };
    const a = trace();
    expect(pool(fx).retained()).toBe(1);
    const b = trace();
    expect(b.insts).toBe(a.insts); // taken from the pool
    expect(a.hits).toBe(1);
    expect(b.hits).toBe(1);
    expect(b.counts).toEqual(a.counts);
    expect(fxObjects(scene)).toHaveLength(0);
  });

  it('never takes an instance whose hit has not fired', () => {
    const { fx } = setup();
    fx.play('projectile/orb' as never, { at: POS });
    run(fx, 0.5);
    fx.play('projectile/orb' as never, { at: POS });
    expect(pool(fx).retained()).toBe(0);
  });

  it('the target dies mid-flight → hit once at the last known position, no exception', () => {
    const { fx, scene } = setup();
    const target = new THREE.Object3D();
    target.position.set(2, 0, 0);
    scene.add(target);
    const hits: { position: number[] }[] = [];
    fx.play('projectile/orb' as never, { from: [-2, 0, 0], to: target }).onHit((e) => hits.push(e));
    run(fx, 0.5);
    scene.remove(target);
    run(fx, 3);
    expect(hits).toHaveLength(1);
    expect(hits[0]!.position).toEqual([2, 0, 0]);
  });

  it('dispose() removes every live effect', () => {
    const { fx, scene } = setup();
    fx.play('projectile/orb' as never, { at: POS });
    fx.dispose();
    expect(fxObjects(scene)).toHaveLength(0);
    expect(() => fx.update(DT)).not.toThrow();
  });
});

describe('fx.status', () => {
  it('re-apply extends: one overlay object in the scene', () => {
    const { fx, scene } = setup();
    const unit = new THREE.Object3D();
    scene.add(unit);
    const s = fx.status(unit, 'status/burn' as never, { seconds: 1 });
    run(fx, 0.5);
    const again = fx.status(unit, 'status/burn' as never, { seconds: 1 });
    expect(fxObjects(scene)).toHaveLength(1);
    expect(again.remaining).toBeCloseTo(1, 6); // max(0.5, 1)
    expect(s.remaining).toBeCloseTo(1, 6);
    run(fx, 0.9);
    expect(s.remaining).toBeGreaterThan(0);
    expect(fxObjects(scene)).toHaveLength(1);
    run(fx, 0.2);
    expect(s.remaining).toBe(0);
    run(fx, 1); // outro
    expect(fxObjects(scene)).toHaveLength(0);
  });

  it('re-apply fires a proc phase event on the overlay', () => {
    const { fx, scene } = setup();
    const unit = new THREE.Object3D();
    scene.add(unit);
    fx.status(unit, 'status/burn' as never, { seconds: 2 });
    fx.update(DT);
    const inst = lives(fx)[0]!.inst;
    const procs: string[] = [];
    inst.on('phase', (e) => e.kind === 'phase' && e.phase === 'proc' && procs.push('proc'));
    run(fx, 0.5);
    expect(procs).toEqual([]);
    fx.status(unit, 'status/burn' as never, { seconds: 2 });
    fx.update(DT);
    expect(procs).toEqual(['proc']);
    expect(lives(fx)).toHaveLength(1);
  });

  it('the target removed from the scene → ended, no throw', () => {
    const { fx, scene } = setup();
    const unit = new THREE.Object3D();
    scene.add(unit);
    const s = fx.status(unit, 'status/burn' as never, { seconds: 5 });
    run(fx, 0.5);
    scene.remove(unit);
    expect(() => fx.update(DT)).not.toThrow();
    expect(s.remaining).toBe(0);
    expect(fxObjects(scene)).toHaveLength(0);
  });

  it('remove() ends the overlay through its outro', () => {
    const { fx, scene } = setup();
    const unit = new THREE.Object3D();
    scene.add(unit);
    const s = fx.status(unit, 'status/burn' as never, { seconds: 5 });
    run(fx, 0.5);
    s.remove();
    s.remove();
    expect(s.remaining).toBe(0);
    run(fx, 1);
    expect(fxObjects(scene)).toHaveLength(0);
  });

  it('the overlay follows the unit', () => {
    const { fx, scene } = setup();
    const unit = new THREE.Object3D();
    scene.add(unit);
    fx.status(unit, 'status/burn' as never, { seconds: 5 });
    run(fx, 0.3);
    unit.position.set(4, 0, 0);
    fx.update(DT);
    const overlay = scene.children.find((c) => c.name === 'fx:status/burn')!;
    expect(overlay.getObjectByName('anchor:source')!.position.x).toBeCloseTo(4, 6);
  });
});

describe('fx.loop', () => {
  it('restarts just the proc phase and leaves the next owner of a pooled instance alone', () => {
    const { fx, scene } = setup({ 'shield/dome/toon': { ...loopFx(), id: 'shield/dome' } });
    const loop = fx.loop('shield/dome', POS);
    run(fx, 0.5);
    const inst = lives(fx)[0]!.inst;
    const phases: string[] = [];
    inst.on('phase', (e) => {
      if (e.kind === 'phase') phases.push(e.phase);
    });
    for (let hit = 0; hit < 2; hit++) {
      loop.proc();
      fx.update(DT);
    }
    expect(phases).toEqual(['proc', 'proc']);
    expect(fxObjects(scene)).toHaveLength(1);
    expect(lives(fx)[0]!.inst).toBe(inst);
    loop.stop();
    loop.proc();
    run(fx, 1);
    expect(phases).toEqual(['proc', 'proc', 'outro']);
    expect(loop.done).toBe(true);

    const replacement = fx.loop('shield/dome', POS);
    run(fx, 0.5);
    expect(lives(fx)[0]!.inst).toBe(inst);
    const hits: string[] = [];
    inst.on('phase', (e) => {
      if (e.kind === 'phase' && e.phase === 'proc') hits.push(e.phase);
    });
    loop.proc();
    fx.update(DT);
    expect(hits).toHaveLength(0);
    replacement.proc();
    fx.update(DT);
    expect(hits).toEqual(['proc']);
    fx.dispose();
    expect(() => replacement.proc()).not.toThrow();
  });

  it('ignores proc on a plain loop', () => {
    const effect = loopFx();
    effect.id = 'aura/wings';
    effect.taxonomy.lifecycle = 'loop';
    effect.phases = effect.phases.filter((p) => p.name !== 'proc');
    const { fx } = setup({ 'aura/wings/toon': effect });
    const loop = fx.loop('aura/wings', POS);
    run(fx, 0.5);
    const phases: string[] = [];
    lives(fx)[0]!.inst.on('phase', (e) => {
      if (e.kind === 'phase') phases.push(e.phase);
    });
    loop.proc();
    fx.update(DT);
    expect(phases).toEqual([]);
    expect(loop.done).toBe(false);
    fx.dispose();
  });

  it('lasts until stop(); stop twice is a no-op', () => {
    const { fx, scene } = setup();
    const l = fx.loop('status/burn' as never, [0, 0, 0]);
    run(fx, 3);
    expect(l.done).toBe(false);
    l.stop();
    l.stop();
    run(fx, 1);
    expect(l.done).toBe(true);
    expect(fxObjects(scene)).toHaveLength(0);
    expect(() => l.stop()).not.toThrow();
  });
});

describe('feel', () => {
  const feel = (): Fxir => variant({ id: 'projectile/orb', feel: { hitstop: { seconds: 0.05 }, shake: [{ phase: 'impact', amplitude: 0.3, frequency: 20, seconds: 0.4 }] } });

  it('onHitstop receives feel.hitstop.seconds at hit', () => {
    const { fx } = setup({ 'projectile/orb/toon': feel() });
    const got: number[] = [];
    fx.onHitstop = (s) => got.push(s);
    fx.play('projectile/orb' as never, { at: POS });
    run(fx, 3);
    expect(got).toEqual([0.05]);
  });

  it('shake moves shakeCamera only while a shake runs and restores it', () => {
    const { fx, camera } = setup({ 'projectile/orb/toon': feel() });
    fx.shakeCamera = camera;
    fx.play('projectile/orb' as never, { at: POS });
    const moved: boolean[] = [];
    for (let i = 0; i < 180; i++) {
      fx.update(DT);
      moved.push(camera.position.distanceTo(new THREE.Vector3(0, 0, 5)) > 1e-9);
    }
    const first = moved.indexOf(true);
    const last = moved.lastIndexOf(true);
    expect(first).toBeGreaterThanOrEqual(65); // impact starts at 1.1 s
    expect(last - first).toBeLessThanOrEqual(25); // 0.4 s
    expect(moved.slice(first, last).filter(Boolean).length).toBeGreaterThan(10);
    expect(camera.position.toArray()).toEqual([0, 0, 5]);
  });

  it('no shakeCamera → nothing moves', () => {
    const { fx, camera } = setup({ 'projectile/orb/toon': feel() });
    fx.play('projectile/orb' as never, { at: POS });
    run(fx, 3);
    expect(camera.position.toArray()).toEqual([0, 0, 5]);
  });
});

describe('renderers', () => {
  it('createFx works with WebGLRenderer and with WebGPURenderer', () => {
    for (const renderer of [webgl, webgpu]) {
      const scene = new THREE.Scene();
      const registry = createRegistry({ 'projectile/orb/toon': variant({ id: 'projectile/orb' }) });
      const fx = createFx({ scene, renderer, registry });
      let hits = 0;
      fx.play('projectile/orb' as never, { at: POS }).onHit(() => hits++);
      run(fx, 3);
      expect(hits).toBe(1);
    }
  });

  it('an unknown renderer is an error', () => {
    expect(() => createFx({ scene: new THREE.Scene(), renderer: {} as never })).toThrow('unknown renderer');
  });
});

describe('default registry and styles', () => {
  it('plays the shipped orb', () => {
    const scene = new THREE.Scene();
    const fx = createFx({ scene, renderer: webgl });
    expect(effectIds).toContain('projectile/orb');
    let hits = 0;
    fx.play('projectile/orb:fire', { from: [-2, 1, 0], to: [2, 1, 0] }).onHit(() => hits++);
    run(fx, 3);
    expect(hits).toBe(1);
  });

  it('registry default style: toon, else realistic, else the alphabetically first (per id)', () => {
    const toon = variant({ id: 'projectile/orb', style: 'toon' });
    const real = variant({ id: 'projectile/orb', style: 'realistic' });
    const anime = variant({ id: 'projectile/orb', style: 'anime' });
    const keyOf = (fxs: Record<string, Fxir>) => {
      const registry = createRegistry(fxs);
      return registry.defaultStyle('projectile/orb');
    };
    expect(keyOf({ 'projectile/orb/realistic': real, 'projectile/orb/toon': toon })).toBe('toon');
    expect(keyOf({ 'projectile/orb/realistic': real, 'projectile/orb/anime': anime })).toBe('realistic');
    expect(keyOf({ 'projectile/orb/sci_fi_holo': anime, 'projectile/orb/anime': anime })).toBe('anime');
    expect(createRegistry({}).defaultStyle('projectile/orb')).toBeUndefined();
  });

  it('play({ style }) picks that style; the pool key carries it', () => {
    const { fx } = setup({
      'projectile/orb/realistic': variant({ id: 'projectile/orb', style: 'realistic' }),
      'projectile/orb/anime': variant({ id: 'projectile/orb', style: 'anime' }),
    });
    fx.play('projectile/orb', { at: POS });
    fx.play('projectile/orb', { at: POS, style: 'anime' as never });
    fx.play('projectile/orb', { at: POS, style: 'realistic' });
    const keys = lives(fx).map((l) => (l as unknown as { key: string }).key);
    expect(keys).toEqual(['projectile/orb/toon/fire', 'projectile/orb/anime/fire', 'projectile/orb/realistic/fire']);
  });

  it('an unknown style names the available styles of that id', () => {
    const { fx } = setup({ 'projectile/orb/realistic': variant({ id: 'projectile/orb', style: 'realistic' }) });
    expect(() => fx.play('projectile/orb', { at: POS, style: 'realistc' as never })).toThrow(
      'unknown style "realistc". Did you mean "realistic"?',
    );
    expect(() => fx.play('projectile/orb', { at: POS, style: 'zzzzzzzzzz' as never })).toThrow(/Known: realistic, toon/);
  });

  it('createFx({ style }) sets the default style', () => {
    const real = variant({ id: 'projectile/orb', style: 'realistic' });
    const { fx } = setup({ 'projectile/orb/realistic': real }, { style: 'realistic' });
    expect(() => fx.play('projectile/orb' as never, { at: POS })).not.toThrow();
    expect(() => fx.play('status/burn' as never, { at: POS })).toThrow('unknown style "realistic"');
  });
});
