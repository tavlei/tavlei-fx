// FXIR `trail` → quarks RenderMode.Trail. quarks draws the particle *as* a ribbon of its recorded positions (one record
// per update). TrailShape sets the ribbon length from `trail.lifetime` (a ratio of the particle's life) and, every
// update, each record's width (particle size × `width` curve) and colour (particle colour × `colorOverTrail`), with
// u = 0 at the head (the particle) and 1 at the tail, like Unity's "over trail" curves.
// Not mapped: `minVertexDistance` (quarks records every update).
import { ConstantValue, RenderMode, TrailParticle, type Behavior, type Particle } from 'three.quarks';
import type { Emitter } from '@tavlei-fx/spec';
import { evalCurve, evalGradient } from './values';
import type { QuarksSystemParams } from '../quarks-map';

export type Trail = NonNullable<Emitter['trail']>;
/** Records per second of trail: the stepping protocol's 1/60 s. */
const RECORDS_PER_SECOND = 60;

export class TrailShape implements Behavior {
  type = 'TavleiTrailShape';
  private readonly colors: [number, number, number, number][];
  constructor(readonly trail: Trail) {
    // 33 samples of colorOverTrail, so a ribbon update does no hex parsing.
    this.colors = Array.from({ length: 33 }, (_, i) => evalGradient(trail.colorOverTrail, i / 32));
  }
  initialize(p: Particle): void {
    if (p instanceof TrailParticle) p.length = Math.max(2, Math.round(this.trail.lifetime * p.life * RECORDS_PER_SECOND));
  }
  update(p: Particle): void {
    if (!(p instanceof TrailParticle)) return;
    const n = p.previous.length;
    const it = p.previous.values();
    for (let i = 0; i < n; i++) {
      const rec = it.next().value!;
      const u = n > 1 ? (n - 1 - i) / Math.max(1, p.length - 1) : 0; // i = 0 is the oldest record (tail)
      const c = this.colors[Math.round(Math.min(1, u) * 32)]!;
      rec.size = p.size.x * evalCurve(this.trail.width, u);
      rec.color.set(p.color.x * c[0], p.color.y * c[1], p.color.z * c[2], p.color.w * c[3]);
    }
  }
  frameUpdate(): void {}
  toJSON() {
    return { type: this.type, trail: this.trail };
  }
  clone(): Behavior {
    return new TrailShape(this.trail);
  }
  reset(): void {}
}

/**
 * A trail on a `local` emitter records *world* positions (Unity: trails.worldSpace on a local-space system): the particle
 * rides its anchor and the ribbon stays behind it, which is what a projectile trail needs. quarks does this with a
 * world-space system whose particles follow their local origin. A `world` emitter's trail follows its free particles.
 */
export function applyTrail(params: QuarksSystemParams, em: Emitter): void {
  if (!em.trail) return;
  params.renderMode = RenderMode.Trail;
  const local = em.space === 'local';
  if (local) params.worldSpace = true;
  params.rendererEmitterSettings = { startLength: new ConstantValue(RECORDS_PER_SECOND), followLocalOrigin: local };
  params.behaviors!.push(new TrailShape(em.trail));
}
