import { isSingleAnchor, placementFor } from '../tools/render/src/view';
import type { Fxir } from '../spec/src/fxir';

// The browser, CLI and MCP must use the same attachment and motion rules.
// In particular a homing missile must keep a live target after launch.
export function gameplayRow(fx: Fxir, rig: Parameters<typeof placementFor>[1]) {
  return {
    id: fx.id,
    style: fx.style,
    lifecycle: fx.taxonomy.lifecycle,
    attach: fx.taxonomy.attach,
    elements: Object.keys(fx.elements),
    single: isSingleAnchor(fx),
    ...(fx.motion?.kind === 'homing' ? { homing: true } : {}),
    ...placementFor(fx, rig),
  };
}
