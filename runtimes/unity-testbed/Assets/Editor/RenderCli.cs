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
    /// <summary>Deterministic batchmode render of one effect with the shared rig (spec/render-rig.json).
    /// Unity -batchmode -projectPath runtimes/unity-testbed -executeMethod Tavlei.Fx.Testbed.RenderCli.Run
    ///   -fx &lt;path&gt; -element &lt;id&gt; -seed &lt;n&gt; -out &lt;dir&gt;   → frame_00.png … frame_11.png</summary>
    public static class RenderCli
    {
        [Serializable] class Cam { public float[] position; public float[] lookAt; }
        [Serializable] class Rig { public int[] size; public string background; public float fovDegrees; public Cam camera; public float[] from; public float[] to; public int frames; }

        [Serializable] class BatchItem { public string fx; public string element; public int seed; public string @out; }
        [Serializable] class BatchList { public BatchItem[] items; }

        const int StepsPerSecond = 60;

        /// <summary>Unity -batchmode -projectPath runtimes/unity-testbed -executeMethod Tavlei.Fx.Testbed.RenderCli.RunBatch
        ///   -batch &lt;list.json&gt;; list = [{ "fx", "element", "seed", "out" }]. Per item: frame_NN.png, events.json, counts.json.</summary>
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
            foreach (var it in list.items) Render(it.fx, it.element, it.seed, it.@out);
        }

        public static void Run()
        {
            try
            {
                var fxPath = Arg("-fx");
                var element = Arg("-element", null);
                var seedArg = Arg("-seed", null);
                var outDir = Arg("-out");
                Render(fxPath, element, seedArg == null ? (int?)null : int.Parse(seedArg), outDir);
                EditorApplication.Exit(0);
            }
            catch (Exception e)
            {
                Debug.LogError("RenderCli failed: " + e);
                EditorApplication.Exit(1);
            }
        }

        public static void Render(string fxPath, string element, int? seed, string outDir)
        {
            var repo = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "..", ".."));
            var rig = JsonUtility.FromJson<Rig>(File.ReadAllText(Path.Combine(repo, "spec", "render-rig.json")));
            var fx = FxirParser.Parse(File.ReadAllText(fxPath));
            if (seed.HasValue) fx.Seed = seed.Value;
            Directory.CreateDirectory(outDir);

            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            int w = rig.size[0], h = rig.size[1];
            var rt = new RenderTexture(w, h, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB) { antiAliasing = 1 };
            rt.Create();
            var cam = new GameObject("rig_camera").AddComponent<Camera>();
            cam.clearFlags = CameraClearFlags.SolidColor;
            ColorUtility.TryParseHtmlString(rig.background, out var bg);
            cam.backgroundColor = bg; // sRGB; Unity linearises it in Linear colour space
            cam.fieldOfView = rig.fovDegrees; // vertical, as three.js
            cam.nearClipPlane = 0.1f;
            cam.farClipPlane = 100f;
            cam.allowHDR = false;
            cam.allowMSAA = false;
            cam.targetTexture = rt;
            cam.transform.position = U(rig.camera.position);
            cam.transform.LookAt(U(rig.camera.lookAt), Vector3.up);
            var data = cam.GetUniversalAdditionalCameraData();
            data.renderPostProcessing = false;
            data.antialiasing = AntialiasingMode.None;
            data.renderShadows = false;

            var handle = FxPlayer.Play(fx, U(rig.from), U(rig.to), element);
            var dt = 1f / StepsPerSecond;
            var steps = 0;
            var events = new List<string>();
            var counts = new List<string>();
            handle.OnHit(() => events.Add("{\"kind\":\"hit\",\"step\":" + (steps + 1) + "}")); // fires inside step number steps+1
            var systems = handle.GameObject.GetComponentsInChildren<ParticleSystem>();
            var tex = new Texture2D(w, h, TextureFormat.RGB24, false, false);
            for (var i = 0; i < rig.frames; i++)
            {
                var frameTime = fx.Duration * (i + 0.5) / rig.frames;
                var target = (int)Math.Floor(frameTime * StepsPerSecond + 1e-9); // frame times round down to whole steps
                while (steps < target) { handle.Step(dt); steps++; }
                var particles = 0;
                foreach (var ps in systems) particles += ps.particleCount;
                counts.Add("{\"particles\":" + particles + ",\"systems\":" + systems.Length + "}");
                cam.Render();
                var prev = RenderTexture.active;
                RenderTexture.active = rt;
                tex.ReadPixels(new Rect(0, 0, w, h), 0, 0, false);
                tex.Apply(false);
                RenderTexture.active = prev;
                File.WriteAllBytes(Path.Combine(outDir, "frame_" + i.ToString("00") + ".png"), tex.EncodeToPNG());
            }
            File.WriteAllText(Path.Combine(outDir, "events.json"), "[" + string.Join(",", events) + "]");
            File.WriteAllText(Path.Combine(outDir, "counts.json"), "{\"frames\":[" + string.Join(",", counts) + "]}");
            Debug.Log("RenderCli: wrote " + rig.frames + " frames of " + fx.Id + " (" + (element ?? fx.DefaultElement) +
                      ", seed " + fx.Seed + ") to " + outDir);
            UnityEngine.Object.DestroyImmediate(handle.GameObject);
            cam.targetTexture = null;
            rt.Release();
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
