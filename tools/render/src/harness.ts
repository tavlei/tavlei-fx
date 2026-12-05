// Runs inside headless Chromium (bundled by esbuild). Renders the 12 rig frames and returns PNG data URLs, plus the
// events, particle counts and perf metrics of the run.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { playFx } from '../../../runtimes/web/src/effect';
import { FxBatch } from '../../../runtimes/web/src/batch';
import { texturesReady } from '../../../runtimes/web/src/textures';
import { createRenderer } from '../../../runtimes/web/src/renderer';
import { startClock, type FxEvent, type Fxir } from '@tavlei-fx/spec';
import { cameraFor, placementFor, type RigCamera, type RigView } from './view';
import { DEFAULT_GROUND, makeGround, type Ground } from './ground';

export type Rig = {
  size: [number, number];
  background: string;
  fovDegrees: number;
  camera: RigCamera;
  /** Cameras of the other views (see view.ts); `side` is `camera`. */
  views?: Record<string, unknown>;
  from: [number, number, number];
  to: [number, number, number];
  frames: number;
  /** loop/compound effects play here (from = to = point). */
  point?: [number, number, number];
  /** Single-anchor one-shots (view.ts `isSingleAnchor`) play here: from = to = singleAnchor. Default centred on the ground. */
  singleAnchor?: [number, number, number];
  /** Ground light receiver (ground.ts), drawn only when the effect has lights (and `whenLit` is not false). */
  ground?: Ground;
  /** Background of the light pass (a guess, see spec/render-rig.json). */
  lightBackground?: string;
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STEP = 1 / 60;

/** 'webgl' (default): the stage 0 classic WebGLRenderer, the parity reference. 'webgpu': WebGPURenderer (WebGL2 backend). */
export type HarnessRenderer = 'webgl' | 'webgpu';

/** One events.json entry: the clock event plus the step it came out of (0 for the start events). */
export type EventOut = FxEvent & { step: number };
export type Metrics = { peakParticles: number; drawCalls: number; overdraw: number };
export type RunResult = {
  frames: string[];
  events: EventOut[];
  counts: { frames: { particles: number; systems: number }[] };
  metrics: Metrics;
  /** Two frames one loop period apart (loop/compound with a loop phase, only when asked). */
  seam?: string[];
};


type LiveSystem = {
  particleNum: number;
  particles: { position: THREE.Vector3; size: THREE.Vector3 }[];
  worldSpace: boolean;
  emitter: THREE.Object3D;
};

/** Sum of projected particle quad areas / screen area, every live particle, no clipping or overlap merging. */
function overdrawOf(systems: LiveSystem[], camera: THREE.PerspectiveCamera, size: [number, number]): number {
  const [w, h] = size;
  const pxPerUnitAt1 = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const p = new THREE.Vector3();
  let area = 0;
  for (const sys of systems) {
    for (let i = 0; i < sys.particleNum; i++) {
      const part = sys.particles[i]!;
      p.copy(part.position);
      if (!sys.worldSpace) p.applyMatrix4(sys.emitter.matrixWorld);
      const dist = -p.applyMatrix4(camera.matrixWorldInverse).z;
      if (dist <= camera.near) continue;
      const k = pxPerUnitAt1 / dist;
      area += part.size.x * k * part.size.y * k;
    }
  }
  return area / (w * h);
}

/**
 * Plays the effect with the rig (spec/render-rig.json v1) and returns frames, events, counts and metrics.
 * one_shot: from to. loop: plays at `point`, stop requested after the step where the clock first reaches loop.end.
 * compound: the same; the clock starts the proc phase at t = 0. Stepping runs on after the last frame until the effect
 * is done, so events end with `done`. A ground disc only when the effect has lights.
 */
type Stage = {
  canvas: HTMLCanvasElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  inst: ReturnType<typeof playFx>;
  /** The shared batch the play draws in (the `createFx` path); flushed after every step. */
  batch: FxBatch;
  draw: () => void;
  drawCalls: () => number;
  dispose: () => void;
};

/** Renderer, scene, camera, the effect instance and the ground disc: everything before the first step. */
async function setup(fx: Fxir, rig: Rig, element: string, seed: number, kind: HarnessRenderer, view: RigView, background?: string): Promise<Stage> {
  THREE.ColorManagement.enabled = true;
  const [w, h] = rig.size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const scene = new THREE.Scene();
  // Scene background, not setClearColor: three converts a clear colour for the target bound when it is set (the canvas).
  scene.background = new THREE.Color(background ?? rig.background);
  const camera = new THREE.PerspectiveCamera(rig.fovDegrees, w / h, 0.1, 100);
  const cam = cameraFor(rig, view);
  camera.position.fromArray(cam.position);
  camera.lookAt(new THREE.Vector3().fromArray(cam.lookAt));
  camera.updateMatrixWorld(true);

  let draw: () => void;
  let drawCalls: () => number;
  let dispose: () => void;
  if (kind === 'webgpu') {
    // WebGPURenderer with its WebGL2 backend (headless Chromium has no WebGPU adapter under SwiftShader). With an sRGB
    // output it draws into its own linear half-float target and encodes once at the end, like the composer below.
    const renderer = await createRenderer(canvas, { backend: 'webgl2' });
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    draw = () => renderer.render(scene, camera);
    drawCalls = () => renderer.info.render.drawCalls;
    dispose = () => renderer.dispose();
  } else {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    // FXIR blends in linear light (spec/src/semantics/render.ts): draw into a linear half-float target, then encode to
    // sRGB once in the output pass. Drawing straight to the canvas would blend sRGB-encoded values.
    const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }));
    composer.setPixelRatio(1);
    composer.setSize(w, h);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new OutputPass());
    renderer.info.autoReset = false;
    draw = () => {
      renderer.info.reset();
      composer.render();
    };
    drawCalls = () => renderer.info.render.calls - 1; // minus the output pass quad
    dispose = () => {
      composer.dispose();
      renderer.dispose();
    };
  }

  const place = placementFor(fx, rig);
  // the play draws in a shared batch, as through createFx (made right before the play: the same uuid draw order as a
  // batch the play owns)
  const batch = new FxBatch(kind === 'webgpu' ? 'tsl' : 'glsl');
  scene.add(batch.object);
  const inst = playFx(fx, {
    batch,
    element,
    from: place.from,
    to: place.to,
    seed,
  });
  scene.add(inst.object);
  const ground = rig.ground ?? DEFAULT_GROUND;
  if ((fx.lights ?? []).length > 0 && ground.whenLit !== false) {
    scene.add(makeGround(ground));
  }
  return { canvas, scene, camera, inst, batch, draw, drawCalls, dispose };
}

