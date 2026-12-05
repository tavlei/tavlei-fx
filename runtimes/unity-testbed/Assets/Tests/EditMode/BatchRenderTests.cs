using System.IO;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering.Universal;

namespace Tavlei.Fx.Testbed.Tests
{
    public class BatchRenderTests
    {
        static string Tmp => Path.Combine(OrbFixture.RepoRoot, "out", "batch-render-test");

        static string RunList(string name, string items)
        {
            var dir = Path.Combine(Tmp, name);
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            var list = Path.Combine(dir, "list.json");
            File.WriteAllText(list, items.Replace("OUT", dir.Replace("\\", "/")).Replace("FX", OrbFixture.OrbPath.Replace("\\", "/")));
            RenderCli.RenderBatchFile(list);
            return dir;
        }

        [Test]
        public void Batch_of_two_items_renders_both_dirs()
        {
            var dir = RunList("two", "[{\"fx\":\"FX\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/a\"}," +
                                     "{\"fx\":\"FX\",\"element\":\"ice\",\"seed\":2,\"out\":\"OUT/b\"}]");
            foreach (var sub in new[] { "a", "b" })
            {
                Assert.IsTrue(File.Exists(Path.Combine(dir, sub, "frame_00.png")), sub);
                Assert.IsTrue(File.Exists(Path.Combine(dir, sub, "frame_11.png")), sub);
                Assert.IsTrue(File.Exists(Path.Combine(dir, sub, "events.json")), sub);
                var counts = File.ReadAllText(Path.Combine(dir, sub, "counts.json"));
                StringAssert.Contains("\"frames\"", counts);
                StringAssert.Contains("\"systems\"", counts);
            }
        }

        [Test]
        public void Events_json_records_hit_at_step_66_for_the_orb()
        {
            var dir = RunList("hit", "[{\"fx\":\"FX\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/a\"}]");
            var events = File.ReadAllText(Path.Combine(dir, "a", "events.json"));
            StringAssert.Contains("{\"kind\":\"hit\",\"step\":66}", events);
            // rig v1 (T11): every clock event with its step; start events at step 0; stepping runs on to the end
            Assert.AreEqual("[{\"kind\":\"phase\",\"phase\":\"anticipation\",\"step\":0}," +
                            "{\"kind\":\"phase\",\"phase\":\"travel\",\"step\":18}," +
                            "{\"kind\":\"phase\",\"phase\":\"impact\",\"step\":66},{\"kind\":\"hit\",\"step\":66}," +
                            "{\"kind\":\"phase\",\"phase\":\"linger\",\"step\":84},{\"kind\":\"done\",\"step\":120}]", events);
        }

        static string FixturePath(string name) =>
            Path.Combine(OrbFixture.RepoRoot, "spec", "test", "fixtures", name + ".json").Replace("\\", "/");

        [Test]
        public void Loop_fixture_renders_12_frames_with_stop_at_loop_end_and_done()
        {
            var dir = RunList("loop", "[{\"fx\":\"" + FixturePath("loop-min") + "\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/a\"}]");
            for (var i = 0; i < 12; i++) Assert.IsTrue(File.Exists(Path.Combine(dir, "a", "frame_" + i.ToString("00") + ".png")), "frame " + i);
            var events = File.ReadAllText(Path.Combine(dir, "a", "events.json"));
            StringAssert.Contains("{\"kind\":\"phase\",\"phase\":\"outro\",\"step\":79}", events); // stop requested once the clock reached loop.end (step 78); its events come out of step 79
            StringAssert.EndsWith("{\"kind\":\"done\",\"step\":120}]", events);
        }

        [Test]
        public void Compound_fixture_fires_proc_at_step_0()
        {
            var dir = RunList("compound", "[{\"fx\":\"" + FixturePath("compound-min") + "\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/a\"}]");
            StringAssert.Contains("{\"kind\":\"phase\",\"phase\":\"proc\",\"step\":0}", File.ReadAllText(Path.Combine(dir, "a", "events.json")));
        }

        [Test]
        public void URP_asset_has_depth_texture_on()
        {
            var asset = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/Settings/URP.asset");
            Assert.IsNotNull(asset);
            Assert.IsTrue(asset.supportsCameraDepthTexture);
            Assert.IsTrue(asset.supportsCameraOpaqueTexture);
        }

