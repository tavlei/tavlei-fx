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
            var ramp = (c["ramp"] ?? Vectors["ramp"]).Select(x => x.Value<string>()).ToList();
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

        public static IEnumerable<object[]> SelectorCases() => Enumerable.Range(0, ((JArray)Vectors["selectors"]["cases"]).Count).Select(i => new object[] { i });

        [Theory]
        [MemberData(nameof(SelectorCases))]
        public void ElementRampStepsAreNotTinted(int index)
        {
            var sel = Vectors["selectors"];
            var raw = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", "loop-min.json")));
            raw["materials"] = sel["materials"].DeepClone();
            var fx = FxirParser.Parse(raw.ToString());
            var c = sel["cases"][index];
            var material = c["material"].Type == JTokenType.Null ? null : c["material"].Value<string>();
            Assert.Equal(c["tints"].Value<bool>(), Tint.TintsEmitter(fx.Materials, material));
        }

        [Fact]
        public void RampOfTheWrongLengthIsRejected()
        {
            Assert.Throws<FxirException>(() => Tint.Apply(new FxGradient(), new[] { "#000000" }));
        }

        [Fact]
        public void StackVector()
        {
            var st = Vectors["stack"];
            var ramp = Vectors["ramp"].Select(x => x.Value<string>()).ToList();
            var raw = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", "loop-min.json")));
            raw["materials"] = st["materials"].DeepClone();
            var fx = FxirParser.Parse(raw.ToString());
            foreach (var m in ((JObject)st["expect"]).Properties())
            {
                var src = fx.Materials[m.Name];
                var got = Tint.Stack(src, ramp);
                var want = (JArray)m.Value["nodes"];
                Assert.Equal(want.Count, got.Nodes.Count);
                for (var i = 0; i < want.Count; i++)
                {
                    var w = want[i];
                    var n = got.Nodes[i];
                    Assert.Equal(w["node"].Value<string>(), n.Node);
                    if (n.Node != "ramp") { Assert.Same(src.Nodes.Find(x => x.Node == n.Node), n); continue; }
                    Assert.Equal(w["input"].Value<string>(), n.Input);
                    if (w["gradient"].Type == JTokenType.String) { Assert.True(n.ElementGradient); continue; }
                    var wg = Grad(w["gradient"]);
                    Assert.Equal(wg.Keys.Count, n.Gradient.Keys.Count);
                    for (var k = 0; k < wg.Keys.Count; k++)
                    {
                        Assert.Equal(Hex(wg.Keys[k]), Hex(n.Gradient.Keys[k]));
                        Assert.Equal(wg.Keys[k].T, n.Gradient.Keys[k].T);
                        Assert.Equal(wg.Keys[k].A, n.Gradient.Keys[k].A);
                    }
                    Assert.NotEqual(Hex(src.Nodes.Find(x => x.Node == "ramp").Gradient.Keys[0]), Hex(n.Gradient.Keys[0])); // the source is not mutated
                }
            }
            Assert.Null(Tint.Stack(null, ramp));
        }
    }
}
