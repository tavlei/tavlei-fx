using System;
using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tavlei.Fx
{
    /// <summary>Builds Shuriken particle systems from FXIR. Mirrors runtimes/web/src/quarks-map.ts. One emitter = one
    /// ParticleSystem; each FXIR module maps in its own file under Modules/.</summary>
    public static class FxBuilder
    {
        /// <summary>Unity gradients hold at most 8 colour and 8 alpha keys.</summary>
        public const int MaxGradientKeys = FxConvert.MaxGradientKeys;

        /// <summary>Vertex streams the uber-shader reads; set on every emitter. Normal feeds the fresnel node.</summary>
        static readonly List<ParticleSystemVertexStream> Streams = new List<ParticleSystemVertexStream>
        {
            ParticleSystemVertexStream.Position, ParticleSystemVertexStream.Normal, ParticleSystemVertexStream.Color,
            ParticleSystemVertexStream.UV, ParticleSystemVertexStream.UV2, ParticleSystemVertexStream.AnimBlend,
            ParticleSystemVertexStream.AgePercent,
        };

        /// <summary>Root object with one ParticleSystem per emitter, named by emitter id (sub emitters under their parent),
        /// plus <c>light:&lt;id&gt;</c> lights. Systems are stopped; <see cref="FxHandle.Step"/> drives them.</summary>
        public static GameObject Build(FxirEffect fx, string element)
        {
            if (element == null) element = fx.DefaultElement;
            // Resolve every gradient first so a bad element or gradient fails before any object exists.
            var gradients = new List<Gradient>();
            for (var i = 0; i < fx.Emitters.Count; i++)
            {
                var em = fx.Emitters[i];
                var g = Elements.GradientOrTint(fx, em.Id, element);
                gradients.Add(FxConvert.ToGradient(g, "elements." + element + ".gradients." + em.Id, em.Id));
            }

            var root = new GameObject("fx:" + fx.Id);
            var systems = new Dictionary<string, ParticleSystem>();
            var sorting = SortingOrders(fx);
            for (var i = 0; i < fx.Emitters.Count; i++)
                systems[fx.Emitters[i].Id] = BuildEmitter(fx, i, gradients[i], element, root.transform, sorting[i]);
            Modules.SubEmitters.Wire(fx, systems, root.transform);
            Modules.Lights.Build(fx, element, root.transform);
            return root;
        }

        /// <summary>Renderer sortingOrder per emitter: the web's batch draw order (Core <see cref="LayerOrder"/>).</summary>
        internal static int[] SortingOrders(FxirEffect fx)
        {
            var layers = new List<(string batch, int order)>();
            foreach (var em in fx.Emitters) layers.Add((LayerOrder.BatchKey(em), em.Render.Order));
            return LayerOrder.SortingOrders(layers);
        }

        static ParticleSystem BuildEmitter(FxirEffect fx, int index, Gradient gradient, string element, Transform root, int sortingOrder)
        {
            var em = fx.Emitters[index];
            var path = "emitters[" + index + "]";
            var go = new GameObject(em.Id);
            go.transform.SetParent(root, false);
            var ps = go.AddComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            ps.useAutoRandomSeed = false;
            ps.randomSeed = (uint)(fx.Seed + index);

            ApplyMain(ps, fx, em);
            ApplyEmission(ps, em);
            ApplyShape(ps.shape, em.Shape);
            ApplyOverLifetime(ps, em, gradient);
            Modules.TextureSheet.Apply(ps, em, path);
            Modules.Noise.Apply(ps, em);
            Modules.Collision.Apply(ps, em, root);
            ApplyRenderer(ps, fx, em, element, path, sortingOrder);
            return ps;
        }

        static void ApplyMain(ParticleSystem ps, FxirEffect fx, FxirEmitter em)
        {
            var phase = fx.Phases.Find(p => p.Name == em.Phase);
            var main = ps.main;
            main.playOnAwake = false;
            main.duration = Mathf.Max(0.05f, (float)(phase != null ? phase.End - phase.Start : fx.Duration));
            main.loop = em.Loop;
            main.startLifetime = FxConvert.Curve(em.Lifetime);
            main.startSpeed = FxConvert.Curve(em.Speed);
            // FXIR size is the quad's side in every mode; Shuriken's horizontal quad is narrower (RenderSemantics).
            main.startSize = FxConvert.Curve(em.Size, RenderSemantics.UnityStartSizeScale(em.Render.Mode));
            // FXIR rotation is degrees, Unity's start rotation radians. quarks turns sprites counter-clockwise on screen
            // (its billboard vertex shader); Unity turns them clockwise, hence -1 (measured on the rig: ParityTests.Sprite_rotation_*).
            if (em.Rotation != null) main.startRotation = FxConvert.Radians(em.Rotation, -1);
            // FXIR intensity is a linear rgb multiplier (web: startColor = intensity). Unity stores particle colours as
            // Color32, which clamps at 1, so the multiplier is the material's _TfxColorScale (FxMaterials) instead.
            main.startColor = Color.white;
            main.simulationSpace = em.Space == "world" ? ParticleSystemSimulationSpace.World : ParticleSystemSimulationSpace.Local;
            main.scalingMode = ParticleSystemScalingMode.Hierarchy;
            main.maxParticles = em.MaxParticles;
            main.gravityModifier = 0f;
            main.cullingMode = ParticleSystemCullingMode.AlwaysSimulate;
        }

        static void ApplyEmission(ParticleSystem ps, FxirEmitter em)
        {
            var emission = ps.emission;
            emission.enabled = true;
            emission.rateOverTime = (float)em.Rate;
            var bursts = new ParticleSystem.Burst[em.Bursts.Count];
            for (var b = 0; b < bursts.Length; b++)
                bursts[b] = new ParticleSystem.Burst((float)em.Bursts[b].Time, (short)em.Bursts[b].Count);
            emission.SetBursts(bursts);
        }

        static void ApplyOverLifetime(ParticleSystem ps, FxirEmitter em, Gradient gradient)
        {
            var col = ps.colorOverLifetime;
            col.enabled = true;
            col.color = new ParticleSystem.MinMaxGradient(gradient);

            if (em.SizeOverLifetime != null)
            {
                var sol = ps.sizeOverLifetime;
                sol.enabled = true;
                sol.size = new ParticleSystem.MinMaxCurve(1f, FxConvert.LinearCurve(em.SizeOverLifetime));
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
                vel.space = ps.main.simulationSpace == ParticleSystemSimulationSpace.World
                    ? ParticleSystemSimulationSpace.World : ParticleSystemSimulationSpace.Local;
                var v = Coords.ToUnity((em.Velocity[0], em.Velocity[1], em.Velocity[2]));
                vel.x = (float)v.x;
                vel.y = (float)v.y;
                vel.z = (float)v.z;
            }
        }

        static void ApplyRenderer(ParticleSystem ps, FxirEffect fx, FxirEmitter em, string element, string path, int sortingOrder)
        {
            var r = ps.GetComponent<ParticleSystemRenderer>();
            var material = MaterialFor(fx, em, element, path);
            r.sharedMaterial = material;
            // Draw order is render.order, then the web's batches in the order of their first emitter, emitter order inside
            // a batch (Core LayerOrder). Emitters overlap, so sorting by camera distance alone leaves the order to chance
            // (burn: outer licks drawn over the inner flame in parity batch 1); emitter order alone drew explosion/magic's
            // rings under its dome, where the web draws the ring batch over the puff batch (parity 9).
            r.sortingOrder = sortingOrder;
            r.shadowCastingMode = ShadowCastingMode.Off;
            r.receiveShadows = false;
            r.minParticleSize = 0f;
            r.maxParticleSize = 10f;
            r.SetActiveVertexStreams(Streams);
            Modules.MeshRender.Apply(ps, r, em, path);
            Modules.Trail.Apply(ps, r, em, material, path);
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

        /// <summary>The uber-shader material of an emitter: its material stack (none → plain texture times colour) planned with
        /// the element's ramp (realistic ramp for style realistic when the element has one), through <see cref="FxMaterials"/>.
        /// Tint fallback elements also recolour the stack's authored ramp gradients (<see cref="Tint.Stack"/>).</summary>
        static Material MaterialFor(FxirEffect fx, FxirEmitter em, string element, string path)
        {
            FxMaterialStack stack = null;
            if (em.Render.Material != null && !fx.Materials.TryGetValue(em.Render.Material, out stack))
                throw new FxirException(path + ".render.material", "unknown material \"" + em.Render.Material + "\"\n" +
                                                                   "Define it under \"materials\" or remove render.material");
            var ramp = Elements.Ramp(element, fx.Style) ?? new string[0];
            // tint fallback (an element the effect does not define): authored ramp gradients follow the element too
            if (!fx.Elements.ContainsKey(element) && ramp.Length > 0) stack = Tint.Stack(stack, ramp);
            var plan = MaterialPlanner.Plan(stack, ramp, em.Render.Blend);
            return FxMaterials.For(plan, FxTextures.Get(em.Render.Texture), FxMaterials.Cull(em.Render.Mode, em.Render.Cull),
                (float)em.Render.Intensity);
        }
    }
}
