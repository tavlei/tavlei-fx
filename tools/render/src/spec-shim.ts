// Browser-safe subset of @tavlei-fx/spec (the full index pulls in node:fs); the harness bundle aliases to this file.
export type { Fxir } from '../../../spec/src/fxir';
export { hitTime, phaseAt } from '../../../spec/src/semantics/timeline';
export { anchorPosition, type Vec3 } from '../../../spec/src/semantics/motion';
export { spawnSpread } from '../../../spec/src/semantics/emission';
export { proceduralTexture, proceduralMips, textureSize, textureAnisotropy, isHardMask } from '../../../spec/src/semantics/textures';
export {
  startClock, advanceClock, requestStop, triggerProc, phaseActive, type FxEvent, type ClockState,
} from '../../../spec/src/semantics/clock';
export { proceduralMesh, type MeshData } from '../../../spec/src/semantics/meshes';
export { rampFor, tintGradient, tintMaterials, tintsEmitterGradient, type ElementRamp } from '../../../spec/src/palettes';
export { notFound, suggestIds } from '../../../spec/src/suggest';
export { NODE_ORDER, type MaterialNode, type MaterialStack } from '../../../spec/src/material';
export { srgbToLinear, linearToSrgb } from '../../../spec/src/semantics/render';
export type { Gradient } from '../../../spec/src/primitives';
export { stopFade, stopEmitters, stopParticle } from '../../../spec/src/semantics/stop';
