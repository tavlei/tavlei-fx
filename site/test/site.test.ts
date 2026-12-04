import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildSite, type Built } from '../src/build';
import { LANGS } from '../src/config';
import { loadSiteData, type SiteData } from '../src/data';
import { checkHreflang, checkLinks, checkSitemap, htmlFiles } from '../src/validate';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
let data: SiteData;
let built: Built;
beforeAll(() => { data = loadSiteData(root); built = buildSite(data); });

const mainText = (html: string) => {
  const main = /<main>([\s\S]*)<\/main>/.exec(html)![1]!;
  return [...main.matchAll(/<(h1|h2|p|li)[^>]*>([\s\S]*?)<\/\1>/g)]
    .map((m) => m[2]!.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
};
const mdText = (md: string) => md.split('\n').filter((l) => l.trim())
  .map((l) => l.replace(/^#{1,2} /, '').replace(/^- /, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'));

describe('site build', () => {
  it('has one effect page per id per language', () => {
    const effectPages = built.pages.filter((p) => p.kind === 'effect');
    expect(data.effects.length).toBeGreaterThan(100);
    expect(effectPages.length).toBe(data.effects.length * LANGS.length);
    expect(new Set(effectPages.map((p) => p.path)).size).toBe(effectPages.length);
  });

  it('writes an html page and an md twin for every page', () => {
    for (const p of built.pages) {
      expect(built.files.has(`${p.path}index.html`)).toBe(true);
      expect(built.files.has(`${p.path}index.md`)).toBe(true);
    }
  });

  it('has complete, reciprocal hreflang sets', () => {
    expect(checkHreflang(built.files)).toEqual([]);
  });

  it('negative control: removing a language breaks hreflang', () => {
    const files = new Map(built.files);
    for (const k of [...files.keys()]) if (k.startsWith('ja/')) files.delete(k);
    expect(checkHreflang(files).length).toBeGreaterThan(0);
    const one = new Map(built.files);
    one.delete('ru/effects/impact/spark/index.html');
    expect(checkHreflang(one).length).toBeGreaterThan(0);
  });

  it('resolves every internal link (negative control: a broken one is caught)', () => {
    expect(checkLinks(built.files)).toEqual([]);
    const files = new Map(built.files);
    files.set('en/index.md', files.get('en/index.md')! + '\n- [x](/fx/en/nope/index.md)\n');
    expect(checkLinks(files).length).toBe(1);
  });

  it('keeps every sitemap URL under https://tavlei.com/fx/', () => {
    expect(checkSitemap(built.files)).toEqual([]);
    const xml = built.files.get('sitemap.xml')!;
    expect(xml).toContain('hreflang="zh-Hans"');
    expect(xml).toContain('hreflang="x-default"');
    expect(checkSitemap(new Map([...built.files, ['sitemap.xml', xml.replace('https://tavlei.com/fx/en/', 'https://example.com/en/')]])).length).toBeGreaterThan(0);
  });

  it('lists every hub in llms.txt, md links resolve', () => {
    const txt = built.files.get('llms.txt')!;
    for (const p of built.pages.filter((q) => q.lang === 'en' && (q.kind === 'role' || q.kind === 'element'))) {
      expect(txt).toContain(`https://tavlei.com/fx/${p.path}index.md`);
    }
    expect(Buffer.byteLength(txt)).toBeLessThan(8192); // guess budget from plan T3
    expect(built.files.get('llms-full.txt')!.length).toBeGreaterThan(txt.length);
  });

  it('md twin matches the main text of the page', () => {
    for (const [key, html] of htmlFiles(built.files)) {
      expect(mdText(built.files.get(key.replace('.html', '.md'))!), key).toEqual(mainText(html));
    }
  });

  it('every html page points at its md twin and llms.txt', () => {
    for (const [, html] of htmlFiles(built.files)) {
      expect(html).toContain('type="text/markdown"');
      expect(html).toContain('/llms.txt');
    }
  });

  it('emits JSON-LD per page type and no VideoObject without a render', () => {
    const ld = (k: string) => JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(built.files.get(k)!)![1]!);
    const types = (k: string) => ld(k)['@graph'].map((x: { '@type': string }) => x['@type']);
    expect(types('en/effects/impact/spark/index.html')).toEqual(['BreadcrumbList', 'SoftwareSourceCode']);
    expect(types('en/effects/impact/index.html')).toContain('CollectionPage');
    expect(types('en/index.html')).toEqual(['WebSite']);
    for (const [k, h] of htmlFiles(built.files)) expect(h, k).not.toContain('VideoObject');
  });

  it('robots.txt follows the training-bot flag', () => {
    expect(built.files.get('robots.txt')).not.toContain('GPTBot');
    const closed = buildSite(data, { allowTrainingBots: false }).files.get('robots.txt')!;
    expect(closed).toContain('User-agent: GPTBot');
    expect(closed).toContain('Sitemap: https://tavlei.com/fx/sitemap.xml');
  });

  it('marks placeholders and does not invent video or code', () => {
    const html = built.files.get('en/effects/impact/spark/index.html')!;
    expect(html).toContain('data-placeholder="true"');
    expect(html).not.toContain('<video');
  });

  it('puts synonyms of the page language only', () => {
    const ru = built.files.get('ru/effects/impact/spark/index.md')!;
    expect(ru).toContain('попадание');
    expect(ru).not.toContain('hit flash');
  });
});
