// Rig views (spec/render-rig.json `views`): which camera renders an effect. `side` is the rig's `camera` (the default;
// reference frames use it); other views come from `views`. Mirrored in runtimes/unity-testbed/Assets/Editor/RenderCli.cs.

export const RIG_VIEWS = ['side', 'elevated'] as const;
export type RigView = (typeof RIG_VIEWS)[number];
export type RigCamera = { position: [number, number, number]; lookAt: [number, number, number] };

/** The view to render: an explicit request (`--view`, a list item's `view`) wins, then the effect's `rigView`, then side. */
export function viewFor(fx: { rigView?: RigView }, request?: string): RigView {
  const v = request ?? fx.rigView ?? 'side';
  if (!(RIG_VIEWS as readonly string[]).includes(v)) throw new Error(`unknown view "${v}", expected ${RIG_VIEWS.join(' | ')}`);
  return v as RigView;
}

/** Camera of a view: `side` is `rig.camera` itself; the others are `rig.views[view]`. */
export function cameraFor(rig: { camera: RigCamera; views?: Record<string, unknown> }, view: RigView): RigCamera {
  if (view === 'side') return rig.camera;
  const c = rig.views?.[view] as RigCamera | undefined;
  if (!c) throw new Error(`spec/render-rig.json has no views.${view}`);
  return c;
}
