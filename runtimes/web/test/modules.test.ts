// FXIR v1 modules on the web runtime (S1 T8). Node only, no GL context: checks the quarks objects each module builds
// and the lifecycle, homing and tint behaviour of playFx.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  EmitSubParticleSystem,
  EulerGenerator,
  FrameOverLife,
  Noise,
  ParticleSystem,
  RenderMode,
  SubParticleEmitMode,
  TrailParticle,
} from 'three.quarks';
import { proceduralMesh, proceduralTexture, type Emitter, type FxEvent, type Fxir, type Vec3 } from '@tavlei-fx/spec';
import { playFx, type FxInstance } from '../src/effect';
import { toQuarksConfig } from '../src/quarks-map';
import { materialTexture } from '../src/material';
import { getTextures, assetUrl } from '../src/textures';
import { SheetFrames } from '../src/modules/texture-sheet';
import { GroundCollision } from '../src/modules/collision';
import { TrailShape } from '../src/modules/trail';
import orbVector from '../../../spec/test-vectors/semantics-effect.json';
import { effects } from '../src/generated/effects';

const DT = 1 / 60;
const orb = () => structuredClone(orbVector) as unknown as Fxir;
const realOrb = () => structuredClone(effects['projectile/orb/toon']) as unknown as Fxir;
const base = orb().emitters[0]!;
const textures = getTextures();
const em = (over: Partial<Emitter> = {}, render: Partial<Emitter['render']> = {}): Emitter => ({
  ...structuredClone(base),
  ...over,
  render: { ...base.render, ...render },
});
const cfg = (e: Emitter) => toQuarksConfig(e, e.colorOverLifetime, textures);
const systems = (inst: FxInstance) => (inst as unknown as { systems: ParticleSystem[] }).systems;
const inScene = (inst: FxInstance) => {
  const scene = new THREE.Scene();
  scene.add(inst.object);
  return scene;
};
const run = (inst: FxInstance, steps: number) => {
  const out: FxEvent[] = [];
  for (let i = 0; i < steps; i++) out.push(...inst.step(DT));
  return out;
};
/** A one-emitter effect: the given emitter emits in one phase 0..duration at the source anchor. */
function single(e: Emitter, duration = 2): Fxir {
  const fx = orb();
  fx.duration = duration;
  fx.phases = [{ name: 'impact', start: 0, end: duration }];
  fx.motion = { kind: 'none' };
  fx.emitters = [{ ...e, phase: 'impact', anchor: 'source' }];
  fx.elements = { fire: { gradients: {} } };
  return fx;
}