        [Test]
        public void View_side_is_the_default_camera_and_elevated_looks_down()
        {
            var dir = RunList("view", "[{\"fx\":\"FX\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/default\"}," +
                                      "{\"fx\":\"FX\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/side\",\"view\":\"side\"}," +
                                      "{\"fx\":\"FX\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/elevated\",\"view\":\"elevated\"}]");
            byte[] Frame(string sub) => File.ReadAllBytes(Path.Combine(dir, sub, "frame_06.png"));
            CollectionAssert.AreEqual(Frame("default"), Frame("side"), "side = the rig camera, byte for byte");
            CollectionAssert.AreNotEqual(Frame("default"), Frame("elevated"));
            Assert.Throws<System.ArgumentException>(() =>
                RunList("view-bad", "[{\"fx\":\"FX\",\"element\":\"fire\",\"seed\":1,\"out\":\"OUT/a\",\"view\":\"top\"}]"));
        }

        const string BlobFx = "{\"fxir\":\"1.0\",\"id\":\"test/blob\",\"style\":\"toon\"," +
            "\"taxonomy\":{\"role\":\"impact\",\"attach\":[\"world\"],\"lifecycle\":\"one_shot\",\"intensity\":\"medium\",\"perf\":\"light\"}," +
            "\"duration\":1,\"seed\":1,\"phases\":[{\"name\":\"impact\",\"start\":0,\"end\":1}],\"motion\":{\"kind\":\"none\"}," +
            "\"defaultElement\":\"neutral\",\"elements\":{\"neutral\":{\"gradients\":{}}},\"emitters\":[EMITTERS]}";
        const string BlobEmitter = "{\"id\":\"IDX\",\"phase\":\"impact\",\"anchor\":\"ANCHOR\",\"loop\":false,\"maxParticles\":2,\"lifetime\":1,\"speed\":0,\"size\":0.6," +
            "\"rate\":0,\"bursts\":[{\"time\":0,\"count\":1}],\"shape\":{\"type\":\"point\"},\"space\":\"local\"," +
            "\"colorOverLifetime\":[{\"t\":0,\"color\":\"#ffffff\",\"a\":1},{\"t\":1,\"color\":\"#ffffff\",\"a\":1}]," +
            "\"render\":{\"mode\":\"billboard\",\"texture\":\"soft_circle\",\"blend\":\"additive\",\"intensity\":2}}";

        /// <summary>Mean x, y (pixels, y down) of the bright pixels of a frame, and their count.</summary>
        static (float x, float y, int n) Centroid(string png)
        {
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(png));
            var px = tex.GetPixels32();
            double sx = 0, sy = 0; var n = 0;
            for (var i = 0; i < px.Length; i++)
                if (px[i].r > 0x40) { n++; sx += i % tex.width; sy += tex.height - 1 - i / tex.width; }
            Object.DestroyImmediate(tex);
            return ((float)(sx / n), (float)(sy / n), n);
        }

        string RenderBlob(string name, params string[] anchors)
        {
            var items = new System.Text.StringBuilder();
            for (var i = 0; i < anchors.Length; i++)
                items.Append(i > 0 ? "," : "").Append(BlobEmitter.Replace("IDX", "e" + i).Replace("ANCHOR", anchors[i]));
            var fx = Path.Combine(Tmp, name + ".fx.json");
            Directory.CreateDirectory(Tmp);
            File.WriteAllText(fx, BlobFx.Replace("EMITTERS", items.ToString()));
            var dir = Path.Combine(Tmp, name);
            RenderCli.Render(fx, null, 1, dir);
            return Path.Combine(dir, "frame_05.png");
        }

        [Test]
        public void Single_anchor_one_shot_is_centred_on_the_ground_and_from_to_one_shots_keep_the_span()
        {
            var single = Centroid(RenderBlob("blob-single", "source"));
            Assert.Greater(single.n, 100);
            Assert.Less(Mathf.Abs(single.x - 256f), 4f, "x = 0, not 1.4 off centre");
            Assert.Greater(single.y, 256f + 40f, "ground (y = 0) is below the look-at height, lower in the frame (y down)");
            var span = Centroid(RenderBlob("blob-span", "source", "target"));
            Assert.Less(Mathf.Abs(span.x - 256f), 4f, "left and right blobs, symmetric about the centre");
            var mid = new Texture2D(2, 2);
            mid.LoadImage(File.ReadAllBytes(Path.Combine(Tmp, "blob-span", "frame_05.png")));
            Assert.Less(mid.GetPixel(256, 256).r, 0.2f, "nothing in the middle: anchors stay at from and to");
            Object.DestroyImmediate(mid);
        }