/** A generator that counts its draws. */
function counted(next: () => number): { next: () => number; n: () => number } {
  let n = 0;
  return { next: () => (n++, next()), n: () => n };
}

/**
 * The seeded stream for a run, positioned where the particle simulation starts. WebGL (the reference): the stage 0
 * stream, setup draws included (pinned bytes). WebGPU: three draws a different number of uuids while setting up and
 * rendering node materials, which would give the particles other random numbers; so the WebGPU run sets up off-stream,
 * and its simulation continues the seeded stream where the reference's setup leaves it (counted by a dry reference
 * setup). Frames render off-stream on both renderers (see `renderRun`). Parity then compares rendering, not two
 * different particle clouds.
 */
async function seeded(fx: Fxir, rig: Rig, element: string, seed: number, kind: HarnessRenderer, view: RigView, background?: string): Promise<{ stage: Stage; offStream: () => number }> {
  const offStream = mulberry32(seed ^ 0x5eed0ff);
  if (kind === 'webgl') {
    Math.random = mulberry32(seed); // whole simulation, instance creation included
    return { stage: await setup(fx, rig, element, seed, kind, view, background), offStream };
  }
  const ref = counted(mulberry32(seed));
  Math.random = ref.next;
  (await setup(fx, rig, element, seed, 'webgl', view, background)).dispose();
  Math.random = offStream;
  const stage = await setup(fx, rig, element, seed, kind, view, background);
  const sim = mulberry32(seed);
  for (let i = 0; i < ref.n(); i++) sim();
  Math.random = sim;
  return { stage, offStream };
}

/** Frame times of a preview video: 0, 1/fps, ... over the whole effect (a loop/compound effect: its start plus two loop cycles). */
function videoTimes(fx: Fxir, fps: number): number[] {
  const loop = fx.phases.find((p) => p.name === 'loop');
  const seconds = fx.taxonomy.lifecycle !== 'one_shot' && loop ? loop.start + 2 * (loop.end - loop.start) : fx.duration;
  return Array.from({ length: Math.ceil(seconds * fps - 1e-9) }, (_, i) => i / fps);
}