describe('modules: quarks objects', () => {
  it('textureSheet 8×8 lifetime → FrameOverLife over 64 frames', () => {
    const c = cfg(em({ textureSheet: { cols: 8, rows: 8, mode: 'lifetime' } }));
    expect(c.uTileCount).toBe(8);
    expect(c.vTileCount).toBe(8);
    const b = c.behaviors!.find((x) => x instanceof FrameOverLife) as SheetFrames;
    expect(b).toBeInstanceOf(SheetFrames);
    expect(b.frames).toBe(64);
    const p = { age: 0.5, life: 1, uvTile: 0, memory: [] } as never as { age: number; life: number; uvTile: number };
    b.initialize(p as never);
    b.update(p as never, DT);
    expect(p.uvTile).toBeCloseTo(32, 6);
    p.age = 0.999;
    b.update(p as never, DT);
    expect(p.uvTile).toBeLessThan(64);
  });

  it('textureSheet fps mode wraps at frames and honours startFrame and frames', () => {
    const b = cfg(em({ textureSheet: { cols: 4, rows: 4, frames: 10, mode: 'fps', fps: 20, startFrame: 3 } })).behaviors!.find(
      (x) => x instanceof SheetFrames,
    ) as SheetFrames;
    const p = { age: 0, life: 5, uvTile: 3, memory: [] } as { age: number; life: number; uvTile: number };
    b.initialize(p as never);
    p.age = 0.5; // 10 frames at 20 fps → back to the start frame
    b.update(p as never, DT);
    expect(p.uvTile).toBeCloseTo(3, 6);
    p.age = 0.25;
    b.update(p as never, DT);
    expect(p.uvTile).toBeCloseTo(8, 6);
  });

  it('no textureSheet → no frame behaviour and 1×1 tiles (stage 0 look)', () => {
    const c = cfg(base);
    expect(c.behaviors!.some((x) => x instanceof FrameOverLife)).toBe(false);
    expect(c.uTileCount).toBeUndefined();
  });

  it('noise → quarks Noise, strength → power, frequency kept', () => {
    const c = cfg(em({ noise: { strength: 0.7, frequency: 2.5, scrollSpeed: 0, octaves: 1 } }));
    const n = c.behaviors!.find((x) => x instanceof Noise) as Noise;
    expect(n).toBeDefined();
    expect((n.power as unknown as { value: number }).value).toBe(0.7);
    expect((n.frequency as unknown as { value: number }).value).toBe(2.5);
  });

  it('trail → RenderMode.Trail, trail length from lifetime ratio, width and colour over the trail', () => {
    const e = em(
      {
        lifetime: 1,
        trail: {
          lifetime: 0.5,
          width: [[0, 1], [1, 0]],
          colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#000000', a: 0 }],
          minVertexDistance: 0,
        },
      },
      {},
    );
    const c = cfg(e);
    expect(c.renderMode).toBe(RenderMode.Trail);
    const shape = c.behaviors!.find((x) => x instanceof TrailShape) as TrailShape;
    expect(shape).toBeDefined();
    const p = new TrailParticle();
    p.life = 1;
    p.size.set(0.4, 0.4, 0.4);
    p.color.set(1, 1, 1, 1);
    shape.initialize(p as never);
    expect(p.length).toBe(30); // 0.5 × 1 s at 60 records per second
    for (let i = 0; i < 30; i++) p.update();
    shape.update(p as never);
    const recs = [...p.previous.values()];
    // oldest record = tail (u = 1): width 0 and colour 0; newest = head (u = 0): full width
    expect(recs).toHaveLength(30);
    expect(recs[0]!.size).toBeCloseTo(0, 6);
    expect(recs[recs.length - 1]!.size).toBeCloseTo(0.4, 6);
    expect(recs[0]!.color.w).toBeLessThan(0.05);
  });

  it('trail on a local emitter records world positions (follows its anchor); on a world emitter it stays as it was', () => {
    const trail = { lifetime: 0.5, width: [[0, 1]] as [number, number][], colorOverTrail: base.colorOverLifetime, minVertexDistance: 0 };
    const local = cfg(em({ space: 'local', trail }));
    expect(local.worldSpace).toBe(true);
    expect((local.rendererEmitterSettings as { followLocalOrigin: boolean }).followLocalOrigin).toBe(true);
    const world = cfg(em({ space: 'world', trail }));
    expect(world.worldSpace).toBe(true);
    expect((world.rendererEmitterSettings as { followLocalOrigin: boolean }).followLocalOrigin).toBe(false);
    expect(cfg(em({ space: 'local' })).worldSpace).toBe(false); // no trail: local stays local
  });

  it('render horizontal → HorizontalBillBoard; billboard stays BillBoard', () => {
    expect(cfg(em({}, { mode: 'horizontal' })).renderMode).toBe(RenderMode.HorizontalBillBoard);
    expect(cfg(base).renderMode).toBe(RenderMode.BillBoard);
  });

  it('mesh → RenderMode.Mesh with proceduralMesh geometry; rotation3d → Euler start rotation in radians', () => {
    const mesh = { procedural: 'ring', inner: 0.5, outer: 1, segments: 16 } as const;
    const c = cfg(em({ rotation3d: [90, [0, 0], 0] }, { mode: 'mesh', mesh }));
    expect(c.renderMode).toBe(RenderMode.Mesh);
    const g = c.instancingGeometry as THREE.BufferGeometry;
    expect(g.getAttribute('position').count).toBe(proceduralMesh(mesh).positions.length / 3);
    expect(g.getIndex()!.count).toBe(proceduralMesh(mesh).indices.length);
    expect(g.hasAttribute('normal') && g.hasAttribute('uv')).toBe(true);
    expect(c.startRotation).toBeInstanceOf(EulerGenerator);
    expect((c.startRotation as unknown as { angleX: { value: number } }).angleX.value).toBeCloseTo(Math.PI / 2, 9);
  });

  it('collision adds a ground behaviour after the forces', () => {
    const c = cfg(em({ gravity: 9.8, collision: { plane: 'ground', bounce: 0.5, dampen: 0, lifetimeLoss: 0 } }));
    expect(c.behaviors!.at(-1)).toBeInstanceOf(GroundCollision);
    expect(cfg(base).behaviors!.some((x) => x instanceof GroundCollision)).toBe(false);
  });
});

