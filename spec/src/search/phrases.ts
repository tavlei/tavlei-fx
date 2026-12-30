import type { Taxonomy } from '../taxonomy';
import { matchContexts, readContexts, type Context } from './context';
import { segment, termKey } from './text';
import { suggestIds } from '../suggest';

export type CatalogCell = {
  key: string;
  id: string;
  element: string;
  style: string;
  intensity: string;
  demand?: number;
  rank?: number;
  status?: string;
  core?: boolean;
};

export type SearchHit = {
  key: string;
  id: string;
  element: string;
  style: string;
  intensity: string;
  score: number;
  /** `axis:value` for every part of the phrase that counted, e.g. `element:ice`, `role:nova`. */
  matched: string[];
};

type Axis = 'role' | 'variant' | 'element' | 'attach' | 'intensity' | 'style';
/** `auto`: a variant entry made from an effect id or a status name, not from a hand-written alias. */
type Entry = { axis: Axis; value: string; w: number; auto?: boolean };

export type SearchIndex = {
  cells: CatalogCell[];
  contexts: Context[];
  wordTerms: Map<string, Entry[]>;
  cjkTerms: Map<string, Entry[]>;
  maxWords: number;
  maxCjk: number;
  roleAttach: Map<string, string[]>;
  /** names for "Did you mean": role, element, style, intensity, attach, lifecycle values, effect ids, statuses. */
  vocabulary: string[];
};

/** How much a hit on each axis counts. Role and variant say *what*, so they lead; the rest narrow it down. */
const AXIS_WEIGHT: Record<Axis, number> = { variant: 4, role: 3, element: 2, intensity: 1.2, style: 1.2, attach: 1 };
const VERIFIED = 1;
const UNVERIFIED = 0.6;
const NAME_WEIGHT = 0.8;
const DEMAND_TIEBREAK = 0.02;
const EXTRA_WORD = 0.15;
const AXES_WITH_TERMS: Axis[] = ['role', 'element', 'attach', 'intensity', 'style'];

