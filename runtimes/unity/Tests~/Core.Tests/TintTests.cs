using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class TintTests
    {
        private static readonly JObject Vectors = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "tint.json")));
        public static IEnumerable<object[]> Cases() => Enumerable.Range(0, ((JArray)Vectors["cases"]).Count).Select(i => new object[] { i });

        private static string Hex(FxGradientKey k) =>
            "#" + ((int)Math.Round(k.R * 255)).ToString("x2") + ((int)Math.Round(k.G * 255)).ToString("x2") + ((int)Math.Round(k.B * 255)).ToString("x2");

        private static FxGradient Grad(JToken arr)
        {
            var g = new FxGradient();
            foreach (var k in arr)
            {
                var hex = k["color"].Value<string>();
                g.Keys.Add(new FxGradientKey
                {
                    T = k["t"].Value<float>(), A = k["a"].Value<float>(),
                    R = Convert.ToInt32(hex.Substring(1, 2), 16) / 255f,
                    G = Convert.ToInt32(hex.Substring(3, 2), 16) / 255f,
                    B = Convert.ToInt32(hex.Substring(5, 2), 16) / 255f,
                });
            }
            return g;
        }

        [Theory]
        [MemberData(nameof(Cases))]
        public void TintVector(int index)
        {
            var c = Vectors["cases"][index];
            var ramp = Vectors["ramp"].Select(x => x.Value<string>()).ToList();
            var got = Tint.Apply(Grad(c["gradient"]), ramp);
            var want = c["expect"].ToList();
            Assert.Equal(want.Count, got.Keys.Count);
            for (var i = 0; i < want.Count; i++)
            {
                Assert.Equal(want[i]["color"].Value<string>(), Hex(got.Keys[i]));
                Assert.Equal(want[i]["t"].Value<float>(), got.Keys[i].T);
                Assert.Equal(want[i]["a"].Value<float>(), got.Keys[i].A);
            }
        }

        [Fact]
        public void RampOfTheWrongLengthIsRejected()
        {
            Assert.Throws<FxirException>(() => Tint.Apply(new FxGradient(), new[] { "#000000" }));
        }
    }
}
