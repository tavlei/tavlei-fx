import * as THREE from 'three';
import { proceduralTexture } from '@tavlei-fx/spec';

export type TextureName = 'soft_circle' | 'ring';
export type TextureSet = Record<TextureName, THREE.DataTexture>;

const SIZE = 64;
const cache = new Map<TextureName, THREE.DataTexture>();

function build(name: TextureName): THREE.DataTexture {
  const alpha = proceduralTexture(name, SIZE);
  const rgba = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < alpha.length; i++) {
    rgba[i * 4] = 255;
    rgba[i * 4 + 1] = 255;
    rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = alpha[i]!;
  }
  const tex = new THREE.DataTexture(rgba, SIZE, SIZE, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural textures (white RGB, alpha from the mask), built once per name. */
export function getTextures(): TextureSet {
  const out = {} as TextureSet;
  for (const name of ['soft_circle', 'ring'] as const) {
    let t = cache.get(name);
    if (!t) cache.set(name, (t = build(name)));
    out[name] = t;
  }
  return out;
}
