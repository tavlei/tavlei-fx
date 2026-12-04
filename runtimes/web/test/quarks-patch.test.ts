import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { BatchedRenderer, ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
import { STRETCH_PATCHED, patchBatches, patchShaders } from '../src/quarks-patch';
import { getTextures } from '../src/textures';
import vector from '../../../spec/test-vectors/semantics-effect.json';

const fx = vector as unknown as Fxir;
const base = fx.emitters[0]!;
const textures = getTextures();

function batchFor(em: Emitter): THREE.ShaderMaterial {
  const r = new BatchedRenderer();
  r.addSystem(new ParticleSystem(toQuarksConfig(em, base.colorOverLifetime, textures)));
  patchBatches(r);
  return (r as unknown as { batches: { material: THREE.ShaderMaterial }[] }).batches[0]!.material;
}

describe('quarks shader patch', () => {
  it('encodes the output colour space in every particle fragment shader', () => {
    for (const mode of ['billboard', 'stretched'] as const) {
      const m = batchFor({ ...base, render: { ...base.render, mode, stretch: 0.1 } });
      expect(m.fragmentShader, mode).toMatch(/#include <tonemapping_fragment>\s*#include <colorspace_fragment>/);
    }
  });

  it('stretched vertex shader adds lengthFactor * size to the velocity length (tools/render tests the pixels)', () => {
    const m = batchFor({ ...base, render: { ...base.render, mode: 'stretched', stretch: 0.12 } });
    expect(m.vertexShader).toContain(STRETCH_PATCHED);
    expect(m.vertexShader).not.toContain('(1.0 + lengthFactor / vlength) * avgSize');
  });

  it('is idempotent and fails loudly when quarks changes its shaders', () => {
    const m = batchFor({ ...base, render: { ...base.render, mode: 'stretched', stretch: 0.12 } });
    const once = m.vertexShader + m.fragmentShader;
    patchShaders(m);
    expect(m.vertexShader + m.fragmentShader).toBe(once);
    const odd = new THREE.ShaderMaterial({ vertexShader: 'void main() {}', fragmentShader: 'void main() {}' });
    expect(() => patchShaders(odd)).toThrow(/three\.quarks/);
  });
});
