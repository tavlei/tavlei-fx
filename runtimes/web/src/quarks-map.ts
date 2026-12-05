import * as THREE from 'three';
import {
  ApplyForce,
  Bezier,
  ColorOverLife,
  ConeEmitter,
  ConstantColor,
  ConstantValue,
  Gradient as QGradient,
  PiecewiseBezier,
  PointEmitter,
  RenderMode,
  SizeOverLife,
  Vector3 as QVector3,
  Vector4 as QVector4,
  type Behavior,
  type EmitterShape,
  type ParticleSystemParameters,
} from 'three.quarks';
import type { Curve, Emitter, Gradient, MaterialStack } from '@tavlei-fx/spec';
import { planMaterial } from '@tavlei-fx/compiler';
import { textureFor, type TextureSet } from './textures';
import { materialFor, type MaterialKind } from './material';
import { toValue } from './modules/values';
import { applyTextureSheet } from './modules/texture-sheet';
import { noiseBehavior } from './modules/noise';
import { collisionBehavior } from './modules/collision';
import { applyTrail } from './modules/trail';
import { applyMesh } from './modules/mesh';
import { AreaCircleEmitter, VolumeSphereEmitter } from './modules/shapes';

export { toValue };

export type QuarksSystemParams = ParticleSystemParameters;

const DEG = Math.PI / 180;
/** Guess (not set by the owner): FXIR `gravity` is a downward acceleration in m/s². */
const GRAVITY_DIR = new QVector3(0, -1, 0);

/** sRGB hex to linear RGB through three's colour management. */
function linear(hex: string): QVector3 {
  const c = new THREE.Color(hex);
  return new QVector3(c.r, c.g, c.b);
}

/** Gap that replaces a zero-width segment between two keys at one t (a hard band edge). */
const EDGE = 1e-5;

export function toColorOverLife(g: Gradient): ColorOverLife {
  const keys = (g.length > 0 && g[0]!.t > 0 ? [{ ...g[0]!, t: 0 }, ...g] : g).map((k) => ({ ...k }));
  // three.quarks lerps over a zero-width segment as 0/0 and returns NaN exactly at a hard band edge (a transparent
  // black quad in the render): pull the earlier key of each pair a hair back.
  for (let i = keys.length - 1; i > 0; i--) {
    if (keys[i - 1]!.t >= keys[i]!.t) keys[i - 1]!.t = Math.max(0, keys[i]!.t - EDGE);
  }
  return new ColorOverLife(
    new QGradient(
      keys.map((k) => [linear(k.color), k.t] as [QVector3, number]),
      keys.map((k) => [k.a, k.t] as [number, number]),
    ),
  );
}

/** Linear keys as piecewise beziers; holds the first value before key 0 and the last after the last key. */
export function toSizeOverLife(c: Curve): SizeOverLife {
  const line = (a: number, b: number) => new Bezier(a, a + (b - a) / 3, a + ((b - a) * 2) / 3, b);
  const segs: [Bezier, number][] = [];
  const first = c[0]!;
  if (first[0] > 0) segs.push([line(first[1], first[1]), 0]);
  // a step (two keys at one t) is no segment: quarks divides by the segment width, 0/0 = NaN size exactly at the step
  for (let i = 0; i < c.length - 1; i++) if (c[i + 1]![0] > c[i]![0]) segs.push([line(c[i]![1], c[i + 1]![1]), c[i]![0]]);
  const last = c[c.length - 1]!;
  if (last[0] < 1 || c.length === 1) segs.push([line(last[1], last[1]), last[0]]);
  return new SizeOverLife(new PiecewiseBezier(segs));
}

function toShape(em: Emitter): EmitterShape {
  const s = em.shape;
  switch (s.type) {
    case 'point':
      return new PointEmitter();
    case 'sphere':
      return new VolumeSphereEmitter({ radius: s.radius });
    case 'cone':
      return new ConeEmitter({ radius: s.radius, angle: s.angle * DEG });
    case 'circle':
      return new AreaCircleEmitter({ radius: s.radius });
  }
}

/**
 * Constant drift velocity over lifetime (FXIR `velocity`, m/s). The particle carries it as part of its velocity (so a
 * stretched sprite stretches along its drift, as in Unity's velocityOverLifetime); the position update is quarks' own.
 */
class DriftBehavior implements Behavior {
  type = 'TavleiDrift';
  constructor(private v: [number, number, number]) {}
  initialize(p: { velocity: QVector3 }): void {
    p.velocity.x += this.v[0];
    p.velocity.y += this.v[1];
    p.velocity.z += this.v[2];
  }
  update(): void {}
  frameUpdate(): void {}
  toJSON() {
    return { type: this.type, v: this.v };
  }
  clone(): Behavior {
    return new DriftBehavior(this.v);
  }
  reset(): void {}
}

const RENDER_MODES = {
  billboard: RenderMode.BillBoard,
  stretched: RenderMode.StretchedBillBoard,
  horizontal: RenderMode.HorizontalBillBoard,
  mesh: RenderMode.Mesh, // geometry from modules/mesh.ts
} as const;

