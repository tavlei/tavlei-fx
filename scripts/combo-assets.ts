import { join } from 'node:path';
import { globSync, readFileSync } from 'node:fs';
import { arenaQuery, parseCombo } from './parse-combo';

function definition(path: string, files: Set<string>) {
  return JSON.parse(readFileSync(path, 'utf8'), (field, value) => {
    if (field === 'file' && typeof value === 'string' && /^textures\/[\w/-]+\.png$/.test(value)) files.add(value);
    return value;
  });
}

// Resolve only authored layer IDs, including the secondary effect played on impact.
export function comboAssets({ layers }: NonNullable<ReturnType<typeof parseCombo>>, root = process.cwd()) {
  const definitions: Record<string, unknown> = {};
  const files = new Set<string>();
  for (const { ref, style, impact } of layers) {
    for (const id of [ref.split(':')[0], impact].filter(Boolean)) {
      definitions[id + '/' + style] = definition(join(root, 'effects', id!, style + '.fx.json'), files);
    }
  }
  return { definitions, files };
}

let catalogue: Map<string, string> | undefined;
export function assetSelection(input?: string) {
  const match = parseCombo(input);
  if (match) return comboAssets(match);
  if (!input) return;
  // Match a published path exactly, including case on Windows. Never open user input.
  catalogue ??= new Map(globSync('effects/*/*/*.fx.json').map(path => [
    path.replaceAll('\\', '/').slice('effects/'.length, -'.fx.json'.length), path,
  ]));
  let key = input;
  let element: string | null = null;
  if (input.includes('?') || input.startsWith('fx=')) {
    const params = arenaQuery(input);
    if (!params || params.getAll('fx').length !== 1 || params.getAll('style').length !== 1 ||
        params.getAll('element').length !== 1 || params.has('show') || params.has('layers') || params.has('spell')) return;
    const id = params.get('fx')!;
    const style = params.get('style')!;
    if (style.includes('/')) return;
    key = id + '/' + style;
    element = params.get('element');
  }
  const path = catalogue.get(key);
  if (!path) return;
  const files = new Set<string>();
  const def = definition(path, files);
  if (element !== null && !Object.hasOwn(def.elements, element)) return;
  return { definitions: { [key]: def }, files };
}

export function textureSelection(input?: string) {
  return assetSelection(input)?.files;
}
