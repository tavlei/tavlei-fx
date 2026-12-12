import { agentPrompt, combos } from './recipes';

const combo = document.querySelector<HTMLSelectElement>('#combo')!;
const preview = document.querySelector<HTMLAnchorElement>('#open')!;
for (const [key, name] of combos) combo.add(new Option(name, key));
combo.value = 'void';

function selectCombo() {
  const key = combo.value;
  const dir = '../' + key + '-demo';
  preview.href = 'Tavlei-Arena.html?show=' + key;
  document.getElementById('commands')!.textContent = [
    'npm ci', 'npm run arena:starter -- ' + key + ' ' + dir,
    'cd ' + dir, 'npm install', 'npm run dev',
  ].join('\n');
  document.getElementById('prompt')!.textContent = agentPrompt(key);
  document.querySelectorAll('[role=status]').forEach(node => { node.textContent = ''; });
}

combo.onchange = selectCombo;
selectCombo();

document.querySelectorAll<HTMLButtonElement>('button[data-copy]').forEach(button => {
  const id = button.dataset.copy!;
  button.onclick = async () => {
    const key = combo.value;
    const text = document.getElementById(id)!.textContent!;
    try {
      await navigator.clipboard.writeText(text);
      if (key === combo.value) document.getElementById(id + '-status')!.textContent = 'Copied ' + id;
    } catch {
      if (key === combo.value) window.prompt('Copy ' + id, text);
    }
  };
});
