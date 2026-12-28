using System;
using System.Collections.Generic;
using System.Text;
using Tavlei.Fx.Core;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tavlei.Fx
{
    /// <summary>Materials of the generated uber-shader <c>Tavlei/FX/Particle</c> from <see cref="MaterialPlan"/>s (one per
    /// plan and base texture, cached). The shader returns straight (non-premultiplied) rgb and alpha, as the GLSL one;
    /// the blend factors come from the plan. Effect time (<c>_TfxTime</c>) is per renderer: <see cref="SetTime"/>.</summary>
    public static class FxMaterials
    {
        public const string ShaderName = "Tavlei/FX/Particle";
        const string UrpPackage = "com.unity.render-pipelines.universal";
        const string SoftKeyword = "_TFX_SOFT";
        const string RefractionKeyword = "_TFX_REFRACTION";

        static readonly Dictionary<string, Material> Cache = new Dictionary<string, Material>();
        static readonly Dictionary<string, Texture2D> Ramps = new Dictionary<string, Texture2D>();
        static readonly int TimeId = Shader.PropertyToID("_TfxTime");
        static MaterialPropertyBlock block;
        static bool softChecked;

        /// <summary>The material for a plan and base texture: keywords, floats, vectors, blend, base map and the ramp
        /// (256x1 RGBA32 sRGB, bilinear, clamp). The same plan and texture give the same material.</summary>
        public static Material For(MaterialPlan plan, Texture baseTex) => For(plan, baseTex, CullMode.Off);

        /// <summary>As <see cref="For(MaterialPlan, Texture)"/> with a cull mode (<c>_TfxCull</c>; FXIR render.cull on mesh emitters).</summary>
        public static Material For(MaterialPlan plan, Texture baseTex, CullMode cull) => For(plan, baseTex, cull, 1f);

        /// <summary>As <see cref="For(MaterialPlan, Texture, CullMode)"/> with FXIR render.intensity: a linear multiplier on the
        /// particle's rgb (<c>_TfxColorScale</c>). It cannot ride on the particle colour, which Unity clamps at 1 (Color32).</summary>
        public static Material For(MaterialPlan plan, Texture baseTex, CullMode cull, float intensity)
        {
            if (plan == null) throw new ArgumentNullException(nameof(plan));
            var key = Key(plan, baseTex) + "|cull=" + (int)cull + "|i=" + intensity.ToString("R", System.Globalization.CultureInfo.InvariantCulture);
            if (Cache.TryGetValue(key, out var m) && m != null) return m;
            var shader = Shader.Find(ShaderName);
            if (shader == null)
                throw new InvalidOperationException("shader \"" + ShaderName + "\" not found\n" +
                                                    "Install " + UrpPackage + " (URP) and the com.tavlei.fx package with its Shaders folder");
            if (!softChecked && (plan.Keywords.Contains(SoftKeyword) || plan.Keywords.Contains(RefractionKeyword)))
            {
                softChecked = true;
                foreach (var w in CheckEnvironment()) Debug.LogWarning(w);
            }
            m = new Material(shader) { name = "tavlei_fx_" + string.Join("+", plan.Keywords), hideFlags = HideFlags.DontSave };
            var (src, dst) = Blend(plan.Blend);
            m.SetFloat("_SrcBlend", (float)src);
            m.SetFloat("_DstBlend", (float)dst);
            m.SetFloat("_TfxCull", (float)cull);
            m.SetFloat("_TfxColorScale", intensity);
            var opaque = plan.Blend == "opaque";
            m.SetFloat("_TfxZWrite", opaque ? 1f : 0f);
            if (opaque) m.SetOverrideTag("RenderType", "Opaque");
            m.renderQueue = (int)(opaque ? RenderQueue.Geometry : RenderQueue.Transparent);
            m.SetTexture("_BaseMap", baseTex);
            foreach (var kw in plan.Keywords) m.EnableKeyword(kw);
            foreach (var f in plan.Floats) m.SetFloat(f.Key, f.Value);
            foreach (var v in plan.Vectors) m.SetVector(v.Key, new Vector4(v.Value[0], v.Value[1], v.Value[2], v.Value[3]));
            if (plan.Ramp != null) m.SetTexture("_TfxRampTex", Ramp(plan.Ramp));
            // refraction draws in one of two passes (FxRefraction); every other material only in URP's
            if (plan.Keywords.Contains(RefractionKeyword)) FxRefraction.Track(m);
            else m.SetShaderPassEnabled(FxRefraction.PassTag, false);
            Cache[key] = m;
            return m;
        }

        /// <summary>FXIR render.cull of an emitter: none → Off, back → Back, front → Front for meshes; other render modes Off.</summary>
        public static CullMode Cull(string mode, string cull)
        {
            if (mode != "mesh") return CullMode.Off;
            switch (cull ?? "back")
            {
                case "none": return CullMode.Off;
                case "back": return CullMode.Back;
                case "front": return CullMode.Front;
                default: throw new FxirException("render.cull", "unknown cull \"" + cull + "\", expected none | back | front");
            }
        }

        /// <summary>Straight colour: additive = SrcAlpha One, alpha = SrcAlpha OneMinusSrcAlpha, premultiplied = One
        /// OneMinusSrcAlpha (as three.js blending on the web).</summary>
        public static (BlendMode src, BlendMode dst) Blend(string blend)
        {
            switch (blend)
            {
                case "opaque": return (BlendMode.One, BlendMode.Zero);
                case "additive": return (BlendMode.SrcAlpha, BlendMode.One);
                case "alpha": return (BlendMode.SrcAlpha, BlendMode.OneMinusSrcAlpha);
                case "premultiplied": return (BlendMode.One, BlendMode.OneMinusSrcAlpha);
                default: throw new FxirException("render.blend", "unknown blend \"" + blend + "\", expected additive | alpha | premultiplied | opaque");
            }
        }

        /// <summary>Sets the effect time (seconds) the noise and distortion nodes scroll by, on one renderer.</summary>
        public static void SetTime(Renderer r, float seconds)
        {
            if (block == null) block = new MaterialPropertyBlock();
            r.GetPropertyBlock(block);
            block.SetFloat(TimeId, seconds);
            r.SetPropertyBlock(block);
        }

        /// <summary>Problems of the active render pipeline, one message each (empty when fine).</summary>
        public static string[] CheckEnvironment() => CheckEnvironment(GraphicsSettings.currentRenderPipeline);

        /// <summary>URP missing → an error naming the package; URP depth texture off → soft particles do not fade; URP opaque
        /// texture off → refraction shows no scene.</summary>
        public static string[] CheckEnvironment(RenderPipelineAsset pipeline)
        {
            var o = new List<string>();
            if (pipeline == null || pipeline.GetType().Name != "UniversalRenderPipelineAsset")
            {
                o.Add("tavlei-fx needs URP, but the active render pipeline is " + (pipeline == null ? "the built-in one" : pipeline.GetType().Name) + "\n" +
                      "Install " + UrpPackage + " and assign a URP asset in Project Settings > Graphics");
                return o.ToArray();
            }
            // URP is not referenced by this assembly (the package installs without it), so read the flag by reflection.
            var depth = pipeline.GetType().GetProperty("supportsCameraDepthTexture");
            if (depth != null && !(bool)depth.GetValue(pipeline))
                o.Add("URP depth texture is off, so soft particles (material node \"soft\") will not fade near surfaces\n" +
                      "Turn on Depth Texture in the URP asset (" + pipeline.name + ") or on the camera");
            var opaque = pipeline.GetType().GetProperty("supportsCameraOpaqueTexture");
            if (opaque != null && !(bool)opaque.GetValue(pipeline))
                o.Add("URP opaque texture is off, so refraction (material node \"refraction\") has no scene to bend and draws black\n" +
                      "Turn on Opaque Texture in the URP asset (" + pipeline.name + ") or on the camera");
            return o.ToArray();
        }

        static Texture2D Ramp(byte[] bytes)
        {
            var key = Convert.ToBase64String(bytes);
            if (Ramps.TryGetValue(key, out var t) && t != null) return t;
            t = new Texture2D(MaterialPlanner.RampWidth, 1, TextureFormat.RGBA32, false, false)
            {
                name = "tavlei_fx_ramp", filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.DontSave,
            };
            t.SetPixelData(bytes, 0);
            t.Apply(false, false);
            Ramps[key] = t;
            return t;
        }

        static string Key(MaterialPlan p, Texture baseTex)
        {
            var s = new StringBuilder();
            s.Append(baseTex == null ? 0 : baseTex.GetInstanceID()).Append('|').Append(p.Blend).Append('|').Append(string.Join(",", p.Keywords));
            foreach (var f in p.Floats) s.Append('|').Append(f.Key).Append('=').Append(f.Value.ToString("R", System.Globalization.CultureInfo.InvariantCulture));
            foreach (var v in p.Vectors)
            {
                s.Append('|').Append(v.Key).Append('=');
                foreach (var x in v.Value) s.Append(x.ToString("R", System.Globalization.CultureInfo.InvariantCulture)).Append(',');
            }
            if (p.Ramp != null) s.Append("|ramp=").Append(Convert.ToBase64String(p.Ramp));
            return s.ToString();
        }
    }
}
