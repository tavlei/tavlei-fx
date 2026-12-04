import * as THREE from 'three';
import {
  ApplyForce,
  Bezier,
  CircleEmitter,
  ColorOverLife,
  ConeEmitter,
  ConstantColor,
  ConstantValue,
  Gradient as QGradient,
  IntervalValue,
  PiecewiseBezier,
  PointEmitter,
  RenderMode,
  SizeOverLife,
  SphereEmitter,
  Vector3 as QVector3,
  Vector4 as QVector4,
  type Behavior,
  type EmitterShape,
  type ParticleSystemParameters,
  type ValueGenerator,
} from 'three.quarks';
import type { Curve, Emitter, Gradient, Range } from '@tavlei-fx/spec';
import type { TextureSet } from './textures';

export type QuarksSystemParams = ParticleSystemParameters;

const DEG = Math.PI / 180;
/** Guess (not set by the owner): FXIR `gravity` is a downward acceleration in m/s². */
const GRAVITY_DIR = new QVector3(0, -1, 0);

export function toValue(r: Range): ValueGenerator {
  return typeof r === 'number' ? new ConstantValue(r) : new IntervalValue(r[0], r[1]);
}

/** sRGB hex to linear RGB through three's colour management. */
function linear(hex: string): QVector3 {
  const c = new THREE.Color(hex);
  return new QVector3(c.r, c.g, c.b);
}

export function toColorOverLife(g: Gradient): ColorOverLife {
  const keys = g.length > 0 && g[0]!.t > 0 ? [{ ...g[0]!, t: 0 }, ...g] : g;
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
  for (let i = 0; i < c.length - 1; i++) segs.push([line(c[i]![1], c[i + 1]![1]), c[i]![0]]);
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
      return new SphereEmitter({ radius: s.radius });
    case 'cone':
      return new ConeEmitter({ radius: s.radius, angle: s.angle * DEG });
    case 'circle':
      return new CircleEmitter({ radius: s.radius });
  }
}

/** Constant drift velocity over lifetime (FXIR `velocity`, m/s). */
class DriftBehavior implements Behavior {
  type = 'TavleiDrift';
  constructor(private v: [number, number, number]) {}
  initialize(): void {}
  update(p: { position: QVector3 }, dt: number): void {
    p.position.x += this.v[0] * dt;
    p.position.y += this.v[1] * dt;
    p.position.z += this.v[2] * dt;
  }
  frameUpdate(): void {}
  toJSON() {
    return { type: this.type, v: this.v };
  }
  clone(): Behavior {
    return new DriftBehavior(this.v);
  }
  reset(): void {}
}

/** Pure mapping of one FXIR emitter (with the gradient chosen for the element) to quarks parameters. */
export function toQuarksConfig(em: Emitter, gradient: Gradient, textures: TextureSet): QuarksSystemParams {
  const r = em.render;
  // FXIR v1 adds spark/noise and { file } textures; the web runtime maps them in T8.
  const map = typeof r.texture === 'string' && r.texture in textures ? textures[r.texture as keyof TextureSet] : undefined;
  if (!map) throw new Error(`emitter "${em.id}": texture ${JSON.stringify(r.texture)} is not supported by this runtime yet`);
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: r.blend === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const behaviors: Behavior[] = [toColorOverLife(gradient)];
  if (em.sizeOverLifetime) behaviors.push(toSizeOverLife(em.sizeOverLifetime));
  if (em.gravity) behaviors.push(new ApplyForce(GRAVITY_DIR, new ConstantValue(em.gravity)));
  if (em.velocity) behaviors.push(new DriftBehavior(em.velocity));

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
    renderMode: r.mode === 'stretched' ? RenderMode.StretchedBillBoard : RenderMode.BillBoard,
  };
  if (em.rotation !== undefined) params.startRotation = toValue(em.rotation);
  // FXIR length = size + speed * stretch; needs the vertex patch in quarks-patch.ts (quarks multiplies both by size).
  if (r.mode === 'stretched') params.rendererEmitterSettings = { speedFactor: r.stretch ?? 0, lengthFactor: 1 };
  return params;
}

