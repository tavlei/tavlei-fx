export * from './fxir';
export { validateFxir, type ValidationResult } from './validate';
export { loadTaxonomy, checkTaxonomyRefs, type Taxonomy } from './taxonomy';
export { phaseAt, hitTime } from './semantics/timeline';
export { anchorPosition, type Vec3 } from './semantics/motion';
export { proceduralTexture } from './semantics/textures';
export { defineEffect } from './dsl';
export { buildEffects, checkEffects, stringifyFxir } from './build';
