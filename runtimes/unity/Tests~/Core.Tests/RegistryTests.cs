using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class RegistryTests
    {
        private static readonly JObject Vectors = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "suggest.json")));
        private static readonly string Json = File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "semantics-effect.json"));


        [Fact]
        public void UnknownEffectMessageEqualsTypeScriptVector()
        {
            var known = Vectors["effects"].Select(x => x.Value<string>()).ToArray();
            var keys = known.Select(k => k + "/toon").ToArray();
            var reg = new FxRegistry(keys, k => Json);
            var ex = Assert.Throws<FxNotFoundException>(() => reg.Get("projectil/orb"));
            Assert.Equal("unknown effect \"projectil/orb\". Did you mean \"projectile/orb\"?\nSearch: npx tavlei-fx search \"projectil/orb\"", ex.Message);
            Assert.Equal(new[] { "projectile/orb" }, ex.Suggestions);
        }

        [Fact]
        public void StylesKeepKeyOrderAndDefaultFollowsTheFixedOrder()
        {
            string asked = null;
            var reg = new FxRegistry(new[] { "a/b/realistic", "a/b/toon", "c/d/anime", "c/d/realistic", "e/f/sci_fi_holo", "e/f/anime" }, k => { asked = k; return Json; });
            Assert.Equal(new[] { "realistic", "toon" }, reg.Styles("a/b"));
            reg.Get("a/b"); Assert.Equal("a/b/toon", asked);
            reg.Get("c/d"); Assert.Equal("c/d/realistic", asked);
            reg.Get("c/d", "realistic"); Assert.Equal("c/d/realistic", asked);
            reg.Get("e/f"); Assert.Equal("e/f/anime", asked);
        }

        [Fact]
        public void DefaultStyleEqualsTypeScriptVectors()
        {
            var vec = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "styles.json")));
            Assert.Equal(vec["order"].Select(x => x.Value<string>()).ToArray(), Suggest.StyleOrder);
            foreach (var c in vec["cases"])
                Assert.Equal(c["default"].Value<string>(), Suggest.DefaultStyle(c["styles"].Select(x => x.Value<string>()).ToArray()));
            Assert.Null(Suggest.DefaultStyle(new string[0]));
        }

        [Fact]
        public void UnknownStyleSuggestsAvailableStyles()
        {
            var reg = new FxRegistry(new[] { "a/b/toon", "a/b/realistic" }, k => Json);
            var ex = Assert.Throws<FxNotFoundException>(() => reg.Get("a/b", "realistc"));
            Assert.Equal("unknown style \"realistc\". Did you mean \"realistic\"?", ex.Message);
            Assert.Equal(new[] { "realistic" }, ex.Suggestions);
        }

        [Fact]
        public void UnknownStyleListsKnownStyles()
        {
            var reg = new FxRegistry(new[] { "a/b/toon" }, k => Json);
            var ex = Assert.Throws<FxNotFoundException>(() => reg.Get("a/b", "zzzz"));
            Assert.Equal("unknown style \"zzzz\". Known: toon", ex.Message);
        }

        [Fact]
        public void ParsesOnceAndCaches()
        {
            var n = 0;
            var reg = new FxRegistry(new[] { "a/b/toon" }, k => { n++; return Json; });
            Assert.Same(reg.Get("a/b"), reg.Get("a/b"));
            Assert.Equal(1, n);
        }

        [Fact]
        public void ParseShortForm()
        {
            var r = EffectRef.Parse("projectile/orb:fire");
            Assert.Equal("projectile/orb", r.Id); Assert.Equal("fire", r.Element);
            var p = EffectRef.Parse("projectile/orb");
            Assert.Equal("projectile/orb", p.Id); Assert.Null(p.Element);
        }
    }
}
