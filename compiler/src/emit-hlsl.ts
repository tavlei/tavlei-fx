// URP HLSL: one uber-shader (`Tavlei/FX/Particle`) for every node combination, one `shader_feature_local` per node.
// Stages come from nodes.ts PIPELINE; this file only spells the IR in HLSL.
import { NODE_ORDER } from '@tavlei-fx/spec';
import { INPUTS, LUMA, MAX_OCTAVES, NOISE_PERIOD, STATE, isBinary, isUnary, linearize, lit, typeOf, type Expr } from './ir';
import { BASE_TEX, NODES, PIPELINE, RAMP_TEX, TIME_PARAM, initialState, stageUpdates, type Stage } from './nodes';

const ty = (n: number) => (n === 1 ? 'float' : `float${n}`);
const FN: Record<string, string> = { min: 'min', max: 'max', pow: 'pow', step: 'step', dot: 'dot' };
const OPS: Record<string, string> = { add: '+', sub: '-', mul: '*', div: '/' };
const UN: Record<string, string> = { saturate: 'saturate', abs: 'abs', fract: 'frac', floor: 'floor', length: 'length' };

/** One expression in HLSL; `names` maps shared subexpressions to their temporaries. */
export function hlslExpr(e: Expr, names: Map<Expr, string> = new Map(), top = true): string {
  const n = names.get(e);
  if (n && !top) return n;
  const r = (x: Expr) => hlslExpr(x, names, false);
  switch (e.op) {
    case 'const':
      return e.v.length === 1 ? lit(e.v[0]!) : `${ty(e.v.length)}(${e.v.map(lit).join(', ')})`;
    case 'input':
      return `i_${e.name}`;
    case 'var':
      return e.name;
    case 'param':
      return e.type === 'vec2' ? `${e.name}.xy` : e.name;
    case 'sample': {
      // the scene behind: _TfxSceneColor (copied after the other transparents) or URP's _CameraOpaqueTexture
      if (e.tex === 'scene') return `float4(tfxSceneColor(${r(e.uv)}, afterTransparents), 1.0)`;
      const t = e.tex === 'base' ? BASE_TEX : RAMP_TEX;
      return `SAMPLE_TEXTURE2D(${t}, sampler${t}, ${r(e.uv)})`;
    }
    case 'luma':
      return `dot(${r(e.a)}, float3(${LUMA.map(lit).join(', ')}))`;
    case 'lerp':
      return `lerp(${r(e.a)}, ${r(e.b)}, ${r(e.t)})`;
    case 'smoothstep':
      return `smoothstep(${r(e.e0)}, ${r(e.e1)}, ${r(e.x)})`;
    case 'swizzle':
      return `${r(e.a)}.${e.s}`;
    case 'vec':
      return `${ty(typeOf(e))}(${e.parts.map(r).join(', ')})`;
    case 'valueNoise':
      return `tfxValueNoise(${r(e.uv)}, ${r(e.octaves)}, ${r(e.seed)})`;
    default:
      if (isBinary(e)) return OPS[e.op] ? `(${r(e.a)} ${OPS[e.op]} ${r(e.b)})` : `${FN[e.op]}(${r(e.a)}, ${r(e.b)})`;
      if (isUnary(e)) return `${UN[e.op]}(${r(e.a)})`;
      throw new Error(`unknown op ${(e as Expr).op}`);
  }
}

const guard = (when: string) => (when.startsWith('!') ? `#if !defined(${when.slice(1)})` : `#if defined(${when})`);

/** One pipeline stage as an HLSL block (the per-node golden snippet). */
export function hlslStage(st: Stage, indent = ''): string {
  const ups = stageUpdates(st);
  if (ups.length === 0) return `${indent}// ${st.name}: no state change of its own`;
  const { temps, names } = linearize(ups.map((u) => u.expr));
  const body = [
    ...temps.map((t) => `${ty(typeOf(t.expr))} ${t.name} = ${hlslExpr(t.expr, names)};`),
    ...ups.map((u) => `${ty(STATE[u.field])} n_${u.field} = ${hlslExpr(u.expr, names, names.get(u.expr) === undefined)};`),
    ...ups.map((u) => `${u.field} = n_${u.field};`),
  ];
  const lines = [`// ${st.name}`, ...(st.when ? [guard(st.when)] : []), '{', ...body.map((l) => `    ${l}`), '}'];
  if (st.when) lines.push('#endif');
  return lines.map((l) => (l.startsWith('#') ? l : indent + l)).join('\n');
}

