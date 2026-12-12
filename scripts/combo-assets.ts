import { globSync, readFileSync } from 'node:fs';
import { parseCombo } from './parse-combo';

function definition(path: string, files: Set<string>) {
  return JSON.parse(readFileSync(path, 'utf8'), (field, value) => {
    if (field === 'file' && typeof value === 'string' && /^textures\/[\w/-]+\.png$/.test(value)) files.add(value);
    return value;
  });
}

// Resolve only authored layer IDs, including the secondary effect played on impact.
export function comboAssets({ layers }: NonNullable<ReturnType<typeof parseCombo>>) {
  const definitions: Record<string, unknown> = {};
  const files = new Set<string>();
  for (const { ref, style, impact } of layers) {
    for (const id of [ref.split(':')[0], impact].filter(Boolean)) {
      definitions[id + '/' + style] = definition('effects/' + id + '/' + style + '.fx.json', files);
    }
  }
  return { definitions, files };
}

let catalogue: Map<string, string> | undefined;
export function textureSelection(input?: string) {
  const match = parseCombo(input);
  if (match) return comboAssets(match).files;
  if (!input) return;
  // Match a published path exactly, including case on Windows. Never open user input.
  catalogue ??= new Map(globSync('effects/*/*/*.fx.json').map(path => [
    path.replaceAll('\\', '/').slice('effects/'.length, -'.fx.json'.length), path,
  ]));
  const path = catalogue.get(input);
  if (!path) return;
  const files = new Set<string>();
  definition(path, files);
  return files;
}
