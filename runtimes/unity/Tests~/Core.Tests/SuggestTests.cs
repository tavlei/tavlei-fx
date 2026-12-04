using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class SuggestTests
    {
        private static readonly JObject Vectors = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "suggest.json")));
        public static IEnumerable<object[]> Cases() => Enumerable.Range(0, ((JArray)Vectors["cases"]).Count).Select(i => new object[] { i });
        private static string[] Known(string key) => Vectors[key].Select(x => x.Value<string>()).ToArray();

        [Theory]
        [MemberData(nameof(Cases))]
        public void IdsVector(int index)
        {
            var c = Vectors["cases"][index];
            var want = c["expect"].Select(x => x.Value<string>()).ToArray();
            Assert.Equal(want, Suggest.Ids(c["unknown"].Value<string>(), Known(c["known"].Value<string>())));
        }

        [Fact]
        public void ReturnsAtMostThree() =>
            Assert.Equal(3, Suggest.Ids("aaaa", new[] { "aaab", "aaac", "aaad", "aaae" }).Length);

        [Fact]
        public void NotFoundTextMatchesTypeScriptExactly()
        {
            Assert.Equal("unknown effect \"projectil/orb\". Did you mean \"projectile/orb\"?\nSearch: npx tavlei-fx search \"projectil/orb\"",
                Suggest.NotFound("effect", "projectil/orb", Known("effects")));
            Assert.Equal("unknown element \"fyre\". Did you mean \"fire\"?", Suggest.NotFound("element", "fyre", Known("elements")));
            Assert.Equal("unknown style \"zzzz\". Known: toon, anime", Suggest.NotFound("style", "zzzz", new[] { "toon", "anime" }));
        }
    }
}
