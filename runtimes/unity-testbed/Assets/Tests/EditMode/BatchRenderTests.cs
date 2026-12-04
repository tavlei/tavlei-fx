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
    }
}