describe('modules: textures', () => {
  it('spark and noise are procedural; noise tiles (repeat wrap)', () => {
    expect(textures.spark.image.width).toBe(64);
    expect(textures.noise.wrapS).toBe(THREE.RepeatWrapping);
    expect(textures.spark).toBe(getTextures().spark);
    const c = cfg(em({}, { texture: 'spark' }));
    expect(materialTexture(c.material as THREE.Material)).toBe(textures.spark);
  });

  it('procedural textures put the top row (y down) at v = 1, as file textures and Unity do', () => {
    // WebGL uploads data row 0 at v = 0. Parity batch 2: the rows went in top first, so every procedural texture was
    // upside down against Unity (beam guide ray noise, slash streaks).
    const alpha = proceduralTexture('noise', 64);
    const data = textures.noise.image.data as Uint8Array;
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) expect(data[((63 - y) * 64 + x) * 4 + 3], `${x},${y}`).toBe(alpha[y * 64 + x]);
    expect(textures.noise.flipY).toBe(false);
  });

  it('{ file } textures load from runtimes/web/assets', () => {
    expect(assetUrl('textures/smoke/puff.png')).toMatch(/\/runtimes\/web\/assets\/textures\/smoke\/puff\.png$/);
    const c = cfg(em({}, { texture: { file: 'textures/smoke/puff.png' } }));
    const map = materialTexture(c.material as THREE.Material)!;
    expect(map.userData.url).toBe(assetUrl('textures/smoke/puff.png'));
    expect(map).toBe(materialTexture(cfg(em({}, { texture: { file: 'textures/smoke/puff.png' } })).material as THREE.Material));
  });
});

