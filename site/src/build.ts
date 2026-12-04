import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DEFAULT_CONFIG, type SiteConfig } from './config';
import type { SiteData } from './data';
import { buildPages, type Page } from './pages';
import { renderHtml, renderLlmsFull, renderLlmsTxt, renderMarkdown, renderRobots, renderSitemap } from './render';

export interface Built { files: Map<string, string>; pages: Page[]; }

/** Pure build: file path (relative to dist) to content. */
export function buildSite(data: SiteData, config: Partial<SiteConfig> = {}): Built {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const pages = buildPages(data, cfg);
  const files = new Map<string, string>();
  for (const p of pages) {
    files.set(`${p.path}index.html`, renderHtml(p, pages, cfg));
    files.set(`${p.path}index.md`, renderMarkdown(p, cfg));
  }
  files.set('sitemap.xml', renderSitemap(pages, cfg));
  files.set('robots.txt', renderRobots(cfg));
  files.set('llms.txt', renderLlmsTxt(pages, cfg, data.effects.length));
  files.set('llms-full.txt', renderLlmsFull(pages, cfg));
  return { files, pages };
}

export function writeSite(files: Map<string, string>, dist: string): void {
  rmSync(dist, { recursive: true, force: true });
  for (const [rel, text] of files) {
    const out = resolve(dist, rel);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, text);
  }
}
