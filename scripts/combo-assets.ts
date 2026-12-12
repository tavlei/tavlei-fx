import { readFileSync } from 'node:fs';
import type { parseCombo } from './parse-combo';

// Resolve only authored layer IDs, including the secondary effect played on impact.
export function comboAssets({ layers }: NonNullable<ReturnType<typeof parseCombo>>) {
  const definitions: Record<string, unknown> = {};
  const files = new Set<string>();
  for (const { ref, style, impact } of layers) {
    for (const id of [ref.split(':')[0], impact].filter(Boolean)) {
      const data = readFileSync(`effects/${id}/${style}.fx.json`, 'utf8');
      definitions[id + '/' + style] = JSON.parse(data, (field, value) => {
        if (field === 'file' && typeof value === 'string' && /^textures\/[\w/-]+\.png$/.test(value)) files.add(value);
        return value;
      });
    }
  }
  return { definitions, files };
}