describe('modules: in a running effect', () => {
  it('collision bounce: particle dropped from y=1 with bounce 0.5 has y ≥ 0 at every step and a positive vy after contact', () => {
    const fx = single(
      em({
        lifetime: 3, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
        gravity: 9.8, collision: { plane: 'ground', bounce: 0.5, dampen: 0, lifetimeLoss: 0 },
      }),
      3,
    );
    const inst = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0] });
    inScene(inst);
    let contact = false;
    let upAfter = false;
    let minY = Infinity;
    for (let i = 0; i < 120; i++) {
      inst.step(DT);
      const p = systems(inst)[0]!.particles[0];
      if (!p) continue;
      minY = Math.min(minY, p.position.y);
      if (p.position.y < 0.01) contact = true;
      if (contact && p.velocity.y > 0) upAfter = true;
    }
    expect(contact).toBe(true);
    expect(minY).toBeGreaterThanOrEqual(0);
    expect(upAfter).toBe(true);
  });

  it('collision: bounce 0.5 keeps half the normal speed, dampen and lifetimeLoss scale speed and life', () => {
    const b = new GroundCollision({ plane: 'ground', bounce: 0.5, dampen: 0.2, lifetimeLoss: 0.25 });
    const p = {
      position: new THREE.Vector3(0, 0.01, 0), velocity: new THREE.Vector3(1, -2, 0), speedModifier: 1, life: 2, age: 0,
    };
    b.initialize(p as never, { worldSpace: true } as never);
    b.update(p as never, 0.1);
    expect(p.velocity.y).toBeCloseTo(2 * 0.5 * 0.8, 9);
    expect(p.velocity.x).toBeCloseTo(0.8, 9);
    expect(p.life).toBeCloseTo(1.5, 9);
    // no contact: unchanged
    p.position.set(0, 5, 0);
    p.velocity.set(0, -1, 0);
    b.update(p as never, 0.1);
    expect(p.velocity.y).toBe(-1);
  });

  it('subEmitters: death trigger → EmitSubParticleSystem; the sub system emits only through its parent', () => {
    const fx = single(
      em({ id: 'parent', lifetime: 0.1, rate: 0, bursts: [{ time: 0, count: 3 }], subEmitters: [{ trigger: 'death', emitter: 'pop' }] }),
    );
    fx.emitters.push(em({ id: 'pop', sub: true, phase: undefined, lifetime: 0.5, rate: 0, bursts: [{ time: 0, count: 4 }] }));
    const inst = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0] });
    inScene(inst);
    const [parent, pop] = systems(inst);
    const b = parent!.behaviors.find((x) => x instanceof EmitSubParticleSystem) as EmitSubParticleSystem;
    expect(b.mode).toBe(SubParticleEmitMode.Death);
    expect(b.subParticleSystem).toBe(pop!.emitter);
    run(inst, 3);
    expect(pop!.particleNum).toBe(0); // parents alive
    run(inst, 10);
    expect(pop!.onlyUsedByOther).toBe(true);
    expect(pop!.particleNum).toBe(12);
  });

  it('subEmitters: birth trigger maps to SubParticleEmitMode.Birth', () => {
    const fx = single(em({ id: 'parent', subEmitters: [{ trigger: 'birth', emitter: 'pop' }] }));
    fx.emitters.push(em({ id: 'pop', sub: true, phase: undefined }));
    const b = systems(playFx(fx, { from: [0, 0, 0], to: [0, 0, 0] }))[0]!.behaviors.find(
      (x) => x instanceof EmitSubParticleSystem,
    ) as EmitSubParticleSystem;
    expect(b.mode).toBe(SubParticleEmitMode.Birth);
  });

  it('aim yaws the emitter so its local +X points from `from` toward `to`', () => {
    const fx = single(em({ aim: true }));
    const inst = playFx(fx, { from: [1, 0, 1], to: [1, 0, -3] });
    inst.step(DT);
    const sys = systems(inst)[0]!;
    sys.emitter.updateMatrixWorld(true);
    const x = new THREE.Vector3(1, 0, 0).transformDirection(sys.emitter.matrixWorld);
    expect(x.x).toBeCloseTo(0, 6);
    expect(x.z).toBeCloseTo(-1, 6);
    // without aim the emitter is not rotated
    const plain = playFx(single(em()), { from: [1, 0, 1], to: [1, 0, -3] });
    plain.step(DT);
    expect(systems(plain)[0]!.emitter.rotation.y).toBe(0);
  });

  it('lights: PointLights on their anchor, intensity from the curve over their phase, element colour', () => {
    const fx = orb();
    fx.lights = [
      { id: 'flash', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 0], [0.5, 4], [1, 0]], range: 3 },
      { id: 'glow', anchor: 'projectile', phase: 'travel', color: '#ff0000', intensity: [[0, 2]], range: 2 },
    ];
    const inst = playFx(fx, { from: [-2, 1, 0], to: [2, 1, 0] });
    const [flash, glow] = inst.lights();
    expect(flash!.parent!.name).toBe('anchor:target');
    expect(glow!.parent!.name).toBe('anchor:projectile');
    expect(flash!.distance).toBe(3);
    expect(glow!.color.getHex()).toBe(0xff0000);
    expect(flash!.intensity).toBe(0);
    run(inst, 75); // t = 1.25: half way through impact (1.1–1.4)
    expect(flash!.intensity).toBeCloseTo(4, 1);
    expect(glow!.intensity).toBe(0); // travel is over
    expect(flash!.color.getHex()).not.toBe(0xffffff);
    expect(playFx(orb(), { from: [0, 0, 0], to: [1, 0, 0] }).lights()).toEqual([]);
  });
});

