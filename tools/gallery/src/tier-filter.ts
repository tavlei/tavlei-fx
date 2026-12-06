// Quality tier filter of the gallery and pick pages: ?tier=S,A (only these tiers), ?tier=all (everything).
// Default: every tier except C (C is hidden by default; tiers come from `npm run factory -- tiers`, thresholds are guesses).
export const TIER_NAMES = ['S', 'A', 'B', 'C', 'unrated'] as const;
export type TierName = (typeof TIER_NAMES)[number];
export const DEFAULT_TIERS: TierName[] = ['S', 'A', 'B', 'unrated'];

export function parseTierFilter(search: string): TierName[] {
  const raw = new URLSearchParams(search).get('tier');
  if (raw === 'all') return [...TIER_NAMES];
  const want = (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is TierName => (TIER_NAMES as readonly string[]).includes(s));
  return want.length > 0 ? want : DEFAULT_TIERS;
}

/** The `?tier=` value for a wanted set ('' = the default). */
export function tierParam(want: TierName[]): string {
  const key = (l: TierName[]) => [...l].sort().join(',');
  if (key(want) === key(DEFAULT_TIERS)) return '';
  if (want.length === TIER_NAMES.length) return 'all';
  return want.join(',');
}

/** Keeps entries whose tier is wanted. An effect missing from the tier list (new, pending) counts as unrated. */
export function applyTierFilter<T>(list: T[], want: TierName[], tierOf: (e: T) => TierName | undefined): T[] {
  return list.filter((e) => want.includes(tierOf(e) ?? 'unrated'));
}
