import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import { loadSiteCatalog } from '../../tools/cli/src/core';
import { LANGS, type Lang } from './config';

export interface Axis { id: string; name: string; description?: string; flavor?: string; attach?: string[]; lifecycle?: string; phases?: string[]; anatomy?: string[]; }
export interface Effect {
  id: string; role: string; variant: string;
  elements: string[]; styles: { name: string; elements: string[] }[]; intensities: string[];
  synonyms: Record<Lang, string[]>;
}
export interface SiteData {
  effects: Effect[];
  roles: Record<string, Axis>;
  elements: Record<string, Axis>;
  cellCount: number;
}

interface Cell { key: string; id: string; role: string; variant: string; element: string; style: string; intensity: string; synonyms: Partial<Record<Lang, string[]>>; }

function axis(root: string, file: string): Record<string, Axis> {
  const doc = yamlLoad(readFileSync(resolve(root, 'taxonomy', file), 'utf8')) as { values: Axis[] };
  return Object.fromEntries(doc.values.map((v) => [v.id, v]));
}

const uniq = (xs: string[]) => [...new Set(xs)];

export function loadSiteData(root: string): SiteData {
  const cat = JSON.parse(readFileSync(resolve(root, 'catalog.json'), 'utf8')) as { cells: Cell[] };
  // Match CLI/MCP before grouping. The JSON catalog includes planned variants and localized synonyms.
  const { keys, extra } = loadSiteCatalog(root);
  const authored = cat.cells.filter(c => keys.has(c.key));
  authored.push(...extra);
  const byId = new Map<string, Cell[]>();
  for (const c of authored) (byId.get(c.id) ?? byId.set(c.id, []).get(c.id)!).push(c);
  const effects: Effect[] = [...byId.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([id, cells]) => {
    const first = cells[0]!;
    const synonyms = {} as Record<Lang, string[]>;
    for (const l of LANGS) synonyms[l] = uniq(cells.flatMap((c) => c.synonyms[l] ?? [])).sort();
    return {
      id, role: first.role, variant: first.variant,
      elements: uniq(cells.map((c) => c.element)).sort(),
      styles: uniq(cells.map((c) => c.style)).sort().map(name => ({
        name, elements: uniq(cells.filter(c => c.style === name).map(c => c.element)).sort(),
      })),
      intensities: uniq(cells.map((c) => c.intensity)).sort(),
      synonyms,
    };
  });
  return { effects, roles: axis(root, 'role.yaml'), elements: axis(root, 'element.yaml'), cellCount: authored.length };
}
