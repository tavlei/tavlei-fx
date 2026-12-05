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

type PlacementFx = { taxonomy: { lifecycle: string }; emitters: { anchor: string; aim?: boolean }[] };
type Vec3 = [number, number, number];
type PlacementRig = { from: Vec3; to: Vec3; point?: Vec3; singleAnchor?: Vec3 };
const DEFAULT_POINT: Vec3 = [0, 1, 0];
const DEFAULT_SINGLE: Vec3 = [0, 0, 0];

/** A one-shot whose emitters all sit on `source` or all on `target` (no projectile, no `aim`): nothing spans from to. */
export function isSingleAnchor(fx: PlacementFx): boolean {
  if (fx.taxonomy.lifecycle !== 'one_shot' || fx.emitters.length === 0) return false;
  const first = fx.emitters[0]!.anchor;
  return first !== 'projectile' && fx.emitters.every((e) => e.anchor === first && !e.aim);
}

/**
 * Where the rig plays an effect (mirrored in runtimes/unity-testbed/Assets/Editor/RenderCli.cs): loop and compound at
 * `point`; a single-anchor one-shot at `singleAnchor` (centred, on the ground plane); other one-shots from -> to.
 */
export function placementFor(fx: PlacementFx, rig: PlacementRig): { from: Vec3; to: Vec3 } {
  if (fx.taxonomy.lifecycle !== 'one_shot') {
    const p = rig.point ?? DEFAULT_POINT;
    return { from: p, to: p };
  }
  if (isSingleAnchor(fx)) {
    const p = rig.singleAnchor ?? DEFAULT_SINGLE;
    return { from: p, to: p };
  }
  return { from: rig.from, to: rig.to };
}

type FramingRig = { size: [number, number]; fovDegrees: number; from: Vec3; to: Vec3 };

/**
 * Pixel position of a world point in a rig camera (vertical fov, square-pixel aspect, y down, up = +y), the same
 * projection as the harness's THREE.PerspectiveCamera.
 */
export function projectPx(rig: Pick<FramingRig, 'size' | 'fovDegrees'>, cam: RigCamera, p: readonly number[]): { x: number; y: number } {
  const sub = (a: readonly number[], b: readonly number[]) => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
  const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
  const cross = (a: number[], b: number[]) => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
  const norm = (a: number[]) => a.map((x) => x / Math.hypot(...a));
  const f = norm(sub(cam.lookAt, cam.position));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(p, cam.position);
  const [w, h] = rig.size;
  const t = Math.tan((rig.fovDegrees * Math.PI) / 360) * dot(d, f);
  return { x: ((dot(d, r) / (t * (w / h)) + 1) / 2) * w, y: ((1 - dot(d, u) / t) / 2) * h };
}

/**
 * Least distance (px) from `from` and `to` to the left/right frame edge: room for the charge and the impact burst
 * (about 1 world unit across at the rig distance). GUESS by Claude (a quarter of the 512 px frame), not set by the owner.
 */
export const FRAMING_MARGIN_PX = 128;

/** Why a rig's from/to framing leaves too little room in a camera; empty means it is fine. */
export function framingFaults(rig: FramingRig, cam: RigCamera, margin = FRAMING_MARGIN_PX): string[] {
  const out: string[] = [];
  for (const [name, p] of [['from', rig.from], ['to', rig.to]] as const) {
    const { x } = projectPx(rig, cam, p);
    const left = x;
    const right = rig.size[0] - x;
    if (left < margin) out.push(`${name} at x = ${x.toFixed(0)}: ${left.toFixed(0)} px from the left edge (margin ${margin}, guess)`);
    if (right < margin) out.push(`${name} at x = ${x.toFixed(0)}: ${right.toFixed(0)} px from the right edge (margin ${margin}, guess)`);
  }
  return out;
}
