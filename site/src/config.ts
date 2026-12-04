export const LANGS = ['en', 'ru', 'zh', 'ja'] as const;
export type Lang = (typeof LANGS)[number];

/** hreflang value per language (plan 4.4: zh = zh-Hans). */
export const HREFLANG: Record<Lang, string> = { en: 'en', ru: 'ru', zh: 'zh-Hans', ja: 'ja' };

export interface SiteConfig {
  /** Absolute base, always ending with a slash. Nothing is deployed yet. */
  base: string;
  /** robots.txt: let AI training bots crawl. OPEN OWNER QUESTION; default allow is a GUESS. */
  allowTrainingBots: boolean;
  /** Hubs with fewer effects get noindex. N=3 is a GUESS (plan 4.2). */
  hubMinEffects: number;
  /** Languages whose text has no native-speaker check yet get noindex (plan 4.4). Default: all but en. GUESS. */
  noindexLangs: Lang[];
}

export const DEFAULT_CONFIG: SiteConfig = {
  base: 'https://tavlei.com/fx/',
  allowTrainingBots: true,
  hubMinEffects: 3,
  noindexLangs: ['ru', 'zh', 'ja'],
};

export const TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Applebot-Extended', 'PerplexityBot'];
