export const byId = (id) => document.getElementById(id);
byId('language').onchange = (event) => {
  location.assign(event.target.value);
};
export const address = (values) => {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(values)) {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  }
  history.replaceState(null, '', url);
};
