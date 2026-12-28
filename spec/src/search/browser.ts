import type { SearchIndex } from './phrases';

// Limit the browser index to public search fields. In particular, do not
// pass through factory metadata or the raw YAML objects.
export function publicIndex(index: SearchIndex) {
  const { wordTerms, cjkTerms, contexts, maxWords, maxCjk, roleAttach, vocabulary } = index;
  const cells = index.cells.map(({ id, style, element, intensity, key, rank, demand }) => ({
    id,
    style,
    element,
    intensity,
    key,
    rank,
    demand,
  }));
  return {
    cells,
    contexts,
    wordTerms: [...wordTerms],
    cjkTerms: [...cjkTerms],
    roleAttach: [...roleAttach],
    maxWords,
    maxCjk,
    vocabulary,
  };
}

export function readIndexData(json: ReturnType<typeof publicIndex>): SearchIndex {
  return {
    ...json,
    contexts: json.contexts ?? [],
    wordTerms: new Map(json.wordTerms),
    cjkTerms: new Map(json.cjkTerms),
    roleAttach: new Map(json.roleAttach),
  };
}
