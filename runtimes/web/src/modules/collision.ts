// FXIR `collision` (ground plane, world y = 0) as a quarks behaviour, with Unity's planes-collision formulas:
// on contact the velocity is reflected about the plane, its normal component scaled by `bounce`, the whole speed
// multiplied by (1 − dampen), and the particle's lifetime by (1 − lifetimeLoss).
// quarks runs behaviours before it integrates `position += velocity · dt · speedModifier`, so the contact test looks
// one step ahead; keep this behaviour after the forces (gravity, drift) in the list.
import type { Behavior, Particle } from 'three.quarks';
import type { Emitter } from '@tavlei-fx/spec';

export type Collision = NonNullable<Emitter['collision']>;
type V3 = { x: number; y: number; z: number };
type Sys = { worldSpace: boolean; emitter?: { matrixWorld: { elements: ArrayLike<number> } } };
type M = ArrayLike<number>;

const mulPoint = (m: M, v: V3): V3 => ({
  x: m[0]! * v.x + m[4]! * v.y + m[8]! * v.z + m[12]!,
  y: m[1]! * v.x + m[5]! * v.y + m[9]! * v.z + m[13]!,
  z: m[2]! * v.x + m[6]! * v.y + m[10]! * v.z + m[14]!,
});
const mulDir = (m: M, v: V3): V3 => ({
  x: m[0]! * v.x + m[4]! * v.y + m[8]! * v.z,
  y: m[1]! * v.x + m[5]! * v.y + m[9]! * v.z,
  z: m[2]! * v.x + m[6]! * v.y + m[10]! * v.z,
});

/** Inverse of an affine 4×4 (column-major), or null when singular. */
function invert(m: M): number[] | null {
  const [a, b, c, , d, e, f, , g, h, i, , x, y, z] = Array.from(m) as number[];
  const A = e! * i! - f! * h!, B = c! * h! - b! * i!, C = b! * f! - c! * e!;
  const det = a! * A + d! * B + g! * C;
  if (Math.abs(det) < 1e-12) return null;
  const r = [
    A, B, C, 0,
    f! * g! - d! * i!, a! * i! - c! * g!, c! * d! - a! * f!, 0,
    d! * h! - e! * g!, b! * g! - a! * h!, a! * e! - b! * d!, 0,
    0, 0, 0, 1,
  ].map((v) => v / det);
  const t = mulDir(r, { x: x!, y: y!, z: z! });
  r[12] = -t.x;
  r[13] = -t.y;
  r[14] = -t.z;
  r[15] = 1;
  return r;
}

export class GroundCollision implements Behavior {
  type = 'TavleiGroundCollision';
  private sys: Sys | null = null;
  constructor(readonly c: Collision) {}
  initialize(_p: Particle, sys?: unknown): void {
    this.sys = (sys as Sys) ?? null;
  }
  update(p: Particle, dt: number): void {
    // Local-space particles live in the emitter's frame (or the parent particle's, for sub emitters).
    const local = this.sys && !this.sys.worldSpace;
    const m = local ? ((p as Particle & { parentMatrix?: { elements: M } }).parentMatrix ?? this.sys!.emitter?.matrixWorld)?.elements : undefined;
    const pos = m ? mulPoint(m, p.position) : { x: p.position.x, y: p.position.y, z: p.position.z };
    const vel = m ? mulDir(m, p.velocity) : { x: p.velocity.x, y: p.velocity.y, z: p.velocity.z };
    const step = dt * (p.speedModifier ?? 1);
    if (pos.y >= 0 && pos.y + vel.y * step >= 0) return;
    if (vel.y < 0) {
      const keep = 1 - this.c.dampen;
      vel.y = -vel.y * this.c.bounce;
      vel.x *= keep;
      vel.y *= keep;
      vel.z *= keep;
      p.life *= 1 - this.c.lifetimeLoss;
      // A contact that ends the life kills the particle at the end of this step (quarks removes it after aging it), not
      // at once: a particle already dead (age >= life) is skipped by the behaviours after this one, so its death sub
      // emitter (EmitSubParticleSystem, wired after collision) never fired. Unity fires Death for a collision kill.
      if (p.life <= p.age) p.life = p.age + dt;
    }
    if (pos.y < 0) pos.y = 0;
    const inv = m ? invert(m) : null;
    if (m && !inv) return;
    const np = inv ? mulPoint(inv, pos) : pos;
    const nv = inv ? mulDir(inv, vel) : vel;
    p.position.set(np.x, np.y, np.z);
    p.velocity.set(nv.x, nv.y, nv.z);
  }
  frameUpdate(): void {}
  toJSON() {
    return { type: this.type, ...this.c };
  }
  clone(): Behavior {
    return new GroundCollision(this.c);
  }
  reset(): void {}
}

export function collisionBehavior(em: Emitter): GroundCollision | null {
  return em.collision ? new GroundCollision(em.collision) : null;
}