        /// <summary>Hard colour bands (two keys at one t) must not render a black quad when a particle's age hits a band edge
        /// (the web runtime hit it: three.quarks divides by the zero-width segment). Lifetimes are swept inside one effect so
        /// the rig frame times meet a band edge on some emitter; the rig background is #101014, so a black pixel is a hole.</summary>
        [Test]
        public void Hard_colour_bands_render_no_black_quad_at_any_lifetime()
        {
            var bands = "[{\"t\":0,\"color\":\"#2a6f9c\",\"a\":1},{\"t\":0.25,\"color\":\"#2a6f9c\",\"a\":1}," +
                        "{\"t\":0.25,\"color\":\"#5ec4e6\",\"a\":1},{\"t\":0.5,\"color\":\"#5ec4e6\",\"a\":1}," +
                        "{\"t\":0.5,\"color\":\"#b5ebf7\",\"a\":0.8},{\"t\":0.75,\"color\":\"#b5ebf7\",\"a\":0.8}," +
                        "{\"t\":0.75,\"color\":\"#f2fcff\",\"a\":0.6},{\"t\":1,\"color\":\"#f2fcff\",\"a\":0.6}]";
            var ring = "{\"id\":\"IDX\",\"phase\":\"impact\",\"anchor\":\"source\",\"loop\":false,\"maxParticles\":2,\"lifetime\":LIFE,\"speed\":0,\"size\":1," +
                       "\"rate\":0,\"bursts\":[{\"time\":0,\"count\":1}],\"shape\":{\"type\":\"point\"},\"space\":\"local\",\"colorOverLifetime\":" + bands + "," +
                       "\"render\":{\"mode\":\"mesh\",\"mesh\":{\"procedural\":\"ring\",\"inner\":0.5,\"outer\":1,\"segments\":32},\"texture\":\"noise\",\"blend\":\"additive\",\"intensity\":1}}";
            var lifetimes = new[] { "0.3", "0.35", "0.4", "0.45", "0.5", "0.55", "0.6", "0.65", "0.7", "0.75", "0.8", "0.9" };
            var items = new System.Text.StringBuilder();
            for (var i = 0; i < lifetimes.Length; i++)
                items.Append(i > 0 ? "," : "").Append(ring.Replace("IDX", "ring" + i).Replace("LIFE", lifetimes[i]));
            var fx = Path.Combine(Tmp, "hard-bands.fx.json");
            Directory.CreateDirectory(Tmp);
            File.WriteAllText(fx, "{\"fxir\":\"1.0\",\"id\":\"test/hard_edge\",\"style\":\"toon\"," +
                "\"taxonomy\":{\"role\":\"impact\",\"attach\":[\"world\"],\"lifecycle\":\"one_shot\",\"intensity\":\"medium\",\"perf\":\"light\"}," +
                "\"duration\":1.2,\"seed\":1,\"phases\":[{\"name\":\"impact\",\"start\":0,\"end\":1.2}],\"motion\":{\"kind\":\"none\"}," +
                "\"defaultElement\":\"neutral\",\"elements\":{\"neutral\":{\"gradients\":{}}},\"emitters\":[" + items + "]}");
            var dir = Path.Combine(Tmp, "hard-bands");
            RenderCli.Render(fx, null, 1, dir);
            var lit = 0;
            for (var i = 0; i < 12; i++)
            {
                var tex = new Texture2D(2, 2);
                tex.LoadImage(File.ReadAllBytes(Path.Combine(dir, "frame_" + i.ToString("00") + ".png")));
                var black = 0;
                foreach (var px in tex.GetPixels32())
                {
                    if (px.r < 8 && px.g < 8 && px.b < 8) black++;
                    if (px.b > 0x40) lit++;
                }
                Object.DestroyImmediate(tex);
                Assert.AreEqual(0, black, "frame " + i + ": black pixels (a NaN quad)");
            }
            Assert.Greater(lit, 500, "the rings are drawn");
        }
    }
}
