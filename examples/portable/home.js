// The search index is a local classic script. The main UI and the
// generated game calls are shared with the hosted entry point.
import '../home/lookup.js';

const library = document.getElementById('library');
const { variants } = globalThis.TavleiCatalog;
const ids = [...new Set(variants.map((row) => row.id))].sort();
let group;
for (const id of ids) {
  const role = id.split('/')[0];
  if (!group || group.label !== role) {
    group = document.createElement('optgroup');
    group.label = role;
    library.append(group);
  }
  group.append(new Option(id, id));
}
library.onchange = () => {
  if (!library.value) return;
  document.getElementById('phrase').value = library.value;
  document.querySelector('#find button').click();
  library.selectedIndex = 0;
};
library.disabled = false;
