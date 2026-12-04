using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>The generated uber-shader (Tavlei/FX/Particle) per material node against the CPU evaluator
    /// (compiler/test-vectors/nodes.json): one quad per vector input, every vertex carrying the same inputs, drawn with
    /// raw output (blend One Zero) into a float target and read back.</summary>
    public class NodeQuadTests
    {
        const string ShaderName = "Tavlei/FX/Particle";
        static readonly string VectorsPath = Path.Combine(OrbFixture.RepoRoot, "compiler", "test-vectors", "nodes.json");
        static JObject vectors;
        static JObject Vectors => vectors ?? (vectors = JObject.Parse(File.ReadAllText(VectorsPath)));
        /// <summary>A case by name: its "name" when it has one (several cases of one node), else its node.</summary>
        static string NameOf(JToken c) => (c["name"] ?? c["node"]).Value<string>();
        static JObject Case(string name) => (JObject)((JArray)Vectors["cases"]).First(c => NameOf(c) == name);

        /// <summary>Per-channel tolerance of the Unity quad: nodes.json quadTolerance.unity / 255 (guess).</summary>
        static float Tolerance => Vectors["quadTolerance"]["unity"].Value<float>() / 255f;

        public static IEnumerable<string> NodeNames() =>
            ((JArray)JObject.Parse(File.ReadAllText(VectorsPath))["cases"]).Select(NameOf);

        static readonly Color Sentinel = new Color(-1f, -1f, -1f, -1f); // a quad that draws nothing reads back as this

        readonly List<UnityEngine.Object> made = new List<UnityEngine.Object>();
        RenderTexture rt;
        Texture2D readback, depth, scene;

        [SetUp]
        public void Setup()
        {
            rt = new RenderTexture(new RenderTextureDescriptor(4, 4, RenderTextureFormat.ARGBFloat, 0) { sRGB = false });
            rt.Create();
            readback = new Texture2D(4, 4, TextureFormat.RGBAFloat, false, true);
            // _CameraDepthTexture of raw depth 1; _ZBufferParams then sets the linear eye depth per draw.
            depth = new Texture2D(1, 1, TextureFormat.RFloat, false, true) { filterMode = FilterMode.Point };
            depth.SetPixelData(new[] { 1f }, 0);
            depth.Apply(false);
            made.Add(readback);
            made.Add(depth);
        }

        [TearDown]
        public void Clean()
        {
            rt.Release();
            UnityEngine.Object.DestroyImmediate(rt);
            foreach (var o in made) if (o != null) UnityEngine.Object.DestroyImmediate(o);
            made.Clear();
            scene = null;
        }

        Texture2D BaseTexture() => VectorTexture("base");

        /// <summary>The scene behind (refraction): nodes.json "scene", bound as URP's _CameraOpaqueTexture.</summary>
        Texture2D SceneTexture() => VectorTexture("scene");

        Texture2D VectorTexture(string key)
        {
            var b = Vectors[key];
            int w = b["width"].Value<int>(), h = b["height"].Value<int>();
            var tex = new Texture2D(w, h, TextureFormat.RGBAFloat, false, true)
            {
                filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp,
            };
            tex.SetPixelData(b["data"].Select(x => x.Value<float>()).ToArray(), 0); // row 0 at v = 0 (Unity rows go up)
            tex.Apply(false);
            made.Add(tex);
            return tex;
        }

        /// <summary>A material for the stack with raw output: blend One Zero, so the target holds rgb and alpha as returned.</summary>
        Material RawMaterial(JToken stack, Texture baseTex)
        {
            var plan = MaterialPlanner.Plan(MaterialStacks.FromJson(stack), new string[0]);
            var m = new Material(FxMaterials.For(plan, baseTex));
            m.SetFloat("_SrcBlend", (float)BlendMode.One);
            m.SetFloat("_DstBlend", (float)BlendMode.Zero);
            made.Add(m);
            return m;
        }

        /// <summary>Full-target quad (clip space, identity matrices); every vertex carries the inputs, so interpolation is exact.
        /// ndotv rides on the normal against the view direction +z; depthFade on the depth texture.</summary>
        Mesh Quad(JToken inp)
        {
            var uv = inp["uv"].Select(x => x.Value<float>()).ToArray();
            var uv2 = inp["uv2"].Select(x => x.Value<float>()).ToArray();
            var c = inp["color"].Select(x => x.Value<float>()).ToArray();
            var n = inp["ndotv"].Value<float>();
            var mesh = new Mesh();
            mesh.SetVertices(new List<Vector3> { new Vector3(-1, -1, 0.5f), new Vector3(1, -1, 0.5f), new Vector3(1, 1, 0.5f), new Vector3(-1, 1, 0.5f) });
            mesh.SetNormals(Enumerable.Repeat(new Vector3(Mathf.Sqrt(Mathf.Max(0f, 1f - n * n)), 0f, n), 4).ToList());
            mesh.SetColors(Enumerable.Repeat(new Color(c[0], c[1], c[2], c[3]), 4).ToList());
            mesh.SetUVs(0, Enumerable.Repeat(new Vector4(uv[0], uv[1], uv2[0], uv2[1]), 4).ToList());
            mesh.SetUVs(1, Enumerable.Repeat(new Vector2(inp["frameBlend"].Value<float>(), inp["age"].Value<float>()), 4).ToList());
            mesh.SetTriangles(new[] { 0, 1, 2, 0, 2, 3 }, 0);
            made.Add(mesh);
            return mesh;
        }

        Color Render(Material m, JToken inp)
        {
            var mpb = new MaterialPropertyBlock();
            mpb.SetFloat("_TfxTime", inp["time"].Value<float>());
            var df = inp["depthFade"].Value<float>();
            using (var cmd = new CommandBuffer { name = "tfx-node-quad" })
            {
                cmd.SetRenderTarget(rt);
                cmd.ClearRenderTarget(true, true, Sentinel);
                cmd.SetViewProjectionMatrices(Matrix4x4.identity, Matrix4x4.identity);
                cmd.SetGlobalVector("unity_OrthoParams", new Vector4(1f, 1f, 0f, 1f));
                cmd.SetGlobalVector("_WorldSpaceCameraPos", new Vector4(0f, 0f, 1e4f, 0f));
                cmd.SetGlobalVector("_ZBufferParams", new Vector4(0f, 0f, 0f, 1f / (1f + df))); // eye depth 1 + df, quad at w = 1
                cmd.SetGlobalTexture("_CameraDepthTexture", depth);
                // refraction samples the opaque texture at the pixel's screen uv: (1.5, 1.5) / 4 = nodes.json screenUv (0.375, 0.375)
                cmd.SetGlobalTexture("_CameraOpaqueTexture", scene ?? (scene = SceneTexture()));
                cmd.DrawMesh(Quad(inp), Matrix4x4.identity, m, 0, 0, mpb);
                Graphics.ExecuteCommandBuffer(cmd);
            }
            var prev = RenderTexture.active;
            RenderTexture.active = rt;
            readback.ReadPixels(new Rect(0, 0, 4, 4), 0, 0, false);
            readback.Apply(false);
            RenderTexture.active = prev;
            return readback.GetPixel(1, 1);
        }

        static float MaxDiff(Color got, JToken rgba)
        {
            var e = rgba.Select(x => x.Value<float>()).ToArray();
            return Mathf.Max(Mathf.Max(Mathf.Abs(got.r - e[0]), Mathf.Abs(got.g - e[1])), Mathf.Max(Mathf.Abs(got.b - e[2]), Mathf.Abs(got.a - e[3])));
        }

        [TestCaseSource(nameof(NodeNames))]
        public void Quad_matches_the_cpu_evaluator(string node)
        {
            var c = Case(node);
            var m = RawMaterial(c["stack"], BaseTexture());
            var inputs = (JArray)c["inputs"];
            var expected = (JArray)c["expected"];
            Assert.GreaterOrEqual(inputs.Count, 5);
            var worst = 0f;
            for (var i = 0; i < inputs.Count; i++)
            {
                var got = Render(m, inputs[i]);
                var d = MaxDiff(got, expected[i]["rgba"]);
                worst = Mathf.Max(worst, d);
                Assert.LessOrEqual(d, Tolerance, node + " input " + i + ": got " + got.ToString("F5") + ", want " + expected[i]["rgba"].ToString(Newtonsoft.Json.Formatting.None));
            }
            Debug.Log("NodeQuad " + node + ": max |unity - cpu| = " + (worst * 255f).ToString("F3") + "/255 over " + inputs.Count + " inputs");
        }

        [Test]
        public void Quad_with_the_next_inputs_misses_the_expected_values()
        {
            // Negative control: the comparison catches a quad drawn with other inputs for every node.
            foreach (var node in NodeNames())
            {
                var c = Case(node);
                var m = RawMaterial(c["stack"], BaseTexture());
                var inputs = (JArray)c["inputs"];
                var expected = (JArray)c["expected"];
                var missed = Enumerable.Range(0, inputs.Count).Count(i => MaxDiff(Render(m, inputs[(i + 1) % inputs.Count]), expected[i]["rgba"]) > Tolerance);
                Assert.Greater(missed, 0, node);
            }
        }

        [Test]
        public void Shader_compiles_with_every_keyword_on()
        {
            var shader = Shader.Find(ShaderName);
            Assert.IsNotNull(shader, ShaderName);
            var m = new Material(shader);
            made.Add(m);
            var keywords = shader.keywordSpace.keywords;
            Assert.AreEqual(9, keywords.Count(k => k.name.StartsWith("_TFX_")), string.Join(", ", keywords.Select(k => k.name)));
            foreach (var k in keywords) if (k.name.StartsWith("_TFX_")) m.SetKeyword(k, true);
            var async = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            try
            {
                ShaderUtil.CompilePass(m, 0, true);
                Render(m, ((JArray)Case("soft")["inputs"])[0]);
            }
            finally { ShaderUtil.allowAsyncCompilation = async; }
            var errors = ShaderUtil.GetShaderMessages(shader).Where(x => x.severity == UnityEditor.Rendering.ShaderCompilerMessageSeverity.Error)
                .Select(x => x.message + " (line " + x.line + ")").ToArray();
            Assert.IsEmpty(errors, string.Join("\n", errors));
            Assert.IsFalse(ShaderUtil.ShaderHasError(shader));
        }

        [Test]
        public void Depth_texture_off_gives_a_soft_particle_warning()
        {
            var asset = (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;
            Assert.IsNotNull(asset);
            Assert.IsEmpty(FxMaterials.CheckEnvironment(), "testbed: URP with the depth texture on");
            var was = asset.supportsCameraDepthTexture;
            try
            {
                asset.supportsCameraDepthTexture = false;
                var w = FxMaterials.CheckEnvironment();
                Assert.AreEqual(1, w.Length, string.Join("\n", w));
                StringAssert.Contains("depth texture", w[0]);
                StringAssert.Contains("soft", w[0]);
            }
            finally { asset.supportsCameraDepthTexture = was; }
        }

        [Test]
        public void Opaque_texture_off_gives_a_refraction_warning()
        {
            var asset = (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;
            Assert.IsNotNull(asset);
            Assert.IsEmpty(FxMaterials.CheckEnvironment(), "testbed: URP with the opaque texture on");
            var was = asset.supportsCameraOpaqueTexture;
            try
            {
                asset.supportsCameraOpaqueTexture = false;
                var w = FxMaterials.CheckEnvironment();
                Assert.AreEqual(1, w.Length, string.Join("\n", w));
                StringAssert.Contains("opaque texture", w[0]);
                StringAssert.Contains("refraction", w[0]);
            }
            finally { asset.supportsCameraOpaqueTexture = was; }
        }

        [Test]
        public void No_URP_names_the_package_to_install()
        {
            var w = FxMaterials.CheckEnvironment(null);
            Assert.AreEqual(1, w.Length, string.Join("\n", w));
            StringAssert.Contains("com.unity.render-pipelines.universal", w[0]);
        }

        [Test]
        public void Ramp_texture_is_256x1_srgb_clamped()
        {
            var plan = MaterialPlanner.Plan(MaterialStacks.FromJson(Case("ramp")["stack"]), new string[0]);
            var m = FxMaterials.For(plan, BaseTexture());
            var ramp = (Texture2D)m.GetTexture("_TfxRampTex");
            Assert.AreEqual(256, ramp.width);
            Assert.AreEqual(1, ramp.height);
            Assert.AreEqual(TextureWrapMode.Clamp, ramp.wrapMode);
            Assert.IsTrue(ramp.isDataSRGB);
            Assert.AreSame(m, FxMaterials.For(MaterialPlanner.Plan(MaterialStacks.FromJson(Case("ramp")["stack"]), new string[0]), m.GetTexture("_BaseMap")),
                "cached per plan and texture");
        }
    }

    /// <summary>nodes.json / plans.json material stacks → Core stacks (same as the dotnet MaterialPlannerTests).</summary>
    static class MaterialStacks
    {
        static FxGradientKey Key(JToken k)
        {
            var hex = k["color"].Value<string>();
            Func<int, float> ch = i => Convert.ToInt32(hex.Substring(i, 2), 16) / 255f;
            return new FxGradientKey { T = k["t"].Value<float>(), R = ch(1), G = ch(3), B = ch(5), A = k["a"].Value<float>() };
        }

        public static FxMaterialStack FromJson(JToken s)
        {
            var st = new FxMaterialStack();
            foreach (var n in s["nodes"])
            {
                var m = new FxMaterialNode { Node = n["node"].Value<string>() };
                switch (m.Node)
                {
                    case "flipbook": m.Blend = n["blend"].Value<bool>(); break;
                    case "distortion": m.Strength = n["strength"].Value<double>(); m.Scale = n["scale"].Value<double>(); m.ScrollX = n["scroll"][0].Value<double>(); m.ScrollY = n["scroll"][1].Value<double>(); break;
                    case "noise": m.Scale = n["scale"].Value<double>(); m.ScrollX = n["scroll"][0].Value<double>(); m.ScrollY = n["scroll"][1].Value<double>(); m.Octaves = n["octaves"].Value<int>(); m.Seed = n["seed"].Value<int>(); break;
                    case "ramp":
                        m.Input = n["input"].Value<string>();
                        if (n["gradient"].Type == JTokenType.String) m.ElementGradient = true;
                        else { m.Gradient = new FxGradient(); foreach (var k in n["gradient"]) m.Gradient.Keys.Add(Key(k)); }
                        break;
                    case "dissolve": m.From = n["from"].Value<double>(); m.To = n["to"].Value<double>(); m.Edge = n["edge"].Value<double>(); m.EdgeColor = n["edgeColor"].Value<string>(); break;
                    case "fresnel": m.Power = n["power"].Value<double>(); m.Bias = n["bias"].Value<double>(); break;
                    case "soft": m.Distance = n["distance"].Value<double>(); break;
                    case "emissive": m.Intensity = n["intensity"].Value<double>(); break;
                    case "refraction": m.Strength = n["strength"].Value<double>(); m.Scale = n["scale"].Value<double>(); m.ScrollX = n["scroll"][0].Value<double>(); m.ScrollY = n["scroll"][1].Value<double>(); m.Source = n["source"].Value<string>(); break;
                }
                st.Nodes.Add(m);
            }
            return st;
        }
    }
}
