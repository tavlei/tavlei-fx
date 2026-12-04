import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load as yamlLoad } from 'js-yaml';
import type { Fxir } from './fxir';

export type Taxonomy = {
  axes: Record<string, { values: Map<string, unknown> }>;
  statuses: Map<string, unknown>;
  /** Phase vocabulary from the lifecycle axis file (`phases:`); absent or empty skips the phase check. */
  phases?: Map<string, unknown>;
  /** `search-aliases.yaml` entries (phrase search); empty when the file is absent. */
  aliases?: unknown[];
};

type Entry = { id: string };

function readYaml(path: string): any {
  return yamlLoad(readFileSync(path, 'utf8'));
}

function toMap(items: unknown, where: string): Map<string, unknown> {
  if (!Array.isArray(items)) throw new Error(`${where}: expected a list`);
  const map = new Map<string, unknown>();
  for (const item of items as Entry[]) {
    if (typeof item?.id !== 'string') throw new Error(`${where}: entry without a string id`);
    if (map.has(item.id)) throw new Error(`${where}: duplicate id "${item.id}"`);
    map.set(item.id, item);
  }
  return map;
}

/** Reads `axes.yaml` and one file per axis from `dir`; statuses from `statuses.yaml` when present. */
export function loadTaxonomy(dir: string): Taxonomy {
  const index = readYaml(join(dir, 'axes.yaml')) as { axes: { id: string; file: string }[] };
  const axes: Taxonomy['axes'] = {};
  let phases = new Map<string, unknown>();
  for (const axis of index.axes) {
    const doc = readYaml(join(dir, axis.file));
    axes[axis.id] = { values: toMap(doc?.values, axis.file) };
    if (axis.id === 'lifecycle' && doc?.phases !== undefined) phases = toMap(doc.phases, `${axis.file} phases`);
  }
  let statuses = new Map<string, unknown>();
  try {
    statuses = toMap(readYaml(join(dir, 'statuses.yaml'))?.statuses, 'statuses.yaml');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }
  let aliases: unknown[] = [];
  try {
    const doc = readYaml(join(dir, 'search-aliases.yaml'));
    if (Array.isArray(doc?.aliases)) aliases = doc.aliases;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }
  return { axes, statuses, phases, aliases };
}

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length]!;
}

function suggest(bad: string, valid: string[]): string[] {
  return valid
    .map((v) => ({ v, d: levenshtein(bad, v) }))
    .filter((x) => x.d <= 3)
    .sort((a, b) => a.d - b.d || a.v.localeCompare(b.v))
    .slice(0, 3)
    .map((x) => x.v);
}

/** Phase ids whose synonyms (any language) contain `bad`, case-insensitive. */
function phaseBySynonym(bad: string, phases: Map<string, unknown>): string[] {
  const b = bad.toLowerCase();
  const out: string[] = [];
  for (const [id, def] of phases) {
    const syn = (def as { synonyms?: Record<string, unknown> }).synonyms ?? {};
    const words = Object.values(syn).flatMap((v) => (Array.isArray(v) ? v : [])).map((w) => String(w).toLowerCase());
    if (words.includes(b) && id !== bad) out.push(id);
  }
  return out;
}

/** Returns one message per bad reference; `[]` when every reference exists in the taxonomy. */
export function checkTaxonomyRefs(fx: Fxir, tax: Taxonomy): string[] {
  const errors: string[] = [];
  const check = (field: string, axis: string, value: string) => {
    const values = tax.axes[axis]?.values;
    if (!values) {
      errors.push(`${field}: the taxonomy has no axis "${axis}"`);
      return;
    }
    if (values.has(value)) return;
    const near = suggest(value, [...values.keys()]);
    errors.push(
      `${field}: unknown ${axis} "${value}"` +
        (near.length ? `, did you mean ${near.map((n) => `"${n}"`).join(' | ')}?` : `, valid: ${[...values.keys()].join(', ')}`),
    );
  };

  const t = fx.taxonomy;
  check('taxonomy.role', 'role', t.role);
  check('taxonomy.lifecycle', 'lifecycle', t.lifecycle);
  check('taxonomy.intensity', 'intensity', t.intensity);
  check('taxonomy.perf', 'perf', t.perf);
  t.attach.forEach((a, i) => check(`taxonomy.attach[${i}]`, 'attach', a));
  check('style', 'style', fx.style);
  check('defaultElement', 'element', fx.defaultElement);
  for (const key of Object.keys(fx.elements)) check(`elements.${key}`, 'element', key);

  const phases = tax.phases;
  if (phases?.size) {
    const ids = [...phases.keys()];
    const checkPhase = (field: string, value: string | undefined) => {
      if (value === undefined || phases.has(value)) return;
      const near = [...new Set([...phaseBySynonym(value, phases), ...suggest(value, ids)])].slice(0, 3);
      errors.push(
        `${field}: unknown phase "${value}"` +
          (near.length ? `, did you mean ${near.map((n) => `"${n}"`).join(' | ')}?` : `, valid: ${ids.join(', ')}`),
      );
    };
    fx.phases.forEach((p, i) => checkPhase(`phases[${i}].name`, p.name));
    fx.emitters.forEach((e, i) => checkPhase(`emitters[${i}].phase`, e.phase));
    (fx.lights ?? []).forEach((l, i) => checkPhase(`lights[${i}].phase`, l.phase));
    (fx.feel?.shake ?? []).forEach((sh, i) => checkPhase(`feel.shake[${i}].phase`, sh.phase));
  }

  const idRole = fx.id.split('/')[0];
  if (idRole !== t.role) errors.push(`id: role segment "${idRole}" of "${fx.id}" must equal taxonomy.role "${t.role}"`);
  return errors;
}
