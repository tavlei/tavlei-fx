import { recipes, combos } from '../examples/showcase/recipes';

export function generateCombo(key: string, mask?: string, typed = false) {
  const [, title] = combos.find(([shot]) => shot === key)!;
  const enabled = recipes[key].filter((_, i) => !mask || mask[i] === '1');
  const origin = enabled[0].at;
  const point = (at: number[]) => 'point(' + at.join(', ') + ')';
  const lines = [
    '// Tavlei FX / ' + title + '. Keep fx.update(dt) running through the fade.',
    typed ? "import type { Fx } from 'tavlei-fx/game'" :
      '/** @param {import("tavlei-fx").Fx} fx @param {[number, number, number]} [at] */',
    'export function playCombo(' + (typed ? 'fx: Fx, at: [number, number, number]' : 'fx, at') +
      ' = [' + origin.join(', ') + ']) {',
    '  const [x, y, z] = at',
    ...(typed ? [] : ['  /** @param {number} a @param {number} b @param {number} c @returns {[number, number, number]} */']),
    '  const point = ' + (typed ? '(a: number, b: number, c: number): [number, number, number]' : '(a, b, c)') +
      ' => [x + (a - (' + origin[0] + ')), y + (b - (' + origin[1] + ')), z + (c - (' + origin[2] + '))]',
  ];
  const stops: string[] = [];
  for (const { ref, at, handle, style, impact } of enabled) {
    const pos = point(at);
    if (handle) {
      lines.push(`  const ${handle} = fx.loop('${ref}', ${pos}, { style: '${style}' })`);
      stops.push('    ' + handle + '.stop()');
    } else {
      let call = `  fx.play('${ref}', { at: ${pos}, style: '${style}' })`;
      if (impact) call += `.onHit(() => fx.play('${impact}', { at: point(0, 0.45, 0), style: '${style}' }))`;
      lines.push(call);
    }
  }
  lines.push('  return function stopLoops() {', ...stops, '  }', '}', '');
  return lines.join('\n');
}