/** intro 0–0.3, loop 0.3–1.3, outro 1.3–1.8; one emitter per phase. */
function loopFx(): Fxir {
  const fx = orb();
  fx.taxonomy.lifecycle = 'loop';
  fx.duration = 1.8;
  fx.motion = { kind: 'none' };
  fx.phases = [
    { name: 'intro', start: 0, end: 0.3 },
    { name: 'loop', start: 0.3, end: 1.3 },
    { name: 'outro', start: 1.3, end: 1.8 },
  ];
  fx.emitters = (['intro', 'loop', 'outro'] as const).map((phase) => ({ ...em({ id: phase, anchor: 'source' }), phase }));
  fx.elements = { fire: { gradients: {} } };
  return fx;
}

describe('lifecycle', () => {
  it('loop effect: stop() → outro emitters active, done after outro', () => {
    const inst = playFx(loopFx(), { from: [0, 0, 0], to: [0, 0, 0] });
    inScene(inst);
    const ev = run(inst, 150); // 2.5 s: wraps the loop, never done
    expect(ev.filter((e) => e.kind === 'phase' && e.phase === 'loop').length).toBeGreaterThanOrEqual(2);
    expect(inst.done).toBe(false);
    const [intro, loop, outro] = systems(inst);
    expect(loop!.onlyUsedByOther).toBe(false);
    inst.stop();
    const after = inst.step(DT);
    expect(after[0]).toEqual({ kind: 'phase', phase: 'outro' });
    expect(outro!.onlyUsedByOther).toBe(false);
    expect(loop!.onlyUsedByOther).toBe(true);
    expect(intro!.onlyUsedByOther).toBe(true);
    const rest = run(inst, 29); // outro is 0.5 s = 30 steps
    expect(rest.filter((e) => e.kind === 'done')).toHaveLength(1);
    expect(inst.done).toBe(true);
    inst.stop(); // twice: no-op
    expect(inst.step(DT)).toEqual([]);
  });

  it('one_shot: stop() and proc() are no-ops', () => {
    const inst = playFx(orb(), { from: [0, 0, 0], to: [1, 0, 0] });
    inst.stop();
    inst.proc();
    expect(inst.step(DT)).toEqual([{ kind: 'phase', phase: 'anticipation' }]);
  });

  it('compound: proc() restarts proc emitters', () => {
    const fx = loopFx();
    fx.taxonomy.lifecycle = 'compound';
    fx.phases.push({ name: 'proc', start: 0, end: 0.4 });
    fx.emitters.push({ ...em({ id: 'burst', anchor: 'source', rate: 0, bursts: [{ time: 0, count: 5 }], lifetime: 2 }), phase: 'proc' });
    const inst = playFx(fx, { from: [0, 0, 0], to: [0, 0, 0] });
    inScene(inst);
    const burst = systems(inst)[3]!;
    const first = run(inst, 10);
    expect(first.some((e) => e.kind === 'phase' && e.phase === 'proc')).toBe(true);
    expect(burst.particleNum).toBe(5);
    run(inst, 20); // 0.5 s: proc over
    expect(burst.onlyUsedByOther).toBe(true);
    inst.proc();
    const ev = inst.step(DT);
    expect(ev).toContainEqual({ kind: 'phase', phase: 'proc' });
    run(inst, 2);
    expect(burst.particleNum).toBe(10);
    // a proc while the proc phase is still active restarts it too
    inst.proc();
    run(inst, 3);
    expect(burst.particleNum).toBe(15);
  });
});

