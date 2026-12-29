// Pass just a catalog selection. Local coordinates stay in the viewer.
const labels = { en: 'Place on model', ru: 'На своей модели', ja: 'モデルに配置', zh: '在模型上试用' };
export function placementLink(after, base, lang = 'en') {
  const link = document.createElement('a');
  link.id = 'place-model';
  link.className = 'text';
  link.textContent = labels[lang] ?? labels.en;
  link.hidden = true;
  after.after(link);
  return (row, element, event) => {
    link.hidden = !row || row.id.startsWith('screen/');
    link.removeAttribute('href');
    if (link.hidden) return;
    const query = new URLSearchParams({ fx: row.id + '/' + row.style, element });
    if (event) query.set('event', event);
    link.href = base + '?' + query;
  };
}
