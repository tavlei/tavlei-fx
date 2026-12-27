import { HREFLANG, TRAINING_BOTS, type SiteConfig } from './config';
import { alternates, type Block, type Page } from './pages';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const sitePath = (cfg: SiteConfig) => new URL(cfg.base).pathname; // '/fx/'
const htmlHref = (cfg: SiteConfig, href: string) => sitePath(cfg) + href;
const mdHref = (cfg: SiteConfig, href: string) => sitePath(cfg) + (href.endsWith('/') || href === '' ? href + 'index.md' : href);

export function renderMain(blocks: Block[], cfg: SiteConfig): string {
  return blocks.map((b) => {
    if (b.t === 'ul') {
      return '<ul>' + b.items.map((i) => `<li>${i.href !== undefined ? `<a href="${esc(htmlHref(cfg, i.href))}">${esc(i.text)}</a>` : esc(i.text)}</li>`).join('') + '</ul>';
    }
    if (b.t === 'slot') return `<p class="slot" data-placeholder="true">${esc(b.text)}</p>`;
    return `<${b.t}>${esc(b.text)}</${b.t}>`;
  }).join('\n');
}

export function renderMarkdown(page: Page, cfg: SiteConfig): string {
  const body = page.blocks.map((b) => {
    if (b.t === 'h1') return `# ${b.text}`;
    if (b.t === 'h2') return `## ${b.text}`;
    if (b.t === 'ul') return b.items.map((i) => `- ${i.href !== undefined ? `[${i.text}](${mdHref(cfg, i.href)})` : i.text}`).join('\n');
    return b.text;
  }).join('\n\n');
  return body + '\n';
}

export function jsonLd(page: Page, cfg: SiteConfig): object {
  const url = cfg.base + page.path;
  const graph: object[] = [];
  if (page.crumbs.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [...page.crumbs, { name: page.blocks[0] && page.blocks[0].t === 'h1' ? page.blocks[0].text : page.title, path: page.path }]
        .map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: cfg.base + c.path })),
    });
  }
  if (page.kind === 'effect') {
    graph.push({
      '@type': 'SoftwareSourceCode', name: page.blocks[0]!.t === 'h1' ? (page.blocks[0] as { text: string }).text : page.title,
      description: page.description, url, license: 'https://opensource.org/licenses/MIT', inLanguage: page.lang,
      ...(page.keywords.length ? { keywords: page.keywords.join(', ') } : {}),
    });
  } else if (page.kind === 'root' || page.kind === 'home') {
    graph.push({ '@type': 'WebSite', name: 'tavlei-fx', url, description: page.description, ...(page.lang ? { inLanguage: page.lang } : {}) });
  } else {
    graph.push({ '@type': 'CollectionPage', name: page.title, description: page.description, url, ...(page.lang ? { inLanguage: page.lang } : {}) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function renderHtml(page: Page, pages: Page[], cfg: SiteConfig): string {
  const url = cfg.base + page.path;
  const alts = alternates(page, pages, cfg.base);
  const nav = page.crumbs.length
    ? `<nav aria-label="breadcrumb">${page.crumbs.map((c) => `<a href="${esc(htmlHref(cfg, c.path))}">${esc(c.name)}</a>`).join(' / ')}</nav>`
    : '';
  const langNav = page.lang
    ? `<nav aria-label="languages">${alts.filter((a) => a.hreflang !== 'x-default').map((a) => `<a href="${esc(new URL(a.url).pathname)}" hreflang="${a.hreflang}">${a.hreflang}</a>`).join(' ')}</nav>`
    : '';
  return `<!doctype html>
<html lang="${page.lang ? HREFLANG[page.lang] : 'en'}">
<head>
<meta charset="utf-8">
<!-- Agents: this page has a Markdown twin (index.md next to it) and the site index is /llms.txt -->
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${esc(url)}">
<link rel="alternate" type="text/markdown" href="${esc(url + 'index.md')}">
${alts.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.url)}">`).join('\n')}
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(jsonLd(page, cfg)).replace(/</g, '\\u003c')}</script>
</head>
<body>
${nav}
${langNav}
<main>
${renderMain(page.blocks, cfg)}
</main>
</body>
</html>
`;
}

export function renderSitemap(pages: Page[], cfg: SiteConfig): string {
  const urls = pages.map((p) => {
    const alts = alternates(p, pages, cfg.base).map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.url)}"/>`).join('\n');
    return `  <url>\n    <loc>${esc(cfg.base + p.path)}</loc>\n${alts}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

export function renderRobots(cfg: SiteConfig): string {
  const lines = [
    '# GUESS: whether AI training bots may crawl is an open owner question; the default is allow (config allowTrainingBots).',
    'User-agent: *', 'Allow: /', '',
  ];
  if (!cfg.allowTrainingBots) for (const b of TRAINING_BOTS) lines.push(`User-agent: ${b}`, 'Disallow: /', '');
  lines.push(`Sitemap: ${cfg.base}sitemap.xml`);
  return lines.join('\n') + '\n';
}

export function renderLlmsTxt(pages: Page[], cfg: SiteConfig, effectCount: number): string {
  const en = pages.filter((p) => p.lang === 'en');
  const link = (p: Page, text: string) => `- [${text}](${cfg.base}${p.path}index.md)`;
  const h1 = (p: Page) => (p.blocks[0] as { text: string }).text;
  const L = [
    '# tavlei-fx',
    '',
    `> Open-source (MIT) library of 3D game VFX for Unity and three.js. ${effectCount} effects, each with a page and a Markdown twin.`,
    '',
    `Each effect id is \`role/variant\`. To find an effect, open the hub of its role or element below, then the effect page (\`.md\`).`,
    `Pages exist in en, ru, zh, ja under ${cfg.base}{lang}/. Install, quickstart and search pages: placeholder (not built yet).`,
    '',
    '## Roles',
    ...en.filter((p) => p.kind === 'role').map((p) => link(p, h1(p))),
    '',
    '## Elements',
    ...en.filter((p) => p.kind === 'element').map((p) => link(p, h1(p))),
    '',
    '## Catalog',
    link(en.find((p) => p.kind === 'catalog')!, 'All effects'),
    `- Full text of every English page: ${cfg.base}llms-full.txt`,
  ];
  return L.join('\n') + '\n';
}

export function renderLlmsFull(pages: Page[], cfg: SiteConfig): string {
  return pages.filter((p) => p.lang === 'en').map((p) => `<!-- ${cfg.base}${p.path} -->\n${renderMarkdown(p, cfg)}`).join('\n---\n\n');
}
