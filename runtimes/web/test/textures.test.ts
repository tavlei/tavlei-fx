import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { HARD_MASK_ANISOTROPY, isHardMask } from '@tavlei-fx/spec';
import { getTexture, TEXTURE_NAMES } from '../src/textures';

describe('procedural texture filtering', () => {
  it('hard masks (ring_hard) sample anisotropically: a horizontal ring at a grazing angle keeps its hard edge', () => {
    const t = getTexture('ring_hard');
    expect(t.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    expect(t.anisotropy).toBe(HARD_MASK_ANISOTROPY);
    expect(HARD_MASK_ANISOTROPY).toBeGreaterThan(1);
  });

  it('negative control: soft textures (no mips) keep anisotropy 1, as before', () => {
    for (const name of TEXTURE_NAMES) {
      if (isHardMask(name)) expect(getTexture(name).anisotropy, name).toBe(HARD_MASK_ANISOTROPY);
      else expect(getTexture(name).anisotropy, name).toBe(1);
    }
  });
});
