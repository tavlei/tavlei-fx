using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Tavlei.Fx.Core;
using Tavlei.Fx.Editor;
using UnityEditor;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>Bake to prefab: assets saved under Assets/TavleiFx/Baked, a prefab with one ParticleSystem per emitter, and the
    /// baked prefab replays the clock. The browser window itself is thin; its logic is tested in Core.Tests (BakePlan, EffectCatalog, CopyCode).</summary>
    public class BakerTests
    {
        const string BakedRoot = "Assets/TavleiFx";
        readonly List<GameObject> made = new List<GameObject>();

        static string Fixture(string name) =>
            File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test", "fixtures", name + ".json"));

        [SetUp]
        public void Setup()
        {
            FxDriver.Shutdown();
            var files = new Dictionary<string, string>
            {
                ["projectile/orb/toon"] = File.ReadAllText(OrbFixture.OrbPath),
                ["slash/arc/toon"] = Fixture("mesh-min"),
                ["status/burn/toon"] = Fixture("compound-min"),
            };
            FxDriver.UseSource(new List<string>(files.Keys), k => files[k]);
            AssetDatabase.DeleteAsset(BakedRoot);
        }

        [TearDown]
        public void Clean()
        {
            foreach (var go in made) if (go != null) Object.DestroyImmediate(go);
            made.Clear();
            FxDriver.Shutdown();
            AssetDatabase.DeleteAsset(BakedRoot);
        }

        [Test]
        public void Bake_makes_a_prefab_with_one_ParticleSystem_per_emitter_and_no_DontSave_materials()
        {
            var fx = OrbFixture.Load();
            var prefab = PrefabBaker.Bake("projectile/orb", "toon", "ice");
            var expected = BakePlan.For("projectile/orb", "toon", "ice").prefabPath;
            Assert.AreEqual(expected, AssetDatabase.GetAssetPath(prefab));
            Assert.IsNotNull(AssetDatabase.LoadAssetAtPath<GameObject>(expected));
            Assert.AreEqual(fx.Emitters.Count, prefab.GetComponentsInChildren<ParticleSystem>(true).Length);
            Assert.IsNotNull(prefab.GetComponent<FxBakedPlayer>());
            foreach (var r in prefab.GetComponentsInChildren<ParticleSystemRenderer>(true))
            {
                Assert.IsTrue(AssetDatabase.Contains(r.sharedMaterial), r.name + " material is an asset");
                Assert.AreEqual(0, (int)(r.sharedMaterial.hideFlags & HideFlags.DontSave), r.name);
                foreach (var prop in r.sharedMaterial.GetTexturePropertyNames())
                {
                    var t = r.sharedMaterial.GetTexture(prop);
                    if (t != null) Assert.IsTrue(AssetDatabase.Contains(t), r.name + " " + prop + " is an asset");
                }
            }
        }

        [Test]
        public void Bake_of_a_mesh_effect_saves_the_mesh_as_an_asset()
        {
            var prefab = PrefabBaker.Bake("slash/arc", "toon", null);
            var found = false;
            foreach (var r in prefab.GetComponentsInChildren<ParticleSystemRenderer>(true))
            {
                if (r.renderMode != ParticleSystemRenderMode.Mesh) continue;
                found = true;
                Assert.IsTrue(AssetDatabase.Contains(r.mesh));
                StringAssert.StartsWith(BakePlan.Folder("slash/arc", "toon", "fire") + "/Meshes/", AssetDatabase.GetAssetPath(r.mesh));
            }
            Assert.IsTrue(found, "fixture has a mesh emitter");
        }

        [Test]
        public void Baking_twice_overwrites_and_still_yields_a_valid_prefab()
        {
            PrefabBaker.Bake("projectile/orb", "toon", "fire");
            var again = PrefabBaker.Bake("projectile/orb", "toon", "fire");
            Assert.IsNotNull(again);
            Assert.AreEqual(OrbFixture.Load().Emitters.Count, again.GetComponentsInChildren<ParticleSystem>(true).Length);
        }

        [Test]
        public void Baked_prefab_instantiated_and_stepped_fires_hit_at_step_66()
        {
            var prefab = PrefabBaker.Bake("projectile/orb", "toon", "fire");
            var go = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            made.Add(go);
            var player = go.GetComponent<FxBakedPlayer>();
            player.autoPlay = false;
            player.from = OrbFixture.From;
            player.to = OrbFixture.To;
            var hits = new List<int>();
            var dones = 0;
            var step = 0;
            player.Raised += e =>
            {
                if (e.Kind == FxEventKind.Hit) hits.Add(step);
                if (e.Kind == FxEventKind.Done) dones++;
            };
            for (step = 1; step <= 120; step++) player.Step(OrbFixture.Dt);
            CollectionAssert.AreEqual(new[] { 66 }, hits);
            Assert.AreEqual(1, dones);
            Assert.IsTrue(player.Done);
        }

        [Test]
        public void Copy_code_for_a_compound_effect_is_an_Fx_Status_line()
        {
            var fx = FxDriver.CurrentRegistry().Get("status/burn", "toon");
            StringAssert.StartsWith("Fx.Status(", CopyCode.For(fx, null, "toon"));
        }
    }
}
