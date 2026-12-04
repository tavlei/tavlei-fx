export * from './fxir';
export { validateFxir, type ValidationResult } from './validate';
export { loadTaxonomy, checkTaxonomyRefs, type Taxonomy } from './taxonomy';
export { phaseAt, hitTime } from './semantics/timeline';
export { anchorPosition, type Vec3 } from './semantics/motion';
export { proceduralTexture } from './semantics/textures';
export { stretchedLength, blendPixel, srgbToLinear, linearToSrgb } from './semantics/render';
export { defineEffect } from './dsl';
export { buildEffects, checkEffects, stringifyFxir } from './build';

export { buildSearchIndex, searchEffects, suggest, loadCatalog, type SearchIndex, type SearchHit, type SearchOptions, type CatalogCell } from './search';
export { buildCatalogJson } from './search/catalog-json';
