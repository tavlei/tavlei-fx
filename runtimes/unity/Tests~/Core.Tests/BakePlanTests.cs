using System.Collections.Generic;
using System.Linq;
using System.IO;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class BakePlanTests
    {
        [Fact]
        public void PrefabAndAssetsGoUnderTheRoleVariantStyleElementFolder()
        {
            var (prefab, assets) = BakePlan.For("projectile/orb", "toon", "fire");
            Assert.Equal("Assets/TavleiFx/Baked/projectile_orb_toon_fire/projectile_orb.prefab", prefab);
            Assert.Equal(new[]
            {
                "Assets/TavleiFx/Baked/projectile_orb_toon_fire/Meshes",
                "Assets/TavleiFx/Baked/projectile_orb_toon_fire/Materials",
                "Assets/TavleiFx/Baked/projectile_orb_toon_fire/Textures",
            }, assets);
        }

        [Fact]
        public void DifferentElementOrStyleGivesADifferentFolder()
        {
            Assert.NotEqual(BakePlan.For("projectile/orb", "toon", "fire").prefabPath, BakePlan.For("projectile/orb", "toon", "ice").prefabPath);
            Assert.NotEqual(BakePlan.For("projectile/orb", "toon", "fire").prefabPath, BakePlan.For("projectile/orb", "realistic", "fire").prefabPath);
        }

        [Fact]
        public void AssetFilesAreFileNameSafeAndInsideTheFolder()
        {
            Assert.Equal("Assets/TavleiFx/Baked/status_burn_toon_fire/Materials/m_a_b.mat", BakePlan.MaterialPath("status/burn", "toon", "fire", "m:a b"));
            Assert.Equal("Assets/TavleiFx/Baked/status_burn_toon_fire/Meshes/quad.asset", BakePlan.MeshPath("status/burn", "toon", "fire", "quad"));
            Assert.Equal("Assets/TavleiFx/Baked/status_burn_toon_fire/Textures/ramp_0.asset", BakePlan.TexturePath("status/burn", "toon", "fire", "ramp_0"));
        }

        [Theory]
        [InlineData("orb", "toon", "fire")]
        [InlineData("projectile/orb", "", "fire")]
        [InlineData("projectile/orb", "toon", null)]
        public void BadInputIsAnErrorWithTheFix(string id, string style, string element)
        {
            var ex = Assert.Throws<FxirException>(() => BakePlan.For(id, style, element));
            Assert.Contains("\n", ex.Message); // what is wrong + what to do
        }
    }

    public class CopyCodeTests
    {
        private static FxirEffect Fixture(string name) =>
            FxirParser.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", name + ".json")));

        [Fact]
        public void CompoundEffectIsAnFxStatusLine()
        {
            var fx = Fixture("compound-min");
            var line = CopyCode.For(fx, null, "toon");
            Assert.StartsWith("Fx.Status(", line);
            Assert.Contains("\"" + fx.Id + "\"", line);
        }

        [Fact]
        public void OneShotIsPlayAndLoopIsLoop()
        {
            Assert.StartsWith("Fx.Play(\"projectile/orb\"", CopyCode.For(Fixture("orb-min"), null, "toon"));
            Assert.Contains("Fx.Loop(\"", CopyCode.For(Fixture("loop-min"), null, "toon"));
        }

        [Fact]
        public void ElementAndStyleAreWrittenOnlyWhenTheyDifferFromTheDefaults()
        {
            var fx = Fixture("orb-min");
            Assert.DoesNotContain("element:", CopyCode.For(fx, fx.DefaultElement, "toon"));
            Assert.Contains("element: \"ice\"", CopyCode.For(fx, "ice", "toon"));
            Assert.Contains("style: \"realistic\"", CopyCode.For(fx, null, "realistic"));
        }

        [Fact]
        public void StyleIsOmittedOnlyWhenItIsTheEffectsDefaultStyle()
        {
            var fx = Fixture("orb-min");
            Assert.DoesNotContain("style:", CopyCode.For(fx, null, "realistic", "realistic"));
            Assert.Contains("style: \"toon\"", CopyCode.For(fx, null, "toon", "realistic"));
        }

        [Fact]
        public void UnknownLifecycleIsAnError()
        {
            Assert.Throws<FxirException>(() => CopyCode.For("a/b", "forever", null, null, null));
        }
    }

    public class EffectCatalogTests
    {
        private static readonly string[] Elements = { "fire", "ice", "poison" };

        private static List<CatalogEntry> Entries()
        {
            string Json(string n) => File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", n + ".json"));
            var files = new Dictionary<string, string>
            {
                ["projectile/orb/toon"] = Json("orb-min"),
                ["status/burn/toon"] = Json("compound-min"),
                ["status/burn/realistic"] = Json("compound-min"),
                ["environment_loop/torch/toon"] = Json("loop-min"),
            };
            return EffectCatalog.Build(new FxRegistry(new List<string>(files.Keys), k => files[k]), Elements);
        }

        [Fact]
        public void BuildListsEveryEffectOnceWithItsStylesAndLifecycle()
        {
            var all = Entries();
            Assert.Equal(new[] { "projectile/orb", "status/burn", "environment_loop/torch" }, all.Select(e => e.Id));
            Assert.Equal(new[] { "toon", "realistic" }, all[1].Styles);
            Assert.Equal("compound", all[1].Lifecycle);
        }

        [Fact]
        public void FilterByRoleAndStyle()
        {
            var all = Entries();
            Assert.Equal(new[] { "status/burn" }, EffectCatalog.Filter(all, new CatalogFilter { Role = "status" }).Select(e => e.Id));
            Assert.Equal(new[] { "status/burn" }, EffectCatalog.Filter(all, new CatalogFilter { Style = "realistic" }).Select(e => e.Id));
            Assert.Equal(3, EffectCatalog.Filter(all, new CatalogFilter()).Count);
        }

        [Fact]
        public void FilterByElementKeepsEffectsThatPlayIt()
        {
            var all = Entries();
            Assert.Equal(3, EffectCatalog.Filter(all, new CatalogFilter { Element = "ice" }).Count);
            Assert.Empty(EffectCatalog.Filter(all, new CatalogFilter { Element = "plasma" }));
        }

        [Fact]
        public void TextFilterMatchesIdAndEnglishSynonyms()
        {
            var all = Entries();
            Assert.Equal(new[] { "projectile/orb" }, EffectCatalog.Filter(all, new CatalogFilter { Text = "orb" }).Select(e => e.Id));
            Assert.Equal(new[] { "projectile/orb" }, EffectCatalog.Filter(all, new CatalogFilter { Text = "Missile" }).Select(e => e.Id));
            Assert.Equal(new[] { "status/burn" }, EffectCatalog.Filter(all, new CatalogFilter { Text = "debuff burn" }).Select(e => e.Id));
            Assert.Empty(EffectCatalog.Filter(all, new CatalogFilter { Text = "debuff orb" }));
        }

        [Fact]
        public void RolesAreSortedAndUnique()
        {
            Assert.Equal(new[] { "environment_loop", "projectile", "status" }, EffectCatalog.Roles(Entries()));
        }
    }
}

namespace Tavlei.Fx.Core.Tests
{
    public class RegistryJsonTests
    {
        [Fact]
        public void JsonReturnsTheTextOfTheChosenStyleAndIdsListEffects()
        {
            var reg = new FxRegistry(new[] { "a/b/realistic", "a/b/toon", "c/d/toon" }, k => "{" + k + "}");
            Assert.Equal(new[] { "a/b", "c/d" }, reg.Ids);
            Assert.Equal("{a/b/toon}", reg.Json("a/b"));
            Assert.Equal("{a/b/realistic}", reg.Json("a/b", "realistic"));
            Assert.Throws<FxNotFoundException>(() => reg.Json("a/b", "anime"));
        }
    }
}
