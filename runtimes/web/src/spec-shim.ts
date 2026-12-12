// Browser-safe subset of @tavlei-fx/spec for the published bundle (the full index pulls in node:fs). `tsup.config.ts`
// aliases `@tavlei-fx/spec` to this file.
export type {
  Fxir, Range, Curve, Emitter, Light, MeshRef, PhaseName, ProceduralTexture, TextureRef, Gradient, Shake,
} from '../../../spec/src/fxir';
export { hitTime, phaseAt } from '../../../spec/src/semantics/timeline';
export { anchorPosition, type Vec3 } from '../../../spec/src/semantics/motion';
export { spawnSpread } from '../../../spec/src/semantics/emission';
export { proceduralTexture, proceduralMips, textureSize, textureAnisotropy, isHardMask } from '../../../spec/src/semantics/textures';
export {
  startClock, advanceClock, requestStop, triggerProc, phaseActive, applyStatus, type FxEvent, type ClockState,
} from '../../../spec/src/semantics/clock';
export { shakeOffset } from '../../../spec/src/semantics/shake';
export { proceduralMesh, type MeshData } from '../../../spec/src/semantics/meshes';
export { rampFor, tintGradient, tintMaterials, tintsEmitterGradient, type ElementRamp } from '../../../spec/src/palettes';
export { notFound, suggestIds, defaultStyle, STYLE_ORDER } from '../../../spec/src/suggest';
export { NODE_ORDER, type MaterialNode, type MaterialStack } from '../../../spec/src/material';
export { srgbToLinear, linearToSrgb } from '../../../spec/src/semantics/render';
export { stopFade, stopEmitters, stopParticle } from '../../../spec/src/semantics/stop';
