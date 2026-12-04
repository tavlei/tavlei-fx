// Patches three.quarks 0.18 particle shaders to the FXIR render semantics (spec/src/semantics/render.ts).
// - Fragment: quarks omits `#include <colorspace_fragment>`, so on an sRGB canvas it writes linear colour unencoded
//   (too dark). With the include, output is encoded like any three.js material (a no-op in a linear render target).
// - Stretched billboard vertex: quarks draws length `(speed * speedFactor + lengthFactor) * size`; FXIR wants
//   `size + speed * stretch`. The patch draws `speed * speedFactor + lengthFactor * size` (quarks-map passes
//   speedFactor = stretch, lengthFactor = 1).
import type * as THREE from 'three';
import type { BatchedRenderer } from 'three.quarks';

const FRAG_FROM = '#include <tonemapping_fragment>';
const FRAG_TO = '#include <tonemapping_fragment>\n    #include <colorspace_fragment>';
const STRETCH_FROM = 'mvPosition.xyz -= (position.x + 0.5) * viewVelocity * (1.0 + lengthFactor / vlength) * avgSize;';
export const STRETCH_PATCHED =
  'mvPosition.xyz -= (position.x + 0.5) * (viewVelocity + fxDir * lengthFactor * avgSize);';
// At rest (no velocity) the stretch axis is undefined: use view-space +x, so the particle is a round billboard of its
// size (render.ts: "at rest it is a round billboard"). Moving particles keep the exact quarks expressions.
const SIDE_FROM = 'mvPosition.xyz += position.y * normalize(cross(mvPosition.xyz, viewVelocity)) * avgSize;';
const SIDE_PATCHED =
  'bool fxRest = vlength < 1e-6; vec3 fxDir = fxRest ? vec3(1.0, 0.0, 0.0) : viewVelocity / vlength; ' +
  'mvPosition.xyz += position.y * normalize(cross(mvPosition.xyz, fxRest ? fxDir : viewVelocity)) * avgSize;';
const PATCHED = '__tavleiFxPatched';

function fail(what: string): never {
  throw new Error(`three.quarks shader changed: "${what}" not found; update runtimes/web/src/quarks-patch.ts`);
}

/** Patches one quarks particle material in place (idempotent). Throws when quarks' shader text is not the expected one. */
export function patchShaders(m: THREE.ShaderMaterial): void {
  if (m.userData[PATCHED]) return;
  if (!m.fragmentShader.includes(FRAG_FROM)) fail(FRAG_FROM);
  m.fragmentShader = m.fragmentShader.replace(FRAG_FROM, FRAG_TO);
  if (m.vertexShader.includes('uniform float speedFactor;')) {
    if (!m.vertexShader.includes(STRETCH_FROM)) fail(STRETCH_FROM);
    if (!m.vertexShader.includes(SIDE_FROM)) fail(SIDE_FROM);
    m.vertexShader = m.vertexShader.replace(STRETCH_FROM, STRETCH_PATCHED).replace(SIDE_FROM, SIDE_PATCHED);
  }
  m.userData[PATCHED] = true;
  m.needsUpdate = true;
}

/** Patches the material of every batch of a quarks renderer (new batches appear when systems are added). */
export function patchBatches(r: BatchedRenderer): void {
  for (const b of (r as unknown as { batches: { material: THREE.ShaderMaterial }[] }).batches) patchShaders(b.material);
}
