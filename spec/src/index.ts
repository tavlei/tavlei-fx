export * from './fxir';
export * from './material';
export { MAX_GRADIENT_KEYS } from './primitives';
export { validateFxir, type ValidationResult } from './validate';
export { loadTaxonomy, checkTaxonomyRefs, type Taxonomy } from './taxonomy';
export { phaseAt, hitTime } from './semantics/timeline';
export { anchorPosition, type Vec3 } from './semantics/motion';
export { proceduralTexture } from './semantics/textures';
export { stretchedLength, blendPixel, srgbToLinear, linearToSrgb } from './semantics/render';
export { defineEffect } from './dsl';
export { buildEffects, checkEffects, buildAll, checkAll, stringifyFxir } from './build';

export { buildSearchIndex, searchEffects, suggest, loadCatalog, type SearchIndex, type SearchHit, type SearchOptions, type CatalogCell } from './search';
export { buildCatalogJson } from './search/catalog-json';
export { loadPalettes, rampFor, tintGradient, type ElementRamp } from './palettes';
export { suggestIds, notFound } from './suggest';
export { publish } from './publish';
