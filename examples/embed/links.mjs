// One URL format for the hosted catalog, downloads and the studies under review.
// Never derive a request path from a raw query value.
const slugPattern = /^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/;
export const sceneName = (name) => (['harbor', 'mage', 'duel'].includes(name) ? name : '');
export function parseSelection(params) {
  const slug = params.get('fx');
  const palette = params.get('element');
  if (!slug || slug.length > 160 || !slugPattern.test(slug)) return;
  if (palette !== null && !/^[a-z0-9_]{1,32}$/.test(palette)) return;
  const [role, variant, style] = slug.split('/');
  const review = params.get('review') === '1';
  const name = variant.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
  const light = params.get('light') === '1';
  const still = params.get('paused') === '1';
  const clear = params.get('transparent') === '1';
  const locale = ['en', 'ru', 'zh', 'ja'].includes(params.get('lang')) ? params.get('lang') : 'en';
  const target = new URLSearchParams(review ? { fx: slug } : { style });
  if (palette) target.set('element', palette);
  const stage = sceneName(params.get('stage'));
  if (stage) target.set('stage', stage);
  const ref = review ? '../preview/' : '../catalog/' + locale + '/effects/' + role + '/' + variant + '/';
  const directory = review ? '../preview/' : '../catalog/';
  return {
    slug,
    palette,
    review,
    stage,
    light,
    still,
    clear,
    locale,
    name,
    directory,
    target: ref + '?' + target,
  };
}

export function embedTag(slug, element, options = {}) {
  const params = new URLSearchParams({ fx: slug, element });
  if (options.review) params.set('review', '1');
  if (options.lang && options.lang !== 'en') params.set('lang', options.lang);
  if (options.light) params.set('light', '1');
  if (sceneName(options.stage)) params.set('stage', options.stage);
  const selection = parseSelection(params);
  if (!selection) throw Error('Unknown effect selection');
  const url = 'https://tavlei.github.io/tavlei-fx/embed/?' + params.toString().replaceAll('&', '&amp;');
  return (
    '<iframe title="Tavlei FX · ' +
    selection.name +
    '" src="' +
    url +
    '" width="480" height="360" style="border:0;max-width:100%" loading="lazy" referrerpolicy="no-referrer"></iframe>'
  );
}
