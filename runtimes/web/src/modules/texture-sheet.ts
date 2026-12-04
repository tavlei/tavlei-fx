// FXIR `textureSheet` → quarks tile counts + a FrameOverLife that wraps like Unity's Texture Sheet Animation.
import { Bezier, FrameOverLife, PiecewiseBezier, type Behavior, type Particle } from 'three.quarks';
import type { Emitter } from '@tavlei-fx/spec';
import { toValue } from './values';
import type { QuarksSystemParams } from '../quarks-map';

export type TextureSheet = NonNullable<Emitter['textureSheet']>;
type FrameParticle = Particle & { tfxFrame0?: number };

/**
 * Frame index over a particle's life. `lifetime`: frames × cycles across the life; `fps`: frames per second of age.
 * The index starts at the particle's start frame and wraps at `frames` (default cols × rows). The fraction is kept:
 * the material's flipbook node blends to the next frame with it.
 */
export class SheetFrames extends FrameOverLife {
  readonly frames: number;
  constructor(readonly sheet: TextureSheet) {
    const frames = sheet.frames ?? sheet.cols * sheet.rows;
    const span = sheet.mode === 'lifetime' ? frames * (sheet.cycles ?? 1) : frames;
    super(new PiecewiseBezier([[new Bezier(0, span / 3, (2 * span) / 3, span), 0]]));
    this.type = 'TavleiSheetFrames';
    this.frames = frames;
  }
  override initialize(p: Particle): void {
    super.initialize(p);
    (p as FrameParticle).tfxFrame0 = p.uvTile;
  }
  override update(p: Particle, _dt?: number): void {
    const s = this.sheet;
    const x = s.mode === 'lifetime' ? (p.age / p.life) * this.frames * (s.cycles ?? 1) : p.age * (s.fps ?? 0);
    const f = ((((p as FrameParticle).tfxFrame0 ?? 0) + x) % this.frames + this.frames) % this.frames;
    p.uvTile = f;
  }
  override clone(): Behavior {
    return new SheetFrames(this.sheet);
  }
}

export function applyTextureSheet(params: QuarksSystemParams, em: Emitter): void {
  const s = em.textureSheet;
  if (!s) return;
  params.uTileCount = s.cols;
  params.vTileCount = s.rows;
  if (s.startFrame !== undefined) params.startTileIndex = toValue(s.startFrame);
  params.behaviors!.push(new SheetFrames(s));
}