const HASH = `// T5 integer hash (32-bit unsigned) and tileable value noise, period ${NOISE_PERIOD} cells; fbm up to ${MAX_OCTAVES} octaves.
uint tfxHash(uint x, uint y, uint s)
{
    uint h = x * 374761393u + y * 668265263u + s * 2246822519u;
    h = (h ^ (h >> 13)) * 1274126177u;
    return h ^ (h >> 16);
}
float tfxLattice(float2 cell, uint s)
{
    float2 w = cell - ${lit(NOISE_PERIOD)} * floor(cell / ${lit(NOISE_PERIOD)});
    return float(tfxHash((uint)w.x, (uint)w.y, s)) * (1.0 / 4294967296.0);
}
float tfxValueNoise1(float2 p, uint s)
{
    float2 i = floor(p);
    float2 f = p - i;
    float2 w = f * f * (3.0 - 2.0 * f);
    float a = lerp(tfxLattice(i, s), tfxLattice(i + float2(1.0, 0.0), s), w.x);
    float b = lerp(tfxLattice(i + float2(0.0, 1.0), s), tfxLattice(i + float2(1.0, 1.0), s), w.x);
    return lerp(a, b, w.y);
}
float tfxValueNoise(float2 uv, float octaves, float seed)
{
    uint s = (uint)max(seed, 0.0);
    float sum = 0.0;
    float norm = 0.0;
    [unroll] for (int k = 0; k < ${MAX_OCTAVES}; k++)
    {
        float w = (k == 0 ? 1.0 : step(k + 0.5, octaves)) * exp2(-k);
        sum += w * tfxValueNoise1(uv * (${lit(NOISE_PERIOD)} * exp2(k)), s + (uint)k);
        norm += w;
    }
    return sum / norm;
}`;

/** One pass over the shared HLSLINCLUDE program; after = refraction samples _TfxSceneColor. */
function pass(name: string, lightMode: string, after: boolean): string {
  return `        Pass
        {
            Name "${name}"
            Tags { "LightMode" = "${lightMode}" }
            Blend [_SrcBlend] [_DstBlend]
            ZWrite [_TfxZWrite]
            Cull [_TfxCull]

            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
${NODE_ORDER.map((n) => `            #pragma shader_feature_local ${NODES[n].keyword}`).join('\n')}

            half4 Frag(Varyings IN) : SV_Target { return TfxFrag(IN, ${after}); }
            ENDHLSL
        }`;
}

const ind = (s: string, pad: string) => s.split('\n').map((l) => (l ? pad + l : l)).join('\n');

/** Every node parameter in NODE_ORDER; vec2 and vec4 parameters are float4 properties. */
function allParams(): { name: string; vec: boolean }[] {
  return NODE_ORDER.flatMap((n) => NODES[n].params.map((p) => ({ name: p.name, vec: p.type !== 'float' })));
}

/** The whole `runtimes/unity/Shaders/TavleiFxParticle.shader`. */
export function emitHlsl(): string {
  const params = allParams();
  const init = initialState();
  const props = [
    `${BASE_TEX} ("Base", 2D) = "white" {}`,
    `${RAMP_TEX} ("Ramp (256x1, sRGB)", 2D) = "white" {}`,
    `${TIME_PARAM} ("Effect time (s)", Float) = 0`,
    '[Enum(UnityEngine.Rendering.BlendMode)] _SrcBlend ("Src blend", Float) = 5',
    '[Enum(UnityEngine.Rendering.BlendMode)] _DstBlend ("Dst blend", Float) = 1',
    // FXIR render.cull (mesh emitters; the builder sets it). Default Off: billboards draw whatever their winding.
    '[Enum(UnityEngine.Rendering.CullMode)] _TfxCull ("Cull", Float) = 0',
    '[ToggleUI] _TfxZWrite ("Write depth", Float) = 0',
    // FXIR render.intensity (the builder sets it). Unity keeps particle colours as Color32, which clamps at 1, so the
    // multiplier rides on the material instead of the vertex colour (the web multiplies the vertex colour).
    '_TfxColorScale ("Colour scale (render.intensity)", Float) = 1',
    ...params.map((p) => (p.vec ? `${p.name} ("${p.name}", Vector) = (0, 0, 0, 0)` : `${p.name} ("${p.name}", Float) = 0`)),
  ];
  const cbuffer = [`float ${TIME_PARAM};`, 'float _SrcBlend;', 'float _DstBlend;', 'float _TfxCull;', 'float _TfxZWrite;', 'float _TfxColorScale;',
    ...params.map((p) => `${p.vec ? 'float4' : 'float'} ${p.name};`)];
  const inputLines: Record<keyof typeof INPUTS, string> = {
    uv: 'IN.uvs.xy',
    uv2: 'IN.uvs.zw',
    frameBlend: 'IN.blendAge.x',
    color: 'IN.color',
    age: 'IN.blendAge.y',
    ndotv: 'abs(dot(normalize(IN.normalWS), normalize(IN.viewWS)))',
    depthFade: 'LinearEyeDepth(SampleSceneDepth(IN.screenPos.xy / IN.screenPos.w), _ZBufferParams) - IN.screenPos.w',
    time: TIME_PARAM,
    screenUv: 'IN.screenPos.xy / IN.screenPos.w',
  };
  const frag = [
    ...(Object.keys(INPUTS) as (keyof typeof INPUTS)[]).map((k) => `${ty(INPUTS[k])} i_${k} = ${inputLines[k]};`),
    ...(Object.keys(STATE) as (keyof typeof STATE)[]).map((k) => `${ty(STATE[k])} ${k} = ${hlslExpr(init[k])};`),
    ...PIPELINE.map((st) => hlslStage(st)),
    'return half4(rgb, _TfxZWrite > 0.5 ? 1.0 : alpha);',
  ].join('\n');

  return `// Generated by \`npm run shaders:gen\` (compiler/src/emit-hlsl.ts). Do not edit by hand.
