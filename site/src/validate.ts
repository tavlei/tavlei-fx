import { HREFLANG, LANGS } from './config';

const defaultBase = 'https://tavlei.com/fx/';

export function htmlFiles(files: Map<string, string>) { return [...files].filter(([k]) => k.endsWith('index.html')); }

function head(html: string) { return html.slice(0, html.indexOf('</head>')); }

export function alternatesOf(html: string): { hreflang: string; href: string }[] {
  return [...head(html).matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => ({ hreflang: m[1]!, href: m[2]! }));
}

/** Every page lists all languages plus x-default, the targets exist, and every target lists the same set. */
export function checkHreflang(files: Map<string, string>, BASE = defaultBase): string[] {
  const errs: string[] = [];
  const want = [...LANGS.map((l) => HREFLANG[l]), 'x-default'];
  const sets = new Map<string, string>();
  for (const [key, html] of htmlFiles(files)) {
    const alts = alternatesOf(html);
    sets.set(BASE + key.replace(/index\.html$/, ''), JSON.stringify(alts.map((a) => `${a.hreflang}=${a.href}`).sort()));
  }
  for (const [key, html] of htmlFiles(files)) {
    const self = BASE + key.replace(/index\.html$/, '');
    const alts = alternatesOf(html);
    const have = alts.map((a) => a.hreflang);
    for (const w of want) if (!have.includes(w)) errs.push(`${key}: missing hreflang ${w}`);
    if (!alts.some((a) => a.href === self)) errs.push(`${key}: not in its own hreflang set`);
    for (const a of alts) {
      if (!a.href.startsWith(BASE)) { errs.push(`${key}: hreflang ${a.hreflang} outside base`); continue; }
      const rel = a.href.slice(BASE.length) + 'index.html';
      if (!files.has(rel)) errs.push(`${key}: hreflang ${a.hreflang} target missing: ${a.href}`);
      else if (sets.get(a.href) !== sets.get(self)) errs.push(`${key}: hreflang set differs from ${a.href}`);
    }
  }
  return errs;
}

/** Internal links (`/fx/...`) in html and md resolve to a built file. */
export function checkLinks(files: Map<string, string>, BASE = defaultBase, destinations: string[] = []): string[] {
  const PREFIX = new URL(BASE).pathname;
  const errs: string[] = [];
  const resolveLink = (href: string) => {
    let rel = href.slice(PREFIX.length).split(/[?#]/)[0]!;
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    return rel;
  };
  for (const [key, text] of files) {
    const hrefs: string[] = [];
    if (key.endsWith('.html')) for (const m of text.matchAll(/<a [^>]*href="([^"]+)"/g)) hrefs.push(m[1]!);
    if (key.endsWith('.md') && key !== 'llms.txt') for (const m of text.matchAll(/\]\(([^)]+)\)/g)) hrefs.push(m[1]!);
    for (const h of hrefs) {
      if (/^https?:/.test(h)) { if (!h.startsWith(BASE) && !destinations.some(d => h.split(/[?#]/)[0] === d || h.startsWith(d + '/'))) errs.push(`${key}: external link ${h}`); continue; }
      if (!h.startsWith(PREFIX)) { errs.push(`${key}: bad internal link ${h}`); continue; }
      let rel = resolveLink(h);
      if (rel.endsWith('index.html') && h.endsWith('.md')) rel = h.slice(PREFIX.length);
      if (!files.has(rel)) errs.push(`${key}: broken link ${h}`);
    }
  }
  return errs;
}

export function checkSitemap(files: Map<string, string>, BASE = defaultBase): string[] {
  const xml = files.get('sitemap.xml') ?? '';
  const urls = [...xml.matchAll(/(?:<loc>|href=")([^<"]+)/g)].map((m) => m[1]!);
  const errs = urls.filter((u) => !u.startsWith(BASE)).map((u) => `sitemap: URL outside ${BASE}: ${u}`);
  for (const u of [...xml.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]!)) {
    if (!files.has(u.slice(BASE.length) + 'index.html')) errs.push(`sitemap: no page for ${u}`);
  }
  return errs;
}

export function validate(files: Map<string, string>, base = defaultBase, destinations: string[] = []): string[] {
  return [...checkHreflang(files, base), ...checkLinks(files, base, destinations), ...checkSitemap(files, base)];
}