function strings(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

function langTerms(v: unknown): string[] {
  if (!v || typeof v !== 'object') return [];
  return Object.values(v as Record<string, unknown>).flatMap(strings);
}

type Raw = Record<string, unknown> & { id: string };

/** Every searchable string of one taxonomy entry with its weight. */
function termsOf(e: Raw): [string, number][] {
  const out: [string, number][] = [];
  out.push([e.id.replace(/_/g, ' '), VERIFIED]);
  if (typeof e.name === 'string') for (const part of e.name.split(/[/,]/)) out.push([part, NAME_WEIGHT]);
  for (const t of langTerms(e.synonyms)) out.push([t, VERIFIED]);
  for (const t of langTerms(e.synonyms_unverified)) out.push([t, UNVERIFIED]);
  return out;
}

export function buildSearchIndex(tax: Taxonomy, catalog: CatalogCell[]): SearchIndex {
  const wordTerms = new Map<string, Entry[]>();
  const cjkTerms = new Map<string, Entry[]>();
  let maxWords = 1;
  let maxCjk = 1;
  const add = (term: string, entry: Entry) => {
    const k = termKey(term);
    if (!k || !k.key) return;
    const map = k.kind === 'cjk' ? cjkTerms : wordTerms;
    const list = map.get(k.key) ?? [];
    const dup = list.find((x) => x.axis === entry.axis && x.value === entry.value);
    if (dup) {
      dup.w = Math.max(dup.w, entry.w);
      if (!entry.auto) dup.auto = false;
    }
    else list.push({ ...entry });
    map.set(k.key, list);
    if (k.kind === 'cjk') maxCjk = Math.max(maxCjk, [...k.key].length);
    else maxWords = Math.max(maxWords, k.key.split(' ').length);
  };

  const contexts: Context[] = [];
  const roleAttach = new Map<string, string[]>();
  for (const axis of AXES_WITH_TERMS) {
    for (const [id, raw] of tax.axes[axis]?.values ?? []) {
      const e = raw as Raw;
      for (const [t, w] of termsOf({ ...e, id })) add(t, { axis, value: id, w });
      if (axis === 'role') roleAttach.set(id, strings(e.attach));
    }
  }

  for (const raw of tax.aliases ?? []) {
    const a = raw as Record<string, unknown> & { terms?: unknown };
    const w = a.unverified === true ? UNVERIFIED : VERIFIED;
    contexts.push(...readContexts(a, w));
    const targets = (['role', 'variant', 'element', 'attach', 'intensity', 'style'] as Axis[]).filter(
      (ax) => typeof a[ax] === 'string',
    );
    for (const t of langTerms(a.terms)) for (const ax of targets) add(t, { axis: ax, value: a[ax] as string, w });
  }

  // effect-level words: the variant part of the id, and statuses (status/<id>)
  const ids = new Set(catalog.map((c) => c.id));
  for (const id of ids) {
    const [role, variant] = id.split('/');
    if (role !== 'status' && variant) add(variant.replace(/_/g, ' '), { axis: 'variant', value: id, w: VERIFIED, auto: true });
  }
  for (const [sid, raw] of tax.statuses) {
    const id = `status/${sid}`;
    if (!ids.has(id)) continue;
    for (const [t, w] of termsOf({ ...(raw as Raw), id: sid })) add(t, { axis: 'variant', value: id, w, auto: true });
  }

  const vocabulary = new Set<string>(ids);
  for (const axis of [...AXES_WITH_TERMS, 'lifecycle', 'camera', 'perf'])
    for (const id of tax.axes[axis]?.values.keys() ?? []) vocabulary.add(id);
  for (const id of tax.statuses.keys()) vocabulary.add(`status/${id}`);

  return {
    cells: catalog,
    contexts,
    wordTerms,
    cjkTerms,
    maxWords,
    maxCjk,
    roleAttach,
    vocabulary: [...vocabulary].sort(),
  };
}

/** Cyrillic words the index does not know are retried with up to 3 letters cut off (телепортация -> телепорт). */
function lookupWord(index: SearchIndex, key: string): Entry[] | undefined {
  const hit = index.wordTerms.get(key);
  if (hit || !/^\p{Script=Cyrillic}{6,}$/u.test(key)) return hit;
  for (let cut = 1; cut <= 3 && key.length - cut >= 5; cut++) {
    const h = index.wordTerms.get(key.slice(0, -cut));
    if (h) return h;
  }
  return undefined;
}

type Match = { entries: Entry[]; len: number };

/** A word that is the very id of an element or role ("fire", "lightning") and also the name of another variant
 * (status/burn lists "fire", chain/lightning ends in "lightning") means the element or role: the auto variant entry
 * is dropped from that match. A status named like the word itself (status/poison for "poison") stays. */
function dropShadowed(entries: Entry[], key: string): Entry[] {
  const named = entries.some((e) => e.axis !== 'variant' && e.value.replace(/_/g, ' ') === key);
  if (!named) return entries;
  return entries.filter((e) => !(e.axis === 'variant' && e.auto && e.value !== `status/${key.replace(/ /g, '_')}`));
}

/** Roles that only describe how an effect sits ("healing aura" is a heal, not an aura): they count less beside another role. */
const MODIFIER_ROLES = new Set(['aura']);
const MODIFIER_FACTOR = 0.4;

// Resolve the verb before dropping articles and stemming the plural noun.
// Preserve "leaves in the wind", "a trail of leaves" and standalone "leaves".
const departure = /\bleaves(?=\s+(?:(?:behind\s+)?(?:a|an)|the|its|their|(?:(?:muddy|wet|snowy|animal|fox|horse)\s+)?(?:(?:foot|paw|hoof|boot)[ -]?prints?|tracks?)|smoke|scorch\s+marks?|sparks?)\b)/giu;

/**
 * Latin/Cyrillic: greedy longest match over stemmed tokens.
 * CJK: every dictionary substring is a match, then a shorter match inside a longer one drops the entries on axes
 * the longer one already covers. So 冰霜新星 (role nova) keeps its 冰霜 (element ice), but 火球术 does not also count 火球.
 */
function matchTerms(index: SearchIndex, phrase: string): Match[] {
  const found: Match[] = [];
  for (const seg of segment(phrase.replace(departure, 'leave'))) {
    if (seg.kind === 'words') {
      const t = seg.tokens;
      for (let i = 0; i < t.length; ) {
        let step = 1;
        for (let n = Math.min(index.maxWords, t.length - i); n >= 1; n--) {
          const entries = n === 1 ? lookupWord(index, t[i]!) : index.wordTerms.get(t.slice(i, i + n).join(' '));
          if (entries) {
            found.push({ entries: dropShadowed(entries, n === 1 ? t[i]! : t.slice(i, i + n).join(' ')), len: n });
            step = n;
            break;
          }
        }
        i += step;
      }
    } else {
      const chars = [...seg.text];
      const spans: { from: number; to: number; entries: Entry[] }[] = [];
      for (let i = 0; i < chars.length; i++)
        for (let n = Math.min(index.maxCjk, chars.length - i); n >= 1; n--) {
          const entries = index.cjkTerms.get(chars.slice(i, i + n).join(''));
          if (entries) spans.push({ from: i, to: i + n, entries });
        }
      for (const s of spans) {
        const outer = spans.filter((o) => o.to - o.from > s.to - s.from && o.from <= s.from && o.to >= s.to);
        const covered = new Set(outer.flatMap((o) => o.entries.map((e) => e.axis)));
        const kept = s.entries.filter((e) => !covered.has(e.axis));
        const n = s.to - s.from;
        if (kept.length) found.push({ entries: kept, len: n === 1 ? 1 : 1 + (n - 1) * 0.1 });
      }
    }
  }
  return found;
}

/** Only a complete snake_case FXIR reference is a lookup. Mixed text still uses phrase search. */
export function exactReference(phrase: string): { id: string; element?: string } | undefined {
  const match = /^([a-z][a-z0-9_]*\/[a-z][a-z0-9_]*)(?::([a-z][a-z0-9_]*))?$/.exec(phrase.trim());
  return match ? { id: match[1]!, element: match[2] } : undefined;
}

export type SearchOptions = { style?: string; element?: string; role?: string; limit?: number };

export function searchEffects(index: SearchIndex, phrase: string, opts: SearchOptions = {}): SearchHit[] {
  const limit = opts.limit ?? 10;
  if (typeof phrase !== 'string' || limit <= 0) return [];

  // best strength per (axis, value)
  const best = new Map<string, number>();
  const exact = exactReference(phrase);
  if (exact) {
    best.set('variant:' + exact.id, VERIFIED);
    if (exact.element) best.set('element:' + exact.element, VERIFIED);
  }
  for (const { entries, len } of exact ? [] : matchTerms(index, phrase)) {
    const boost = 1 + EXTRA_WORD * (Math.max(1, len) - 1);
    for (const e of entries) {
      const k = `${e.axis}:${e.value}`;
      best.set(k, Math.max(best.get(k) ?? 0, e.w * boost));
    }
  }
  if (!exact) {
    for (const { variant, element, weight } of matchContexts(index.contexts ?? [], phrase)) {
      // Two independent clues identify the variant. Its role and optional
      // palette count once. Repeating a clue cannot increase the score.
      const w = weight * (1 + EXTRA_WORD);
      const role = variant.split('/')[0]!;
      const include = (key: string, value: number) => best.set(key, Math.max(best.get(key) ?? 0, value));
      include('variant:' + variant, 2 * w);
      include('role:' + role, w);
      if (element) include('element:' + element, w);
    }
  }
  if (best.size === 0) return [];
  const roles = [...best.keys()].filter((k) => k.startsWith('role:'));
  if (roles.some((k) => !MODIFIER_ROLES.has(k.slice(5))))
    for (const r of MODIFIER_ROLES) if (best.has(`role:${r}`)) best.set(`role:${r}`, best.get(`role:${r}`)! * MODIFIER_FACTOR);

  const hits: (SearchHit & { demand: number; rank: number })[] = [];
  for (const c of index.cells) {
    if (exact && (c.id !== exact.id || (exact.element && c.element !== exact.element))) continue;
    if (opts.style && c.style !== opts.style) continue;
    if (opts.element && c.element !== opts.element) continue;
    const role = c.id.split('/')[0]!;
    if (opts.role && role !== opts.role) continue;

    const matched: string[] = [];
    let score = 0;
    const take = (axis: Axis, value: string) => {
      const w = best.get(`${axis}:${value}`);
      if (w === undefined) return false;
      score += w * AXIS_WEIGHT[axis];
      matched.push(`${axis}:${value}`);
      return true;
    };
    const gotVariant = take('variant', c.id);
    const gotRole = take('role', role);
    const gotElement = take('element', c.element);
    take('intensity', c.intensity);
    take('style', c.style);
    for (const a of index.roleAttach.get(role) ?? []) take('attach', a);

    // intensity, style and attach alone say too little to list a cell; role, variant or element must match
    if (!(gotVariant || gotRole || gotElement)) continue;
    const demand = c.demand ?? 0;
    hits.push({
      key: c.key,
      id: c.id,
      element: c.element,
      style: c.style,
      intensity: c.intensity,
      score: Math.round((score + demand * DEMAND_TIEBREAK) * 1e4) / 1e4,
      matched,
      demand,
      rank: c.rank ?? Number.MAX_SAFE_INTEGER,
    });
  }
  hits.sort((a, b) => b.score - a.score || b.demand - a.demand || a.rank - b.rank || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return hits.slice(0, limit).map(({ demand: _d, rank: _r, ...h }) => h);
}

/** "Did you mean": up to 3 known ids or axis values close to a mistyped one (`projectle` -> `projectile`). */
export function suggest(index: SearchIndex, unknownId: string): string[] {
  return suggestIds(unknownId, index.vocabulary);
}
