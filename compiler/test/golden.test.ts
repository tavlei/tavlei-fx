// Golden snippets per pipeline stage (written once with UPDATE_GOLDEN=1, reviewed by hand, then locked) and the
// generated-file check.
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NODE_ORDER } from '@tavlei-fx/spec';
import * as TSL from 'three/tsl';
import { describe, expect, it } from 'vitest';
import { checkShaders, shaderOutputs } from '../bin/gen-shaders';
import { emitHlsl, hlslStage } from '../src/emit-hlsl';
import { emitTsl, tslStage } from '../src/emit-tsl';
import { NODES, PIPELINE } from '../src/nodes';

const golden = (f: string) => fileURLToPath(new URL(`./golden/${f}`, import.meta.url));
const root = fileURLToPath(new URL('../..', import.meta.url));
const update = process.env.UPDATE_GOLDEN === '1';

describe('golden snippets', () => {
  for (const st of PIPELINE)
    for (const [ext, text] of [['hlsl', hlslStage(st, '')], ['tsl.ts', tslStage(st, '')]] as const)
      it(`${st.name}.${ext} unchanged`, () => {
        const f = golden(`${st.name}.${ext}`);
        if (update || !existsSync(f)) writeFileSync(f, text + '\n');
        expect(text + '\n').toBe(readFileSync(f, 'utf8'));
      });

  it('a golden file exists for every node', () => {
    for (const n of NODE_ORDER) expect(existsSync(golden(`${n}.hlsl`)) && existsSync(golden(`${n}.tsl.ts`))).toBe(true);
  });
});

describe('uber-shader text', () => {
  const hlsl = emitHlsl();
  it('declares one shader_feature_local and one guarded block per node, every parameter once', () => {
    for (const n of NODE_ORDER) {
      const d = NODES[n];
      expect(hlsl).toContain(`#pragma shader_feature_local ${d.keyword}\n`);
      for (const p of d.params) expect(hlsl.match(new RegExp(`^\\s*(float|float4) ${p.name};$`, 'gm'))).toHaveLength(1);
    }
    expect(hlsl).toContain('Shader "Tavlei/FX/Particle"');
    expect(hlsl.match(/#if/g)!.length).toBe(hlsl.match(/#endif/g)!.length);
  });
  it('is deterministic', () => {
    expect(emitHlsl()).toBe(hlsl);
    expect(emitTsl()).toBe(emitTsl());
  });
});

describe('generated files', () => {
  it('are current', () => {
    expect(checkShaders(root)).toEqual([]);
  });

  it('negative control: one edited char makes the check fail', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'tfx-shaders-'));
    try {
      for (const rel of Object.keys(shaderOutputs())) cpSync(join(root, rel), join(tmp, rel), { recursive: true });
      expect(checkShaders(tmp)).toEqual([]);
      const rel = 'runtimes/unity/Shaders/TavleiFxParticle.shader';
      const text = readFileSync(join(tmp, rel), 'utf8');
      writeFileSync(join(tmp, rel), text.replace('ZWrite [_TfxZWrite]', 'ZWrite On'));
      expect(checkShaders(tmp)).toEqual([rel]);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('generated TSL', () => {
  it('builds a node graph for all 256 keyword combinations', async () => {
    // Imported by path (outside this project's rootDir); the generated module is typechecked in runtimes/web.
    const mod = new URL('../../runtimes/web/src/generated/tfx-nodes.ts', import.meta.url).href;
    const { buildTfx, TFX_KEYWORDS, TFX_PARAMS } = (await import(/* @vite-ignore */ mod)) as {
      buildTfx: (i: unknown, p: unknown, k: string[]) => { color: unknown; alpha: unknown };
      TFX_KEYWORDS: string[];
      TFX_PARAMS: { name: string; type: string }[];
    };
    const T = TSL as unknown as Record<string, (...a: unknown[]) => { xy: unknown }>;
    const params: Record<string, unknown> = {};
    for (const p of TFX_PARAMS) params[p.name] = p.type === 'float' ? T.uniform!(0.5) : T.uniform!(T.vec4!(0.5, 0.5, 0, 0));
    params._BaseMap = T.texture!();
    params._TfxRampTex = T.texture!();
    const inp = {
      uv: T.uniform!(T.vec2!(0.3, 0.6)), uv2: T.uniform!(T.vec2!(0.7, 0.2)), frameBlend: T.uniform!(0.25),
      color: T.uniform!(T.vec4!(1, 1, 1, 1)), age: T.uniform!(0.5), ndotv: T.uniform!(1), depthFade: T.uniform!(1),
      time: T.uniform!(0),
    };
    expect(TFX_KEYWORDS).toEqual(NODE_ORDER.map((n) => NODES[n].keyword));
    for (let m = 0; m < 256; m++) {
      const kw = TFX_KEYWORDS.filter((_, i) => m & (1 << i));
      const out = buildTfx(inp, params, kw);
      expect(out.color, kw.join(',')).toBeTruthy();
      expect(out.alpha, kw.join(',')).toBeTruthy();
    }
  });
});

describe('HLSL cull (FXIR render.cull)', () => {
  it('writes depth for opaque mesh particles only', () => {
    const s = shaderOutputs()['runtimes/unity/Shaders/TavleiFxParticle.shader']!;
    expect(s).toContain('ZWrite [_TfxZWrite]');
    expect(s).toContain('_TfxZWrite ("Write depth", Float) = 0');
    expect(s).toContain('float _TfxZWrite;');
    expect(s).toContain('half4(rgb, _TfxZWrite > 0.5 ? 1.0 : alpha)');
  });

  it('culling is a material property (_TfxCull, default Off), not a fixed Cull Off', () => {
    const s = emitHlsl();
    expect(s).toContain('Cull [_TfxCull]');
    expect(s).not.toContain('Cull Off');
    expect(s).toContain('[Enum(UnityEngine.Rendering.CullMode)] _TfxCull ("Cull", Float) = 0');
    expect(s).toContain('float _TfxCull;');
  });
});

describe('HLSL colour scale (FXIR render.intensity)', () => {
  it('multiplies the vertex rgb by _TfxColorScale (default 1): Unity particle colours clamp at 1', () => {
    const s = emitHlsl();
    expect(s).toContain('_TfxColorScale ("Colour scale (render.intensity)", Float) = 1');
    expect(s).toContain('float _TfxColorScale;');
    expect(s).toContain('o.color = float4(IN.color.rgb * _TfxColorScale, IN.color.a);');
  });
});
