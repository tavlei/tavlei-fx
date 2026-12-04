// Runs inside headless Chromium (bundled by esbuild in glsl.test.ts; the GLSL comes from Node as arguments). Compiles tavlei-fx GLSL fragments with the classic
// three.js WebGLRenderer (ShaderMaterial, GLSL ES 3.00 on WebGL2) and reads value noise back from a render target.
import * as THREE from 'three';

// The wrapper the T3 hook (runtimes/web/src/material-hook.ts) puts around `tfxFragment`: the same struct, inputs from
// varyings, the result straight to the colour output.
const STRUCT =
  'struct TfxParticleInputs { vec2 uv; vec2 uv2; float frameBlend; vec4 color; float age; float ndotv; float depthFade; vec2 screenUv; };';
const VERTEX = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const wrap = (body: string, main: string) => `${STRUCT}\nvarying vec2 vUv;\n${body}\nvoid main() {\n${main}\n}\n`;

const renderer = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false });
renderer.setSize(8, 8, false);
renderer.debug.checkShaderErrors = true;
const camera = new THREE.OrthographicCamera();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const scene = new THREE.Scene().add(quad);
const texel = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
texel.needsUpdate = true;

type UniformTypes = Record<string, string>;
function uniforms(types: UniformTypes): Record<string, THREE.IUniform> {
  const u: Record<string, THREE.IUniform> = {};
  for (const [name, type] of Object.entries(types))
    u[name] = new THREE.Uniform(type === 'sampler2D' ? texel : type === 'vec4' ? new THREE.Vector4() : 0);
  return u;
}

/** Shader errors per fragment (empty when it compiles and links). */
function compile(fragments: string[], types: UniformTypes): string[][] {
  return fragments.map((body) => {
    const errors: string[] = [];
    renderer.debug.onShaderError = (gl, _program, vs, fs) => {
      for (const s of [vs, fs]) {
        const log = gl.getShaderInfoLog(s);
        if (log && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) errors.push(log.trim());
      }
      if (!errors.length) errors.push('program link failed');
    };
    const m = new THREE.ShaderMaterial({
      uniforms: uniforms(types),
      vertexShader: VERTEX,
      fragmentShader: wrap(
        body,
        '  gl_FragColor = tfxFragment(TfxParticleInputs(vUv, vUv, 0.5, vec4(1.0), 0.5, 1.0, 1.0, vUv));',
      ),
    });
    quad.material = m;
    renderer.render(scene, camera);
    m.dispose();
    return errors;
  });
}

/** fbm value noise at each (u, v) of `points`, as bytes 0..255 read from an RGBA8 target (one pixel per point). */
function noise(points: number[], octaves: number, seed: number, fragment: string, types: UniformTypes): number[] {
  const n = points.length / 2;
  const target = new THREE.WebGLRenderTarget(n, 1, { type: THREE.UnsignedByteType });
  const pts = Array.from({ length: n }, (_, i) => new THREE.Vector2(points[2 * i], points[2 * i + 1]));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...uniforms(types), tfxPts: { value: pts }, tfxOctaves: { value: octaves }, tfxSeed: { value: seed } },
    vertexShader: VERTEX,
    fragmentShader: wrap(
      `uniform vec2 tfxPts[${n}];\nuniform float tfxOctaves;\nuniform float tfxSeed;\n${fragment}`,
      '  gl_FragColor = vec4(tfxFbm(tfxPts[int(gl_FragCoord.x)], tfxOctaves, tfxSeed), 0.0, 0.0, 1.0);',
    ),
  });
  quad.material = m;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  const px = new Uint8Array(n * 4);
  renderer.readRenderTargetPixels(target, 0, 0, n, 1, px);
  renderer.setRenderTarget(null);
  m.dispose();
  target.dispose();
  return Array.from({ length: n }, (_, i) => px[i * 4]!);
}

Object.assign(window, { compile, noise });
