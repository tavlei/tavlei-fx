import * as THREE from 'three';
import { proceduralTexture, type ProceduralTexture, type TextureRef } from '@tavlei-fx/spec';

export type TextureName = ProceduralTexture;
/** Procedural textures by name. Each is built on first access (three's Texture draws Math.random for its uuid, so an
 * effect builds only the textures it uses; see `touchTextures`). */
export type TextureSet = Record<TextureName, THREE.DataTexture>;
// New names go at the end: touchTextures builds in this order, and three draws Math.random per texture (pinned sheets).
export const TEXTURE_NAMES: readonly TextureName[] = [
  'soft_circle', 'ring', 'spark', 'noise', 'disc', 'ring_hard', 'star', 'puff', 'streak', 'crescent', 'flash',
];

const SIZE = 64;
const cache = new Map<TextureName, THREE.DataTexture>();
const files = new Map<string, THREE.Texture>();
const pending: Promise<void>[] = [];

/** Resolves once every `{ file }` texture requested so far has loaded (or failed). Renders wait for it before frame 0. */
export async function texturesReady(): Promise<void> {
  await Promise.all(pending);
}

function build(name: TextureName): THREE.DataTexture {
  const alpha = proceduralTexture(name, SIZE);
  const rgba = new Uint8Array(SIZE * SIZE * 4);
  // Alpha rows are y down (row 0 = top of the image); WebGL uploads row 0 at v = 0, so rows go in bottom first:
  // v = 1 is the top, as for file textures (TextureLoader flips) and the Unity runtime.
  for (let i = 0; i < alpha.length; i++) {
    const o = ((SIZE - 1 - Math.floor(i / SIZE)) * SIZE + (i % SIZE)) * 4;
    rgba[o] = 255;
    rgba[o + 1] = 255;
    rgba[o + 2] = 255;
    rgba[o + 3] = alpha[i]!;
  }
  const tex = new THREE.DataTexture(rgba, SIZE, SIZE, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (name === 'noise') tex.wrapS = tex.wrapT = THREE.RepeatWrapping; // period = texture size (semantics/textures.ts)
  tex.needsUpdate = true;
  return tex;
}

export function getTexture(name: TextureName): THREE.DataTexture {
  let t = cache.get(name);
  if (!t) cache.set(name, (t = build(name)));
  return t;
}

/** Procedural textures (white RGB, alpha from the mask), built once per name on first access. */
export function getTextures(): TextureSet {
  const out = {} as TextureSet;
  for (const name of TEXTURE_NAMES) Object.defineProperty(out, name, { get: () => getTexture(name), enumerable: true });
  return out;
}

/** Builds, in the fixed order of TEXTURE_NAMES, the procedural textures `refs` use (deterministic Math.random draws). */
export function touchTextures(refs: readonly TextureRef[]): void {
  for (const name of TEXTURE_NAMES) if (refs.includes(name)) getTexture(name);
}

/** URL of a published asset: `{ file }` paths are repo-relative and published under `runtimes/web/assets/`. */
export function assetUrl(file: string): string {
  return new URL(`../assets/${file}`, import.meta.url).href;
}

/** A `{ file }` texture (sRGB colour), loaded once per path. Without a DOM (Node tests) it stays an empty Texture
 * carrying its URL in `userData.url`. */
export function fileTexture(file: string): THREE.Texture {
  let t = files.get(file);
  if (t) return t;
  const url = assetUrl(file);
  if (typeof document !== 'undefined') {
    const settle = new Promise<void>((done) => {
      t = new THREE.TextureLoader().load(url, () => done(), undefined, (e) => {
        console.error(`texture "${file}" failed to load from ${url}: ${String(e)}`);
        done();
      });
    });
    pending.push(settle);
  } else t = new THREE.Texture();
  t = t!;
  t.colorSpace = THREE.SRGBColorSpace;
  t.userData.url = url;
  files.set(file, t);
  return t;
}

export function textureFor(ref: TextureRef, set: TextureSet): THREE.Texture {
  return typeof ref === 'string' ? set[ref] : fileTexture(ref.file);
}
