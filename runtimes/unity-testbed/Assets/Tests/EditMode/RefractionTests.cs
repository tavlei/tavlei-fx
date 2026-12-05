using System;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>Refraction reads the scene after the other transparents, as on the web (parity batch 4, target 2:
    /// docs/reports/2026-12-05-parity-batch2.md). Probe: slash/arc realistic, neutral, with its random emitters removed
    /// (flash, sparks, chips, dust), rendered with and without the refraction emitters (air, haze). On the web the two
    /// differ by 1.5 px (f02) and 5.7 px (f03) in mask centroid; in Unity before the fix air painted plain background over
    /// the blade: 17.8 px at f02 and an empty f03.</summary>
    public class RefractionTests
    {
        static readonly string[] RandomEmitters = { "flash", "sparks", "chips", "dust" };
        static readonly string[] Refraction = { "air", "haze" };
        // guess, not an owner-set target: above the web's own with/without gap (5.7 px), well under the bug (17.8 px)
        const double CentroidMaxPx = 8;
        const string WarningText = "refraction samples URP's opaque texture";

        [TearDown]
        public void Restore() => Fx.EnsureRenderer();

        /// <summary>Renders slash/arc realistic without the given emitters; returns the frames dir.</summary>
        static string Render(string name, string[] drop)
        {
            var fx = JObject.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "effects", "slash", "arc", "realistic.fx.json")));
            fx["emitters"] = new JArray(((JArray)fx["emitters"]).Where(e => !drop.Contains((string)e["id"])));
            var dir = Path.Combine(OrbFixture.RepoRoot, "out", "refraction-test", name).Replace("\\", "/");
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            File.WriteAllText(dir + "/fx.json", fx.ToString());
            File.WriteAllText(dir + "/list.json", "[{\"fx\":\"" + dir + "/fx.json\",\"element\":\"neutral\",\"seed\":1,\"out\":\"" + dir + "/a\"}]");
            RenderCli.RenderBatchFile(dir + "/list.json");
            return dir + "/a";
        }

        /// <summary>The parity mask (tools/parity/src/compare.ts): max channel over the background's by more than 25, 9x9 box
        /// blur, threshold 0.5. Returns coverage and centroid (x, y down).</summary>
        static (double coverage, double cx, double cy) Mask(string dir, int frame)
        {
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(dir + "/frame_" + frame.ToString("00") + ".png"));
            int w = tex.width, h = tex.height;
            var px = tex.GetPixels32();
            UnityEngine.Object.DestroyImmediate(tex);
            var bg = 0x14; // rig background #101014: max channel
            var raw = new float[w * h];
            for (var y = 0; y < h; y++)
                for (var x = 0; x < w; x++)
                {
                    var c = px[(h - 1 - y) * w + x];
                    raw[y * w + x] = Math.Max(c.r, Math.Max(c.g, c.b)) - bg > 25 ? 1 : 0;
                }
            const int r = 4;
            var tmp = new float[w * h];
            for (var y = 0; y < h; y++)
                for (var x = 0; x < w; x++)
                {
                    float s = 0;
                    for (var k = -r; k <= r; k++) if (x + k >= 0 && x + k < w) s += raw[y * w + x + k];
                    tmp[y * w + x] = s / (2 * r + 1);
                }
            double n = 0, sx = 0, sy = 0;
            for (var y = 0; y < h; y++)
                for (var x = 0; x < w; x++)
                {
                    float s = 0;
                    for (var k = -r; k <= r; k++) if (y + k >= 0 && y + k < h) s += tmp[(y + k) * w + x];
                    if (s / (2 * r + 1) < 0.5f) continue;
                    n++; sx += x; sy += y;
                }
            return n == 0 ? (0, double.NaN, double.NaN) : (n / (w * h), sx / n, sy / n);
        }

        /// <summary>Frames 2 and 3 with refraction against without: coverage kept, centroid within <see cref="CentroidMaxPx"/>.
        /// Returns the failures (empty = pass).</summary>
        static string[] Compare(string with, string without)
        {
            var o = new System.Collections.Generic.List<string>();
            foreach (var f in new[] { 2, 3 })
            {
                var a = Mask(with, f);
                var b = Mask(without, f);
                var d = Math.Sqrt((a.cx - b.cx) * (a.cx - b.cx) + (a.cy - b.cy) * (a.cy - b.cy));
                if (!(a.coverage >= 0.5 * b.coverage))
                    o.Add($"f{f:00}: coverage {a.coverage:P2} with refraction vs {b.coverage:P2} without (blade painted over)");
                if (!(d <= CentroidMaxPx)) o.Add($"f{f:00}: centroid {d:F1} px from the render without refraction");
            }
            return o.ToArray();
        }

        [Test]
        public void Slash_refraction_bends_the_blade_instead_of_painting_over_it()
        {
            Assert.IsTrue(FxRefraction.AfterTransparents, "the URP pass installs itself on load (no user setup)");
            var fails = Compare(Render("with", RandomEmitters), Render("without", RandomEmitters.Concat(Refraction).ToArray()));
            Assert.IsEmpty(fails, string.Join("\n", fails));
        }

        [Test]
        public void Negative_control_opaque_texture_fallback_paints_over_the_blade()
        {
            // the old path (refraction in URP's transparent pass, sampling the opaque texture) must fail the same check
            var warnings = 0;
            Application.LogCallback count = (msg, _, type) => { if (type == LogType.Warning && msg.Contains(WarningText)) warnings++; };
            Application.logMessageReceived += count;
            try
            {
                FxRefraction.Uninstall();
                var fails = Compare(Render("fallback", RandomEmitters), Render("without", RandomEmitters.Concat(Refraction).ToArray()));
                Assert.IsNotEmpty(fails, "the check cannot tell the bug from the fix");
            }
            finally { Application.logMessageReceived -= count; }
            Assert.AreEqual(1, warnings, "one fallback warning");
        }

        [Test]
        public void Without_the_pass_refraction_still_draws_with_one_warning()
        {
            var warnings = 0;
            Application.LogCallback count = (msg, _, type) => { if (type == LogType.Warning && msg.Contains(WarningText)) warnings++; };
            Application.logMessageReceived += count;
            string with, without;
            try
            {
                FxRefraction.Uninstall();
                Assert.IsFalse(FxRefraction.AfterTransparents);
                with = Render("fallback-draws", RandomEmitters);
                without = Render("without", RandomEmitters.Concat(Refraction).ToArray());
            }
            finally { Application.logMessageReceived -= count; }
            Assert.AreEqual(1, warnings, "one warning, not one per material or frame");
            // air still draws (from the opaque texture): frame 3 differs from the render without it
            var a = File.ReadAllBytes(with + "/frame_03.png");
            var b = File.ReadAllBytes(without + "/frame_03.png");
            Assert.IsFalse(a.SequenceEqual(b), "refraction drew nothing without the pass");
            Assert.IsTrue(Fx.EnsureRenderer(), "Fx.EnsureRenderer() puts the pass back");
            Assert.IsTrue(FxRefraction.AfterTransparents);
        }

        [Test]
        public void A_refraction_material_draws_in_exactly_one_pass()
        {
            var fx = Tavlei.Fx.Core.FxirParser.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "effects", "slash", "arc", "realistic.fx.json")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.right, "neutral");
            try
            {
                var m = h.GameObject.transform.Find("air").GetComponent<ParticleSystemRenderer>().sharedMaterial;
                var blade = h.GameObject.transform.Find("blade").GetComponent<ParticleSystemRenderer>().sharedMaterial;
                Assert.IsFalse(m.GetShaderPassEnabled(FxRefraction.ForwardTag));
                Assert.IsTrue(m.GetShaderPassEnabled(FxRefraction.PassTag));
                Assert.IsTrue(blade.GetShaderPassEnabled(FxRefraction.ForwardTag), "non-refraction materials stay in URP's pass");
                FxRefraction.Uninstall();
                Assert.IsTrue(m.GetShaderPassEnabled(FxRefraction.ForwardTag));
                Assert.IsFalse(m.GetShaderPassEnabled(FxRefraction.PassTag));
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }
    }
}
