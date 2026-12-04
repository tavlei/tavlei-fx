import type { z } from 'zod';
import { FXIR_VERSION, FxirSchema, type Fxir } from './fxir';

export type ValidationResult = { ok: true; fx: Fxir } | { ok: false; errors: string[] };

function fmtPath(path: PropertyKey[]): string {
  let s = '';
  for (const p of path) s += typeof p === 'number' ? `[${p}]` : s ? `.${String(p)}` : String(p);
  return s || '(root)';
}

function valueAt(root: unknown, path: PropertyKey[]): unknown {
  let cur: any = root;
  for (const p of path) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = cur[p as any];
  }
  return cur;
}

function show(v: unknown): string {
  return v === undefined ? 'nothing' : JSON.stringify(v);
}

function describe(issue: z.core.$ZodIssue, root: unknown): string[] {
  const path = issue.path;
  const got = () => show(valueAt(root, path));
  switch (issue.code) {
    case 'invalid_value':
      return [`${fmtPath(path)}: expected ${issue.values.map((v) => JSON.stringify(v)).join(' | ')}, got ${got()}`];
    case 'invalid_type':
      return [`${fmtPath(path)}: expected ${issue.expected}, got ${got()}`];
    case 'unrecognized_keys':
      return [`${fmtPath(path)}: unknown key ${issue.keys.map((k) => `"${k}"`).join(', ')}`];
    case 'invalid_union': {
      const nested = issue.errors.flat().flatMap((i) => describe({ ...i, path: [...path, ...i.path] }, root));
      return nested.length ? [...new Set(nested)] : [`${fmtPath(path)}: no variant matched, got ${got()}`];
    }
    default:
      return [`${fmtPath(path)}: ${issue.message}`];
  }
}

export function validateFxir(json: unknown): ValidationResult {
  const r = FxirSchema.safeParse(json);
  if (r.success) return { ok: true, fx: r.data };
  let errors = [...new Set(r.error.issues.flatMap((i) => describe(i, json)))];
  const version = (json as { fxir?: unknown } | null)?.fxir;
  if (version !== FXIR_VERSION && typeof version === 'string') {
    errors = errors.filter((e) => !e.startsWith('fxir: '));
    errors.unshift(
      `fxir: version "${version}" is not read by this library, expected "${FXIR_VERSION}". ` +
        `Migrate: set fxir "${FXIR_VERSION}" (defineEffect does it) and rename phase "charge" to "anticipation"`,
    );
  }
  return { ok: false, errors };
}