/**
 * Options the instance passes in: a `{ file }` mesh hands its geometry over once fetched; `kind` is the renderer's
 * material path ('glsl' default, 'tsl'); `materials` are the effect's material stacks (`fx.materials`), `elementRamp`
 * the element's 5-stop ramp (for `ramp.gradient: 'element'`).
 */
export type QuarksMapOptions = {
  onMeshFile?: (g: THREE.BufferGeometry) => void;
  kind?: MaterialKind;
  materials?: Record<string, MaterialStack>;
  elementRamp?: string[] | null;
};

/** FXIR `render.cull` → three side: the faces that are drawn. Absent = 'back' (front faces only). */
const MESH_SIDE = { back: THREE.FrontSide, none: THREE.DoubleSide, front: THREE.BackSide } as const;

const warned = new Set<string>();

/**
 * The emitter's source material. Billboards and meshes go through the uber material (GLSL or TSL by `kind`): the
 * plan of `render.material`, or no keywords (the stage 0 look: vertex colour × texture). Trails keep quarks' own trail
 * material (the hooks do not cover ribbons yet); a material on a trail emitter is skipped with one warning.
 */
function sourceMaterial(em: Emitter, textures: TextureSet, o: QuarksMapOptions): THREE.Material {
  const r = em.render;
  const map = textureFor(r.texture, textures);
  if (em.trail) {
    if (r.material && !warned.has(em.id)) {
      warned.add(em.id);
      console.warn(`tavlei-fx: material "${r.material}" on trail emitter "${em.id}" is not applied yet; the trail draws vertex colour × texture.
` +
        'Move the material to a billboard or mesh emitter, or drop it.');
    }
    return new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: r.blend === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
  }
  const stack = r.material ? o.materials?.[r.material] : undefined;
  if (r.material && !stack) throw new Error(`unknown material "${r.material}" on emitter "${em.id}"
Define it under "materials" in the effect`);
  const m = materialFor(planMaterial(stack, o.elementRamp ?? [], r.blend), map, o.kind ?? 'glsl');
  if (r.mode === 'mesh') m.side = MESH_SIDE[r.cull ?? 'back']; // quarks copies it to the batch (and batches by it)
  return m;
}

/**
 * Pure mapping of one FXIR emitter (with the gradient chosen for the element) to quarks parameters. Behaviour order:
 * colour, size, forces (gravity, drift), noise, collision (needs the final velocity), then module extras (frames,
 * trail shape).
 */
export function toQuarksConfig(em: Emitter, gradient: Gradient, textures: TextureSet, o: QuarksMapOptions = {}): QuarksSystemParams {
  const r = em.render;
  const material = sourceMaterial(em, textures, o);
  const behaviors: Behavior[] = [toColorOverLife(gradient)];
  if (em.sizeOverLifetime) behaviors.push(toSizeOverLife(em.sizeOverLifetime));
  if (em.gravity) behaviors.push(new ApplyForce(GRAVITY_DIR, new ConstantValue(em.gravity)));
  if (em.velocity) behaviors.push(new DriftBehavior(em.velocity));
  const noise = noiseBehavior(em);
  if (noise) behaviors.push(noise);
  const collision = collisionBehavior(em);
  if (collision) behaviors.push(collision);

  const params: QuarksSystemParams = {
    looping: em.loop,
    duration: 1, // set to the phase length by playFx
    shape: toShape(em),
    startLife: toValue(em.lifetime),
    startSpeed: toValue(em.speed),
    startSize: toValue(em.size),
    startColor: new ConstantColor(new QVector4(r.intensity, r.intensity, r.intensity, 1)),
    emissionOverTime: new ConstantValue(em.rate),
    emissionBursts: em.bursts.map((b) => ({
      time: b.time,
      count: new ConstantValue(b.count),
      cycle: 1,
      interval: 0.01,
      probability: 1,
    })),
    worldSpace: em.space === 'world',
    behaviors,
    material,
    renderMode: RENDER_MODES[r.mode],
  };
  // FXIR rotation is in degrees, quarks wants radians (stage 0 passed degrees; no stage 0 effect sets rotation).
  if (em.rotation !== undefined) params.startRotation = toValue(em.rotation, DEG);
  // FXIR length = size + speed * stretch; needs the vertex patch in quarks-patch.ts (quarks multiplies both by size).
  // FXIR layer order (semantics/render.ts drawSequence): the batch renderOrder, times 2 so a refraction batch draws
  // right after its own order (+1, material-hook.ts). quarks batches by renderOrder, so another order is another batch.
  if (r.order) params.renderOrder = 2 * r.order;
  if (r.mode === 'stretched') params.rendererEmitterSettings = { speedFactor: r.stretch ?? 0, lengthFactor: 1 };

  // FXIR v1 modules (runtimes/web/src/modules)
  applyTextureSheet(params, em);
  applyMesh(params, em, o.onMeshFile);
  applyTrail(params, em); // a trail emitter draws as a ribbon (overrides the render mode)
  return params;
}