describe('homing and targets', () => {
  const homing = () => {
    const fx = orb();
    fx.motion = { kind: 'homing' };
    return fx;
  };

  it('homing to a moved Object3D ends at its new position', () => {
    const scene = new THREE.Scene();
    const target = new THREE.Object3D();
    target.position.set(2, 1, 0);
    scene.add(target);
    const inst = playFx(homing(), { from: [-2, 1, 0], to: target });
    scene.add(inst.object);
    const proj = inst.object.getObjectByName('anchor:projectile')!;
    run(inst, 40);
    target.position.set(2, 1, 2);
    run(inst, 27); // t = 1.1166: travel over (the anchor is placed at the step start, 1.1)
    expect(proj.position.toArray().map((v) => +v.toFixed(6))).toEqual([2, 1, 2]);
    expect(inst.object.getObjectByName('anchor:target')!.position.toArray()).toEqual([2, 1, 2]);
  });

  it('keeps the launch point when both actors move during a homing shot', () => {
    const scene = new THREE.Scene();
    const from = new THREE.Object3D(), to = new THREE.Object3D();
    from.position.set(-2, 1, 0);
    to.position.set(2, 1, 0);
    scene.add(from, to);
    const fx = homing();
    const inst = playFx(fx, { from, to });
    scene.add(inst.object);
    from.position.set(12, 4, -8);
    to.position.set(4, 1, 2);
    const travel = fx.phases.find((p) => p.name === 'travel')!;
    const mid = (travel.start + travel.end) / 2;
    run(inst, Math.floor(mid * 60));
    if (mid > inst.time) inst.step(mid - inst.time);
    inst.step(1 / 60);
    expect(inst.object.getObjectByName('anchor:source')!.position.toArray()).toEqual([-2, 1, 0]);
    const projectile = inst.object.getObjectByName('anchor:projectile')!;
    expect(projectile.position.x).toBeCloseTo(1, 6);
    expect(projectile.position.z).toBeCloseTo(1, 6);
    inst.dispose();
  });

  it('homing height lifts the projectile mid-flight like arc', () => {
    const fx = orb();
    fx.motion = { kind: 'homing', height: 1 };
    const inst = playFx(fx, { from: [-2, 1, 0], to: [2, 1, 0] });
    const proj = inst.object.getObjectByName('anchor:projectile')!;
    let peak = 0;
    for (let i = 0; i < 80; i++) { run(inst, 1); peak = Math.max(peak, proj.position.y); }
    expect(peak).toBeGreaterThan(1.9);
    expect(peak).toBeLessThan(2.05);
  });

  it('target removed mid-flight → hit fires once, last position used', () => {
    const scene = new THREE.Scene();
    const target = new THREE.Object3D();
    target.position.set(2, 1, 0);
    scene.add(target);
    const inst = playFx(homing(), { from: [-2, 1, 0], to: target });
    scene.add(inst.object);
    let hits = 0;
    inst.onHit(() => hits++);
    run(inst, 30);
    target.position.set(2, 1, 1);
    run(inst, 1); // live read: z = 1
    scene.remove(target);
    target.position.set(50, 50, 50); // moved after removal: ignored
    expect(() => run(inst, 100)).not.toThrow();
    expect(hits).toBe(1);
    const proj = inst.object.getObjectByName('anchor:projectile')!;
    expect(proj.position.toArray().map((v) => +v.toFixed(6))).toEqual([2, 1, 1]);
  });

  it('straight and arc freeze an Object3D target at play time', () => {
    const scene = new THREE.Scene();
    const target = new THREE.Object3D();
    target.position.set(2, 1, 0);
    scene.add(target);
    const inst = playFx(orb(), { from: [-2, 1, 0], to: target });
    scene.add(inst.object);
    target.position.set(5, 5, 5);
    run(inst, 70);
    expect(inst.object.getObjectByName('anchor:projectile')!.position.toArray().map((v) => +v.toFixed(6))).toEqual([2, 1, 0]);
  });
});

