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
            Assert.AreEqual("[{\"kind\":\"hit\",\"step\":66}]", File.ReadAllText(Path.Combine(dir, "a", "events.json")));
        }

        [Test]
        public void URP_asset_has_depth_texture_on()
        {
            var asset = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/Settings/URP.asset");
            Assert.IsNotNull(asset);
            Assert.IsTrue(asset.supportsCameraDepthTexture);
            Assert.IsTrue(asset.supportsCameraOpaqueTexture);
        }
    }
}
