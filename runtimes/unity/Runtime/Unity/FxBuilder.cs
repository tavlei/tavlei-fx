using System;
using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tavlei.Fx
{
    /// <summary>Builds Shuriken particle systems from FXIR. Mirrors runtimes/web/src/quarks-map.ts.</summary>
    public static class FxBuilder
    {
        /// <summary>Unity gradients hold at most 8 colour and 8 alpha keys.</summary>
        public const int MaxGradientKeys = 8;
        const string ShaderName = "Universal Render Pipeline/Particles/Unlit";
        static readonly Dictionary<string, Material> Materials = new Dictionary<string, Material>();

        /// <summary>Root object with one child ParticleSystem per emitter (same order, named by emitter id). Systems are
        /// stopped; <see cref="FxHandle.Step"/> drives them.</summary>
        public static GameObject Build(FxirEffect fx, string element)
        {
            if (element == null) element = fx.DefaultElement;
            // Resolve every gradient first so a bad element or gradient fails before any object exists.
            var gradients = new List<Gradient>();
            for (var i = 0; i < fx.Emitters.Count; i++)
            {
                var em = fx.Emitters[i];
                var g = Elements.GradientFor(fx, em.Id, element);
                gradients.Add(ToGradient(g, "elements." + element + ".gradients." + em.Id, em.Id));
            }

            var root = new GameObject("fx:" + fx.Id);
            for (var i = 0; i < fx.Emitters.Count; i++)
                BuildEmitter(fx, i, gradients[i], root.transform);
            return root;
        }

        static void BuildEmitter(FxirEffect fx, int index, Gradient gradient, Transform parent)
        {
            var em = fx.Emitters[index];
            var go = new GameObject(em.Id);
            go.transform.SetParent(parent, false);
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            ps.useAutoRandomSeed = false;
            ps.randomSeed = (uint)(fx.Seed + index);

            var phase = fx.Phases.Find(p => p.Name == em.Phase);
            var main = ps.main;
            main.playOnAwake = false;
            main.duration = Mathf.Max(0.05f, (float)(phase != null ? phase.End - phase.Start : fx.Duration));
            main.loop = em.Loop;
            main.startLifetime = Curve(em.Lifetime);
            main.startSpeed = Curve(em.Speed);
            main.startSize = Curve(em.Size);
            if (em.Rotation != null) main.startRotation = Curve(em.Rotation);
            // FXIR intensity is a linear multiplier (web: startColor = intensity); Unity colours are sRGB here.
            var k = Mathf.LinearToGammaSpace((float)em.Render.Intensity);
            main.startColor = new Color(k, k, k, 1f);
            main.simulationSpace = em.Space == "world" ? ParticleSystemSimulationSpace.World : ParticleSystemSimulationSpace.Local;
            main.scalingMode = ParticleSystemScalingMode.Hierarchy;
            main.maxParticles = em.MaxParticles;
            main.gravityModifier = 0f;
            main.cullingMode = ParticleSystemCullingMode.AlwaysSimulate;

            var emission = ps.emission;
            emission.enabled = true;
            emission.rateOverTime = (float)em.Rate;
            var bursts = new ParticleSystem.Burst[em.Bursts.Count];
            for (var b = 0; b < bursts.Length; b++)
                bursts[b] = new ParticleSystem.Burst((float)em.Bursts[b].Time, (short)em.Bursts[b].Count);
            emission.SetBursts(bursts);

            ApplyShape(ps.shape, em.Shape);

            var col = ps.colorOverLifetime;
            col.enabled = true;
            col.color = new ParticleSystem.MinMaxGradient(gradient);

            if (em.SizeOverLifetime != null)
            {
                var sol = ps.sizeOverLifetime;
                sol.enabled = true;
                sol.size = new ParticleSystem.MinMaxCurve(1f, LinearCurve(em.SizeOverLifetime));
            }
            if (em.Gravity.HasValue && em.Gravity.Value != 0)
            {
                // Guess (as on the web side): gravity is a downward acceleration in m/s².
                var force = ps.forceOverLifetime;
                force.enabled = true;
                force.space = ParticleSystemSimulationSpace.World;
                force.x = 0f;
                force.y = (float)-em.Gravity.Value;
                force.z = 0f;
            }
            if (em.Velocity != null)
            {
                var vel = ps.velocityOverLifetime;
                vel.enabled = true;
                vel.space = main.simulationSpace == ParticleSystemSimulationSpace.World
                    ? ParticleSystemSimulationSpace.World : ParticleSystemSimulationSpace.Local;
                var v = Coords.ToUnity((em.Velocity[0], em.Velocity[1], em.Velocity[2]));
                vel.x = (float)v.x;
                vel.y = (float)v.y;
                vel.z = (float)v.z;
            }

            var r = go.GetComponent<ParticleSystemRenderer>();
            r.sharedMaterial = MaterialFor(em.Render.Texture, em.Render.Blend);
            r.shadowCastingMode = ShadowCastingMode.Off;
            r.receiveShadows = false;
            r.minParticleSize = 0f;
            r.maxParticleSize = 10f;
            if (em.Render.Mode == "stretched")
            {
                // FXIR: length = size + speed * stretch (spec/src/semantics/render.ts).
                var (lengthScale, velocityScale) = RenderSemantics.UnityStretchScales(em.Render.Stretch);
                r.renderMode = ParticleSystemRenderMode.Stretch;
                r.velocityScale = (float)velocityScale;
                r.lengthScale = (float)lengthScale;
            }
            else
            {
                r.renderMode = ParticleSystemRenderMode.Billboard;
            }
        }

        static void ApplyShape(ParticleSystem.ShapeModule shape, FxirShape s)
        {
            shape.enabled = true;
            shape.radiusThickness = 1f;
            shape.arc = 360f;
            // quarks shapes face +Z (three.js); FXIR +Z is Unity -Z.
            shape.rotation = new Vector3(0f, 180f, 0f);
            switch (s.Type)
            {
                case "point":
                    shape.shapeType = ParticleSystemShapeType.Sphere;
                    shape.radius = 0.0001f;
                    break;
                case "sphere":
                    shape.shapeType = ParticleSystemShapeType.Sphere;
                    shape.radius = (float)s.Radius;
                    break;
                case "cone":
                    shape.shapeType = ParticleSystemShapeType.Cone;
                    shape.angle = (float)s.Angle;
                    shape.radius = Mathf.Max(0.0001f, (float)s.Radius);
                    shape.length = 0f;
                    break;
                case "circle":
                    shape.shapeType = ParticleSystemShapeType.Circle;
                    shape.radius = (float)s.Radius;
                    break;
                default:
                    throw new FxirException("shape.type", "unknown shape \"" + s.Type + "\", expected point | sphere | cone | circle");
            }
        }

        static ParticleSystem.MinMaxCurve Curve(FxRange r) =>
            r.Min == r.Max ? new ParticleSystem.MinMaxCurve((float)r.Min) : new ParticleSystem.MinMaxCurve((float)r.Min, (float)r.Max);

        /// <summary>FXIR gradient (sRGB) to a Unity gradient. Unity converts particle colours to linear in Linear space.</summary>
        static Gradient ToGradient(FxGradient g, string path, string emitterId)
        {
            if (g.Keys.Count > MaxGradientKeys)
                throw new FxirException(path, "emitter \"" + emitterId + "\" gradient has " + g.Keys.Count +
                                              " keys; Unity supports at most " + MaxGradientKeys);
            if (g.Keys.Count == 0)
                throw new FxirException(path, "emitter \"" + emitterId + "\" gradient has no keys");
            var colors = new GradientColorKey[g.Keys.Count];
            var alphas = new GradientAlphaKey[g.Keys.Count];
            for (var i = 0; i < g.Keys.Count; i++)
            {
                var k = g.Keys[i];
                colors[i] = new GradientColorKey(new Color(k.R, k.G, k.B), k.T);
                alphas[i] = new GradientAlphaKey(k.A, k.T);
            }
            var u = new Gradient { mode = GradientMode.Blend };
            u.SetKeys(colors, alphas);
            return u;
        }

        static AnimationCurve LinearCurve(List<FxCurveKey> keys)
        {
            var c = new AnimationCurve();
            for (var i = 0; i < keys.Count; i++)
            {
                var inT = i > 0 ? Slope(keys[i - 1], keys[i]) : 0f;
                var outT = i < keys.Count - 1 ? Slope(keys[i], keys[i + 1]) : 0f;
                c.AddKey(new Keyframe((float)keys[i].T, (float)keys[i].Value, inT, outT));
            }
            c.preWrapMode = WrapMode.ClampForever;
            c.postWrapMode = WrapMode.ClampForever;
            return c;
        }

        static float Slope(FxCurveKey a, FxCurveKey b) =>
            b.T > a.T ? (float)((b.Value - a.Value) / (b.T - a.T)) : 0f;

        static Material MaterialFor(string texture, string blend)
        {
            var key = texture + "/" + blend;
            if (Materials.TryGetValue(key, out var m) && m != null) return m;
            var shader = Shader.Find(ShaderName);
            if (shader == null) throw new InvalidOperationException("shader \"" + ShaderName + "\" not found; is URP installed?");
            m = new Material(shader) { name = "tavlei_fx_" + key, hideFlags = HideFlags.DontSave };
            var additive = blend == "additive";
            m.SetFloat("_Surface", 1f);                 // transparent
            m.SetFloat("_Blend", additive ? 2f : 0f);   // URP BlendMode: Alpha = 0, Additive = 2
            m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha);
            m.SetFloat("_DstBlend", (float)(additive ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
            m.SetFloat("_SrcBlendAlpha", (float)BlendMode.One);
            m.SetFloat("_DstBlendAlpha", (float)(additive ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
            m.SetFloat("_ZWrite", 0f);
            m.SetFloat("_Cull", (float)CullMode.Off);
            m.SetOverrideTag("RenderType", "Transparent");
            m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            m.DisableKeyword("_ALPHAPREMULTIPLY_ON");
            m.DisableKeyword("_SOFTPARTICLES_ON");
            m.DisableKeyword("_FADING_ON");
            m.renderQueue = (int)RenderQueue.Transparent;
            var tex = FxTextures.Get(texture);
            m.SetTexture("_BaseMap", tex);
            m.SetColor("_BaseColor", Color.white);
            Materials[key] = m;
            return m;
        }
    }
}
