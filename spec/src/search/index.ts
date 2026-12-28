import { readFileSync } from 'node:fs';
import { load as yamlLoad } from 'js-yaml';
import type { CatalogCell } from './phrases';
export * from './phrases';

export function loadCatalog(path: string): CatalogCell[] {
  const doc = yamlLoad(readFileSync(path, 'utf8')) as { cells?: CatalogCell[] };
  if (!Array.isArray(doc?.cells)) throw new Error(`${path}: expected a "cells" list`);
  return doc.cells;
}