// Particle uber-shader for URP: one keyword per material node; parameters as planned by planMaterial.
// Vertex streams (ParticleSystemRenderer.SetActiveVertexStreams): Position, Normal, Color, UV, UV2, AnimBlend,
// AgePercent → TEXCOORD0 = (uv, uv2), TEXCOORD1 = (frameBlend, age).
Shader "Tavlei/FX/Particle"
{
    Properties
    {
${props.map((p) => `        ${p}`).join('\n')}
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" "Queue" = "Transparent" "RenderPipeline" = "UniversalPipeline" "IgnoreProjector" = "True" "PreviewType" = "Plane" }

        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"

        TEXTURE2D(${BASE_TEX}); SAMPLER(sampler${BASE_TEX});
        TEXTURE2D(${RAMP_TEX}); SAMPLER(sampler${RAMP_TEX});
        // The scene behind for refraction, copied after the other transparents by the TavleiFxRefraction pass
        // (Tavlei.Fx.Urp FxRefractionPass). Without that pass refraction falls back to URP's opaque texture.
        TEXTURE2D_X(_TfxSceneColor);

        CBUFFER_START(UnityPerMaterial)
${cbuffer.map((l) => `            ${l}`).join('\n')}
        CBUFFER_END

        struct Attributes
        {
            float4 positionOS : POSITION;
            float3 normalOS : NORMAL;
            float4 color : COLOR;
            float4 uvs : TEXCOORD0;
            float2 blendAge : TEXCOORD1;
        };

        struct Varyings
        {
            float4 positionCS : SV_POSITION;
            float4 color : COLOR;
            float4 uvs : TEXCOORD0;
            float2 blendAge : TEXCOORD1;
            float3 normalWS : TEXCOORD2;
            float3 viewWS : TEXCOORD3;
            float4 screenPos : TEXCOORD4;
        };

        Varyings Vert(Attributes IN)
        {
            Varyings o;
            VertexPositionInputs p = GetVertexPositionInputs(IN.positionOS.xyz);
            o.positionCS = p.positionCS;
            o.color = float4(IN.color.rgb * _TfxColorScale, IN.color.a);
            o.uvs = IN.uvs;
            o.blendAge = IN.blendAge;
            o.normalWS = TransformObjectToWorldNormal(IN.normalOS);
            o.viewWS = GetWorldSpaceViewDir(p.positionWS);
            o.screenPos = ComputeScreenPos(p.positionCS);
            return o;
        }

${ind(HASH, '        ')}

        float3 tfxSceneColor(float2 uv, bool afterTransparents)
        {
            if (afterTransparents) return SAMPLE_TEXTURE2D_X(_TfxSceneColor, sampler_LinearClamp, UnityStereoTransformScreenSpaceTex(uv)).rgb;
            return SampleSceneColor(uv);
        }

        half4 TfxFrag(Varyings IN, bool afterTransparents)
        {
${ind(frag, '            ')}
        }
        ENDHLSL

        // Every material draws here, in URP's transparent pass. A refraction material turns this pass off while the
        // TavleiFxRefraction pass is installed (FxRefraction), so it draws once, after the other transparents.
${pass('TavleiFxParticle', 'UniversalForward', false)}

        // Refraction after transparents: drawn by FxRefractionPass after it copies the camera colour into _TfxSceneColor.
${pass('TavleiFxRefraction', 'TavleiFxRefraction', true)}
    }
}
`;
}
