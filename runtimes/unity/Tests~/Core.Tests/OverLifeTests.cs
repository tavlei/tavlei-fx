using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class OverLifeTests
    {
        private static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "over-life.json")));

        public static IEnumerable<object[]> Cases() => Enumerable.Range(0, ((JArray)V["cases"]).Count).Select(i => new object[] { i });

        [Theory]
        [MemberData(nameof(Cases))]
        public void MatchesQuarks(int index)
        {
            var c = V["cases"][index];
            var life = c["life"].Value<double>();
            var dt = c["dt"].Value<double>();
            foreach (var s in c["steps"])
                Assert.Equal(s["fraction"].Value<double>(), OverLife.Fraction(s["age"].Value<double>(), life, dt), 9);
        }

        [Fact]
        public void NewbornAndZeroLife()
        {
            Assert.Equal(0, OverLife.Fraction(0.01, 1, 0.0625)); // born inside the step: age before it is 0
            Assert.Equal(0, OverLife.Fraction(0.1, 0, 0.1));
        }
    }
}
