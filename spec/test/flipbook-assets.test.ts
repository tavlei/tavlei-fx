// Generated flipbooks in the library (textures/flipbooks/<model>/<subject>_s<seed>.png, made by
// tools/textures/video/atlas_to_library.py): every atlas carries its provenance and a `flipbook` block, and every
// emitter that uses one plays it the way the atlas was cut (grid, frame count, a one-shot never wraps).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Emitter, Fxir } from '../src/index';

const root = fileURLToPath(new URL('../..', import.meta.url));
const DIR = 'textures/flipbooks';
/** Model licences whose outputs we may ship under MIT/CC0 (spec section 6.1; checked per model before use). */
const MODEL_LICENCES = ['MIT', 'Apache-2.0'];
/** Size per atlas: a guess by Claude (1 MiB; each atlas is copied to web and Unity too), not a target set by the owner. */
const MAX_BYTES = 1024 * 1024;

type Flipbook = { cols: number; rows: number; frames: number; cell: number; fps: number; loop: boolean; alpha: string };
type Provenance = { ai_generated: boolean; output_licence: string; generator: { model: string; model_licence: string }; flipbook: Flipbook; derived_from: { sha256: string } };

const atlases = existsSync(join(root, DIR))
  ? (readdirSync(join(root, DIR), { recursive: true }) as string[]).map((f) => f.replace(/\\/g, '/')).filter((f) => f.endsWith('.png')).sort()
  : [];
const prov = (file: string) => JSON.parse(readFileSync(join(root, `${file}.provenance.json`), 'utf8')) as Provenance;

const effects: Fxir[] = (readdirSync(join(root, 'effects'), { recursive: true }) as string[])
  .filter((f) => f.endsWith('.fx.json'))
  .sort()
  .map((f) => JSON.parse(readFileSync(join(root, 'effects', f), 'utf8')) as Fxir);
const fileOf = (e: Emitter) => (typeof e.render.texture === 'object' ? e.render.texture.file : undefined);
const uses = effects.flatMap((fx) => fx.emitters.filter((e) => fileOf(e)?.startsWith(`${DIR}/`)).map((e) => ({ fx, e, file: fileOf(e)! })));

describe('generated flipbook atlases', () => {
  it('the library has some, and effects use them', () => {
    expect(atlases.length).toBeGreaterThanOrEqual(4);
    expect(uses.length).toBeGreaterThanOrEqual(4);
  });

  for (const a of atlases)
    it(`${a}: provenance with licences, source hash and a flipbook block; within the size guess`, () => {
      const file = `${DIR}/${a}`;
      expect(a, 'named <model>/<subject>_s<seed>.png').toMatch(/^[a-z0-9]+\/[a-z0-9_]+_s\d+\.png$/);
      expect(existsSync(join(root, `${file}.provenance.json`))).toBe(true);
      const p = prov(file);
      expect(p.ai_generated).toBe(true);
      expect(['CC0-1.0', 'MIT']).toContain(p.output_licence);
      expect(MODEL_LICENCES).toContain(p.generator.model_licence);
      expect(p.derived_from.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(p.flipbook.alpha).toBe('straight');
      expect(p.flipbook.frames).toBeLessThanOrEqual(p.flipbook.cols * p.flipbook.rows);
      expect(statSync(join(root, file)).size).toBeLessThanOrEqual(MAX_BYTES);
    });

  for (const { fx, e, file } of uses)
    it(`${fx.id} ${fx.style} / ${e.id}: textureSheet matches ${file}`, () => {
      const f = prov(file).flipbook;
      const s = e.textureSheet;
      expect(s, 'a flipbook atlas needs a textureSheet').toBeDefined();
      expect([s!.cols, s!.rows, s!.frames ?? s!.cols * s!.rows]).toEqual([f.cols, f.rows, f.frames]);
      expect(e.colorOverLifetime.every((k) => k.color.toLowerCase() === '#ffffff'), 'the atlas carries the colour: white tint').toBe(true);
      if (!f.loop) {
        // A one-shot clip plays once per particle: lifetime mode with at most one cycle, or fps mode that ends in time.
        const life = Array.isArray(e.lifetime) ? e.lifetime[1] : e.lifetime;
        if (s!.mode === 'lifetime') expect(s!.cycles ?? 1).toBeLessThanOrEqual(1);
        else expect(life * (s!.fps ?? 0)).toBeLessThanOrEqual(f.frames);
        expect(s!.startFrame ?? 0).toBe(0);
      }
    });
});

describe('procedural particle atlases', () => {
  it('uses a consistent grid for every reference to the same procedural file', () => {
    // A missing textureSheet can draw an entire contact sheet as one particle.
    // Check grid dimensions only. Frames, speed and entry frame can differ.
    const grids = new Map<string, string>();
    for (const fx of effects) {
      for (const emitter of fx.emitters) {
        const path = fileOf(emitter);
        if (!path?.startsWith('textures/procedural/')) continue;
        const grid = emitter.textureSheet;
        const shape = grid ? grid.cols + 'x' + grid.rows : '1x1';
        if (!grids.has(path)) grids.set(path, shape);
        const where = [fx.id, fx.style, emitter.id, path].join(' / ');
        expect(shape, where).toBe(grids.get(path));
      }
    }
  });
});
