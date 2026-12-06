export * from './fxir';
export * from './material';
export { MAX_GRADIENT_KEYS } from './primitives';
export { validateFxir, type ValidationResult } from './validate';
export { loadTaxonomy, checkTaxonomyRefs, type Taxonomy } from './taxonomy';
export { phaseAt, hitTime } from './semantics/timeline';
export {
  startClock, advanceClock, requestStop, triggerProc, phaseActive, applyStatus,
  type FxEvent, type ClockState, type StatusState,
} from './semantics/clock';
export { stopFade, stopEmitters, stopParticle } from './semantics/stop';
export { mulberry32, shakeOffset } from './semantics/shake';
export { proceduralMesh, type MeshData } from './semantics/meshes';
export { anchorPosition, type Vec3 } from './semantics/motion';
export { spawnSpread } from './semantics/emission';
export {
  proceduralTexture, proceduralMips, textureSize, textureAnisotropy, isHardMask, HARD_TEXTURE_SIZE, HARD_MASK_ANISOTROPY, SOFT_TEXTURE_SIZE, valueNoise, ihash,
} from './semantics/textures';
export { stretchedLength, quadSide, blendPixel, drawSequence, batchKey, srgbToLinear, linearToSrgb } from './semantics/render';
export { defineEffect } from './dsl';
export { STEP, reachSteps, carry, carried, capsule } from './bands';
export { buildEffects, checkEffects, buildAll, checkAll, checkPublished, stringifyFxir } from './build';

export { buildSearchIndex, searchEffects, suggest, loadCatalog, type SearchIndex, type SearchHit, type SearchOptions, type CatalogCell } from './search';
export { buildCatalogJson } from './search/catalog-json';
export { loadPalettes, rampFor, tintGradient, tintMaterials, tintsEmitterGradient, type ElementRamp } from './palettes';
export { suggestIds, notFound, defaultStyle, STYLE_ORDER } from './suggest';
export { publish, publishWebAssets, WEB_ASSETS } from './publish';
export type { DrawLayer } from './semantics/render';
