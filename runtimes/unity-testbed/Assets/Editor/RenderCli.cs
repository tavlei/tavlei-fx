using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using Tavlei.Fx.Core;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Tavlei.Fx.Testbed
{
    /// <summary>Deterministic batchmode render of one effect with the shared rig (spec/render-rig.json), rig v1 (T11):
    /// one_shot plays from → to; loop and compound play at <c>point</c> (from = to = point) and request stop when the clock
    /// first reaches loop.end (compound: proc at t = 0 from the clock start); lit effects get a ground disc. Stepping runs
    /// on after the last frame until the effect is done, so events.json ends with done.
    /// Unity -batchmode -projectPath runtimes/unity-testbed -executeMethod Tavlei.Fx.Testbed.RenderCli.Run
    ///   -fx &lt;path&gt; -element &lt;id&gt; -seed &lt;n&gt; [-view side|elevated] -out &lt;dir&gt;   → frame_00.png … frame_11.png</summary>
    public static class RenderCli
    {
        [Serializable] class Cam { public float[] position; public float[] lookAt; }
        [Serializable] class Rig { public int[] size; public string background; public float fovDegrees; public Cam camera; public Views views; public float[] from; public float[] to; public int frames; public float[] point; public float[] singleAnchor; public Ground ground; }
        [Serializable] class Views { public Cam elevated; }
        [Serializable] class Ground { public float y; public float radius; public string color; }

        // Rig v1 values from the stage 1 plan (T11 adds them to spec/render-rig.json); used while the file lacks them.
        static readonly float[] DefaultPoint = { 0f, 1f, 0f };
        static readonly float[] DefaultSingleAnchor = { 0f, 0f, 0f };
        const float DefaultGroundRadius = 4f;
        const string DefaultGroundColor = "#3a3a40";

        [Serializable] class BatchItem { public string fx; public string element; public int seed; public string @out; public string view; }
        [Serializable] class BatchList { public BatchItem[] items; }

        const int StepsPerSecond = 60;

        /// <summary>Unity -batchmode -projectPath runtimes/unity-testbed -executeMethod Tavlei.Fx.Testbed.RenderCli.RunBatch
        ///   -batch &lt;list.json&gt;; list = [{ "fx", "element", "seed", "out", "view"? }]. Per item: frame_NN.png, events.json, counts.json.</summary>
        public static void RunBatch()
        {
            try
            {
                RenderBatchFile(Arg("-batch"));
                EditorApplication.Exit(0);
            }
            catch (Exception e)
            {
                Debug.LogError("RenderCli batch failed: " + e);
                EditorApplication.Exit(1);
            }
        }

        public static void RenderBatchFile(string listPath)
        {
            var list = JsonUtility.FromJson<BatchList>("{\"items\":" + File.ReadAllText(listPath) + "}");
            foreach (var it in list.items) Render(it.fx, it.element, it.seed, it.@out, string.IsNullOrEmpty(it.view) ? null : it.view);
        }

        public static void Run()
        {
            try
            {
                var fxPath = Arg("-fx");
                var element = Arg("-element", null);
                var seedArg = Arg("-seed", null);
                var outDir = Arg("-out");
                Render(fxPath, element, seedArg == null ? (int?)null : int.Parse(seedArg), outDir, Arg("-view", null));
                EditorApplication.Exit(0);
            }
            catch (Exception e)
            {
                Debug.LogError("RenderCli failed: " + e);
                EditorApplication.Exit(1);
            }
        }

        /// <summary>The camera of a rig view (as tools/render/src/view.ts): an explicit <paramref name="view"/> wins, then the
        /// effect's rigView, then side (= rig.camera, the reference frames); elevated = rig.views.elevated.</summary>
        static (float[] position, float[] lookAt) CameraFor(Rig rig, FxirEffect fx, string view)
        {
            var v = view ?? fx.RigView ?? "side";
            if (v == "side") return (rig.camera.position, rig.camera.lookAt);
            if (v == "elevated" && rig.views != null && rig.views.elevated != null && rig.views.elevated.position != null && rig.views.elevated.position.Length == 3)
                return (rig.views.elevated.position, rig.views.elevated.lookAt);
            throw new ArgumentException("unknown view \"" + v + "\", expected side | elevated (spec/render-rig.json views)");
        }

        /// <summary>A one-shot whose emitters all sit on source or all on target (no projectile, no aim): nothing spans from to
        /// (as tools/render/src/view.ts isSingleAnchor).</summary>
        public static bool IsSingleAnchor(FxirEffect fx)
        {
            if (fx.Lifecycle != "one_shot" || fx.Emitters.Count == 0) return false;
            var first = fx.Emitters[0].Anchor;
            if (first == "projectile") return false;
            return fx.Emitters.TrueForAll(e => e.Anchor == first && !e.Aim);
        }

        /// <summary>Where the rig plays the effect (as view.ts placementFor): loop and compound at point; a single-anchor
        /// one-shot at singleAnchor (centred, on the ground); other one-shots from to.</summary>
        public static (float[] from, float[] to) PlacementFor(FxirEffect fx, float[] from, float[] to, float[] point, float[] singleAnchor)
        {
            if (fx.Lifecycle != "one_shot") { var p = point != null && point.Length == 3 ? point : DefaultPoint; return (p, p); }
            if (IsSingleAnchor(fx)) { var s = singleAnchor != null && singleAnchor.Length == 3 ? singleAnchor : DefaultSingleAnchor; return (s, s); }
            return (from, to);
        }

        public static void Render(string fxPath, string element, int? seed, string outDir, string view = null)
        {
            var repo = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "..", ".."));
            var rig = JsonUtility.FromJson<Rig>(File.ReadAllText(Path.Combine(repo, "spec", "render-rig.json")));
            var fx = FxirParser.Parse(File.ReadAllText(fxPath));
            if (seed.HasValue) fx.Seed = seed.Value;
            Directory.CreateDirectory(outDir);

            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            UseRigLighting();
            int w = rig.size[0], h = rig.size[1];
            // The camera draws into a linear half-float target and the frame is encoded to sRGB bytes once (Blit to `rt`),
            // as the web rig (HalfFloat target + OutputPass) and spec/src/semantics/render.ts: blending happens in linear
            // light unclamped, so a colour above 1 (render.intensity) adds in full. An 8-bit target clamps every fragment
            // to 1 before blending (beam guide ray at intensity 2.5 went grey-white in parity batch 2).
            var hdr = new RenderTexture(w, h, 24, RenderTextureFormat.ARGBHalf, RenderTextureReadWrite.Linear) { antiAliasing = 1 };
            hdr.Create();
            var rt = new RenderTexture(w, h, 0, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB) { antiAliasing = 1 };
            rt.Create();
            var cam = new GameObject("rig_camera").AddComponent<Camera>();
            cam.clearFlags = CameraClearFlags.SolidColor;
            ColorUtility.TryParseHtmlString(rig.background, out var bg);
            cam.backgroundColor = bg; // sRGB; Unity linearises it in Linear colour space
            cam.fieldOfView = rig.fovDegrees; // vertical, as three.js
            cam.nearClipPlane = 0.1f;
            cam.farClipPlane = 100f;
            cam.allowHDR = true;
            cam.allowMSAA = false;
            cam.targetTexture = hdr;
            var camAt = CameraFor(rig, fx, view);
            cam.transform.position = U(camAt.position);
            cam.transform.LookAt(U(camAt.lookAt), Vector3.up);
            var data = cam.GetUniversalAdditionalCameraData();
            data.renderPostProcessing = false;
            data.antialiasing = AntialiasingMode.None;
            data.renderShadows = false;

            var oneShot = fx.Lifecycle == "one_shot";
            var place = PlacementFor(fx, rig.from, rig.to, rig.point, rig.singleAnchor);
            var ground = fx.Lights.Count > 0 ? MakeGround(rig.ground) : null;
            var handle = FxPlayer.Play(fx, U(place.from), U(place.to), element);
            var loop = fx.Phases.Find(p => p.Name == "loop");
            var stopped = oneShot || loop == null;
            var dt = 1f / StepsPerSecond;
            var steps = 0;
            var events = new List<string>();
            var counts = new List<string>();
            foreach (var kind in new[] { "phase", "hit", "hitstop", "shake", "done" })
                handle.On(kind, e => events.Add(EventJson(e, handle.Steps)));
            void Step()
            {
                handle.Step(dt);
                steps++;
                if (!stopped && (double)steps / StepsPerSecond >= loop.End - 1e-9) { handle.Stop(); stopped = true; }
            }
            var systems = handle.GameObject.GetComponentsInChildren<ParticleSystem>();
            var tex = new Texture2D(w, h, TextureFormat.RGB24, false, false);
            for (var i = 0; i < rig.frames; i++)
            {
                var frameTime = fx.Duration * (i + 0.5) / rig.frames;
                var target = (int)Math.Floor(frameTime * StepsPerSecond + 1e-9); // frame times round down to whole steps
                while (steps < target) Step();
                var particles = 0;
                foreach (var ps in systems) particles += ps.particleCount;
                counts.Add("{\"particles\":" + particles + ",\"systems\":" + systems.Length + "}");
                cam.Render();
                Graphics.Blit(hdr, rt); // linear → sRGB bytes, clamped once
                var prev = RenderTexture.active;
                RenderTexture.active = rt;
                tex.ReadPixels(new Rect(0, 0, w, h), 0, 0, false);
                tex.Apply(false);
                RenderTexture.active = prev;
                File.WriteAllBytes(Path.Combine(outDir, "frame_" + i.ToString("00") + ".png"), tex.EncodeToPNG());
            }
            var cap = (int)Math.Ceiling(fx.Duration * StepsPerSecond) + StepsPerSecond * 10;
            while (!handle.Done && steps < cap) Step();
            File.WriteAllText(Path.Combine(outDir, "events.json"), "[" + string.Join(",", events) + "]");
            File.WriteAllText(Path.Combine(outDir, "counts.json"), "{\"frames\":[" + string.Join(",", counts) + "]}");
            Debug.Log("RenderCli: wrote " + rig.frames + " frames of " + fx.Id + " (" + (element ?? fx.DefaultElement) +
                      ", seed " + fx.Seed + ") to " + outDir);
            UnityEngine.Object.DestroyImmediate(handle.GameObject);
            if (ground != null) UnityEngine.Object.DestroyImmediate(ground);
            cam.targetTexture = null;
            rt.Release();
            hdr.Release();
        }

        /// <summary>T4 events.json entry: kind and step, plus phase / seconds / index where the event has one.</summary>
        static string EventJson(FxEvent e, int step)
        {
            var inv = System.Globalization.CultureInfo.InvariantCulture;
            switch (e.Kind)
            {
                case FxEventKind.Phase: return "{\"kind\":\"phase\",\"phase\":\"" + e.Phase + "\",\"step\":" + step + "}";
                case FxEventKind.Hit: return "{\"kind\":\"hit\",\"step\":" + step + "}";
                case FxEventKind.Hitstop: return "{\"kind\":\"hitstop\",\"seconds\":" + e.Seconds.ToString("R", inv) + ",\"step\":" + step + "}";
                case FxEventKind.Shake: return "{\"kind\":\"shake\",\"index\":" + e.Index + ",\"step\":" + step + "}";
                default: return "{\"kind\":\"done\",\"step\":" + step + "}";
            }
        }

        /// <summary>The rig is lit by the effect's own lights only, as the web harness (three.js scene with no ambient or
        /// environment light). A new Unity scene has skybox ambient and skybox reflections, which lit the ground blue-grey
        /// (torch in parity batch 1).</summary>
        public static void UseRigLighting()
        {
            RenderSettings.skybox = null;
            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientIntensity = 0f;
            RenderSettings.ambientProbe = new UnityEngine.Rendering.SphericalHarmonicsL2();
            RenderSettings.defaultReflectionMode = UnityEngine.Rendering.DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = null;
            RenderSettings.reflectionIntensity = 0f;
            RenderSettings.fog = false;
        }

        /// <summary>Ground light receiver (URP Lit, no collider) at rig ground y, as the web harness (tools/render/src/ground.ts):
        /// it adds only the light it receives (transparent, additive, no depth write), so away from the light the frame
        /// keeps the rig background, and it draws before the effect (queue below Transparent), so it never hides or clips
        /// particles. Matte as the web's MeshStandardMaterial defaults (roughness 1, metalness 0), no environment reflections.</summary>
        static GameObject MakeGround(Ground g)
        {
            var radius = g != null && g.radius > 0 ? g.radius : DefaultGroundRadius;
            var color = g != null && !string.IsNullOrEmpty(g.color) ? g.color : DefaultGroundColor;
            var go = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            go.name = "rig_ground";
            UnityEngine.Object.DestroyImmediate(go.GetComponent<Collider>());
            go.transform.position = new Vector3(0f, (g != null ? g.y : 0f) - 0.001f, 0f);
            go.transform.localScale = new Vector3(2 * radius, 0.001f, 2 * radius);
            var m = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            ColorUtility.TryParseHtmlString(color, out var c);
            m.SetColor("_BaseColor", c);
            m.SetFloat("_Smoothness", 0f);
            m.SetFloat("_Metallic", 0f);
            m.SetFloat("_EnvironmentReflections", 0f);
            m.EnableKeyword("_ENVIRONMENTREFLECTIONS_OFF");
            m.SetFloat("_Surface", 1f); // transparent
            m.SetFloat("_Blend", 2f); // additive
            m.SetFloat("_SrcBlend", (float)UnityEngine.Rendering.BlendMode.One);
            m.SetFloat("_DstBlend", (float)UnityEngine.Rendering.BlendMode.One);
            m.SetFloat("_SrcBlendAlpha", (float)UnityEngine.Rendering.BlendMode.One);
            m.SetFloat("_DstBlendAlpha", (float)UnityEngine.Rendering.BlendMode.One);
            m.SetFloat("_ZWrite", 0f);
            m.SetOverrideTag("RenderType", "Transparent");
            m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            m.renderQueue = (int)UnityEngine.Rendering.RenderQueue.Transparent - 1;
            go.GetComponent<MeshRenderer>().sharedMaterial = m;
            return go;
        }

        static Vector3 U(float[] p)
        {
            var u = Coords.ToUnity((p[0], p[1], p[2]));
            return new Vector3((float)u.x, (float)u.y, (float)u.z);
        }

        static string Arg(string name, string fallback = "\0")
        {
            var args = Environment.GetCommandLineArgs();
            for (var i = 0; i < args.Length - 1; i++)
                if (args[i] == name) return args[i + 1];
            if (fallback == "\0") throw new ArgumentException("missing argument " + name);
            return fallback;
        }
    }
}
