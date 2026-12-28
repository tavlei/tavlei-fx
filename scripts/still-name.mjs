// Stable public path for the default view and one checked frame for
// each additional authored palette. Pass catalog identifiers only.
export function stillName(slug, defaultElement, element) {
  if (
    typeof element !== 'string' ||
    !/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug) ||
    !/^[a-z0-9_]+$/.test(element)
  )
    throw Error('Invalid poster selection');
  return element === defaultElement ? slug : slug + '.' + element;
}
