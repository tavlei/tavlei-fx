using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class EmissionTests
    {
        private static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "emission.json")));

        public static IEnumerable<object[]> Cases() => Enumerable.Range(0, ((JArray)V["cases"]).Count).Select(i => new object[] { i });

        [Theory]
        [MemberData(nameof(Cases))]
        public void MatchesQuarks(int index)
        {
            var c = V["cases"][index];
            var bursts = c["bursts"].Select(b => new FxirBurst { Time = b["time"].Value<double>(), Count = b["count"].Value<int>() }).ToList();
            var e = new Emission(c["rate"].Value<double>(), c["duration"].Value<double>(), c["looping"].Value<bool>(), bursts);
            var expect = c["spawned"].Select(x => x.Value<int>()).ToArray();
            var got = expect.Select(_ => e.Step(c["dt"].Value<double>())).ToArray();
            Assert.Equal(expect, got);
        }

        [Fact]
        public void RestartRepeatsTheBursts()
        {
            var e = new Emission(0, 10, false, new List<FxirBurst> { new FxirBurst { Time = 0, Count = 2 } });
            Assert.Equal(2, e.Step(0.0625));
            Assert.Equal(0, e.Step(0.0625));
            e.Restart();
            Assert.Equal(2, e.Step(0.0625));
        }
    }
}