async function renderRun(fx: Fxir, rig: Rig, element: string, seed: number, kind: HarnessRenderer = 'webgl', view: RigView = 'side', background?: string, seam = false, video?: { fps: number }): Promise<RunResult> {
  const { stage, offStream } = await seeded(fx, rig, element, seed, kind, view, background);
  const { canvas, camera, inst, drawCalls, dispose } = stage;
  // Every frame renders off the simulation stream, on both renderers: a renderer may draw random numbers lazily on its
  // first frame (WebGLRenderer makes a uuid'd DFG LUT DataTexture for the lit ground's MeshStandardMaterial: 8 draws),
  // and the particles emitted after that frame would then differ per renderer.
  const draw = async () => {
    // WebGPURenderer updates per-frame node uniforms (light intensity, colour, position) only when its node frame
    // advances, which its own requestAnimationFrame loop does; drawing frames back to back without yielding kept the
    // lights at their first-frame values. Wait one animation frame, as a real app's render loop does.
    if (kind === 'webgpu') await new Promise<void>((done) => requestAnimationFrame(() => done()));
    const sim = Math.random;
    Math.random = offStream;
    try {
      stage.draw();
    } finally {
      Math.random = sim;
    }
  };
  await texturesReady(); // `{ file }` textures load before the first frame, so renders are deterministic
  const oneShot = fx.taxonomy.lifecycle === 'one_shot';

  const loop = fx.phases.find((p) => p.name === 'loop');
  let stopped = oneShot || !loop || !!video; // video: a loop plays on unstopped for its cycles
  const startCount = startClock(fx).events.length;
  const events: EventOut[] = [];
  let steps = 0;
  const step = () => {
    const ev = inst.step(STEP);
    stage.batch.flush();
    steps++;
    ev.forEach((e, i) => events.push({ ...e, step: steps === 1 && i < startCount ? 0 : steps }));
    if (!stopped && steps / 60 >= loop!.end - 1e-9) {
      inst.stop();
      stopped = true;
    }
  };

  const systems = (inst as unknown as { systems: LiveSystem[] }).systems;
  const frames: string[] = [];
  const counts: { particles: number; systems: number }[] = [];
  let peak = { particles: -1, drawCalls: 0, overdraw: 0 };
  const times = video ? videoTimes(fx, video.fps) : Array.from({ length: rig.frames }, (_, i) => (fx.duration * (i + 0.5)) / rig.frames);
  for (const t of times) {
    const target = Math.floor(t / STEP + 1e-9); // rounded down to whole steps
    while (steps < target) step();
    const particles = systems.reduce((n, s) => n + s.particleNum, 0);
    counts.push({ particles, systems: systems.length });
    await draw();
    frames.push(canvas.toDataURL('image/png'));
    if (particles > peak.particles) peak = { particles, drawCalls: drawCalls(), overdraw: overdrawOf(systems, camera, rig.size) };
  }
  const cap = Math.ceil(fx.duration * 60) + 600;
  while (!video && !inst.done && steps < cap) step();
  dispose();
  const metrics = { peakParticles: Math.max(0, peak.particles), drawCalls: peak.drawCalls, overdraw: Number(peak.overdraw.toFixed(4)) };
  const out: RunResult = { frames, events, counts: { frames: counts }, metrics };
  if (seam && fx.taxonomy.lifecycle !== 'one_shot' && loop) out.seam = await seamFrames(fx, rig, element, seed, kind, view, background, loop);
  return out;
}

/**
 * Loop seam: a second play that is never stopped; frames at loop.start + 0.5 * period and one period later, where
 * period = loop.end - loop.start. The clock wraps at loop.end, so both frames sit at the same timeline position.
 */
async function seamFrames(fx: Fxir, rig: Rig, element: string, seed: number, kind: HarnessRenderer, view: RigView, background: string | undefined, loop: { start: number; end: number }): Promise<string[]> {
  const { stage, offStream } = await seeded(fx, rig, element, seed, kind, view, background);
  const period = loop.end - loop.start;
  const first = loop.start + 0.5 * period;
  let steps = 0;
  const out: string[] = [];
  for (const t of [first, first + period]) {
    const target = Math.floor(t / STEP + 1e-9);
    while (steps < target) {
      stage.inst.step(STEP);
      stage.batch.flush();
      steps++;
    }
    if (kind === 'webgpu') await new Promise<void>((done) => requestAnimationFrame(() => done()));
    const sim = Math.random;
    Math.random = offStream;
    try {
      stage.draw();
    } finally {
      Math.random = sim;
    }
    out.push(stage.canvas.toDataURL('image/png'));
  }
  stage.dispose();
  return out;
}

(window as unknown as { renderRun: typeof renderRun }).renderRun = renderRun;