describe('elements and events', () => {
  it('element poison on the orb tints, no error', () => {
    const fx = realOrb();
    const inst = playFx(fx, { from: [-2, 1, 0], to: [2, 1, 0], element: 'poison' });
    inScene(inst);
    expect(() => run(inst, 70)).not.toThrow();
    const fire = playFx(fx, { from: [-2, 1, 0], to: [2, 1, 0], element: 'fire' });
    const col = (i: FxInstance) => {
      const sys = systems(i).find((s) => s.behaviors.length > 0)!;
      const c = sys.behaviors[0] as unknown as { color: { color: { keys: [{ x: number; y: number; z: number }, number][] } } };
      return c.color.color.keys.map(([v]) => [v.x, v.y, v.z]);
    };
    expect(col(inst)).not.toEqual(col(fire));
  });

  it('element "fyre" → Did you mean "fire"', () => {
    expect(() => playFx(realOrb(), { from: [0, 0, 0], to: [1, 0, 0], element: 'fyre' })).toThrow(
      'unknown element "fyre". Did you mean "fire"?',
    );
  });

  it('events order for the orb: phase anticipation, phase travel, phase impact, hit, phase linger, done', () => {
    const inst = playFx(realOrb(), { from: [-2, 1, 0], to: [2, 1, 0] });
    const seen: FxEvent[] = [];
    inst.on('phase', (e) => seen.push(e)).on('hit', (e) => seen.push(e)).on('done', (e) => seen.push(e));
    const ev = run(inst, 130);
    const expected: FxEvent[] = [
      { kind: 'phase', phase: 'anticipation' },
      { kind: 'phase', phase: 'travel' },
      { kind: 'phase', phase: 'impact' },
      { kind: 'hit' },
      { kind: 'phase', phase: 'linger' },
      { kind: 'done' },
    ];
    expect(ev).toEqual(expected);
    expect(seen).toEqual(expected);
  });

  it('Vec3 targets keep working and the instance time accumulates past the loop wrap', () => {
    const v: Vec3 = [0, 0, 0];
    const inst = playFx(loopFx(), { from: v, to: v });
    run(inst, 120);
    expect(inst.time).toBeCloseTo(2, 9);
  });
});

describe('render modes in a running effect', () => {
  it('trail, mesh, horizontal and sheet emitters build patched batches and step without errors', () => {
    const trail = {
      lifetime: 0.5, width: [[0, 1], [1, 0]] as [number, number][], minVertexDistance: 0,
      colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 0 }],
    };
    const fx = single(em({ id: 'trail', speed: 2, trail }));
    fx.emitters.push(
      { ...em({ id: 'mesh', rotation3d: [0, [0, 360], 0] }, { mode: 'mesh', mesh: { procedural: 'dome', radius: 1, segments: 8 } }), phase: 'impact', anchor: 'source' },
      { ...em({ id: 'flat' }, { mode: 'horizontal', texture: 'noise' }), phase: 'impact', anchor: 'source' },
      { ...em({ id: 'sheet', textureSheet: { cols: 2, rows: 2, mode: 'lifetime' } }, { texture: 'spark' }), phase: 'impact', anchor: 'source' },
    );
    for (const kind of ['glsl', 'tsl'] as const) {
      const inst = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0], kind });
      inScene(inst);
      expect(() => run(inst, 30), kind).not.toThrow();
      expect(systems(inst).map((s) => s.particleNum > 0), kind).toEqual([true, true, true, true]);
    }
  });
});
