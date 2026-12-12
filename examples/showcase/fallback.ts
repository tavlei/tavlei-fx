import { combos, agentPrompt, starterCommand } from './recipes';

export function showFallback(linked?: { shot?: string; layers?: string } | null) {
  const panel = document.createElement('main');
  panel.className = 'fallback';
  panel.innerHTML = `
    <div>
      <strong>Tavlei FX</strong>
      <h1>3D preview unavailable</h1>
      <p>The browser could not start the renderer. Try a browser with WebGL 2 and hardware acceleration enabled.</p>
      <button>Retry</button>
      <h2>Take a combo into your game</h2>
      <label>Combo<select></select></label>
      <label>Starter command<textarea readonly rows="3"></textarea></label>
      <p>Run in the Tavlei FX checkout after <code>npm ci</code>.</p>
      <label>AI prompt<textarea readonly rows="7"></textarea></label>
    </div>`;
  const picker = panel.querySelector('select')!;
  const command = panel.querySelectorAll('textarea')[0]!;
  const prompt = panel.querySelectorAll('textarea')[1]!;
  panel.querySelector('button')!.onclick = () => location.reload();
  for (const [key, name] of combos) {
    const custom = key === linked?.shot && linked.layers;
    picker.add(new Option(custom ? name + ' (shared layers)' : name, key));
  }
  picker.value = linked?.shot ?? 'void';
  function update() {
    const key = picker.value;
    const mask = linked?.shot === key ? linked.layers : undefined;
    command.value = starterCommand(key, mask);
    prompt.value = agentPrompt(key, mask);
  }
  picker.onchange = update;
  for (const field of [command, prompt]) field.onfocus = () => field.select();
  update();
  document.body.replaceChildren(panel);
}
