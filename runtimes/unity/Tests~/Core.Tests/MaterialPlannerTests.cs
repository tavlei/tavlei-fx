using System;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class MaterialPlannerTests
    {
        private static readonly JArray Cases = (JArray)JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "compiler", "test-vectors", "plans.json")))["cases"];
        public static System.Collections.Generic.IEnumerable<object[]> Idx() => Enumerable.Range(0, Cases.Count).Select(i => new object[] { i });

        private static FxGradientKey Key(JToken k)
        {
            var hex = k["color"].Value<string>();
            Func<int, float> ch = i => Convert.ToInt32(hex.Substring(i, 2), 16) / 255f;
            return new FxGradientKey { T = k["t"].Value<float>(), R = ch(1), G = ch(3), B = ch(5), A = k["a"].Value<float>() };
        }

        private static FxMaterialStack Stack(JToken s)
        {
            var st = new FxMaterialStack();
            foreach (var n in s["nodes"])
            {
                var m = new FxMaterialNode { Node = n["node"].Value<string>() };
                switch (m.Node)
                {
                    case "flipbook": m.Blend = n["blend"].Value<bool>(); break;
                    case "distortion": m.Strength = n["strength"].Value<double>(); m.Scale = n["scale"].Value<double>(); m.ScrollX = n["scroll"][0].Value<double>(); m.ScrollY = n["scroll"][1].Value<double>(); break;
                    case "noise": m.Scale = n["scale"].Value<double>(); m.ScrollX = n["scroll"][0].Value<double>(); m.ScrollY = n["scroll"][1].Value<double>(); m.Octaves = n["octaves"].Value<int>(); m.Seed = n["seed"].Value<int>(); break;
                    case "ramp":
                        m.Input = n["input"].Value<string>();
                        if (n["gradient"].Type == JTokenType.String) m.ElementGradient = true;
                        else { m.Gradient = new FxGradient(); foreach (var k in n["gradient"]) m.Gradient.Keys.Add(Key(k)); }
                        break;
                    case "dissolve": m.From = n["from"].Value<double>(); m.To = n["to"].Value<double>(); m.Edge = n["edge"].Value<double>(); m.EdgeColor = n["edgeColor"].Value<string>(); break;
                    case "fresnel": m.Power = n["power"].Value<double>(); m.Bias = n["bias"].Value<double>(); break;
                    case "soft": m.Distance = n["distance"].Value<double>(); break;
                    case "emissive": m.Intensity = n["intensity"].Value<double>(); break;
                    case "refraction": m.Strength = n["strength"].Value<double>(); m.Scale = n["scale"].Value<double>(); m.ScrollX = n["scroll"][0].Value<double>(); m.ScrollY = n["scroll"][1].Value<double>(); m.Source = n["source"].Value<string>(); break;
                }
                st.Nodes.Add(m);
            }
            return st;
        }

        private static string Hex(byte[] b) => b == null ? null : BitConverter.ToString(b).Replace("-", "").ToLowerInvariant();

        [Theory]
        [MemberData(nameof(Idx))]
        public void MatchesPlansJson(int index)
        {
            var c = Cases[index];
            var e = (JObject)c["plan"];
            var set = Palettes.Ramps[c["element"].Value<string>()];
            var ramp = c["style"].Value<string>() == "realistic" && set.RampRealistic != null ? set.RampRealistic : set.Ramp;
            var p = MaterialPlanner.Plan(Stack(c["stack"]), ramp, c["blend"].Value<string>());
            Assert.Equal(e["shader"].Value<string>(), p.Shader);
            Assert.Equal(e["blend"].Value<string>(), p.Blend);
            Assert.Equal(e["keywords"].Select(x => x.Value<string>()), p.Keywords);
            var floats = (JObject)e["floats"];
            Assert.Equal(floats.Properties().Select(x => x.Name).OrderBy(x => x), p.Floats.Keys.OrderBy(x => x));
            foreach (var f in floats.Properties()) Assert.Equal(f.Value.Value<double>(), p.Floats[f.Name], 6);
            var vecs = (JObject)e["vectors"];
            Assert.Equal(vecs.Properties().Select(x => x.Name).OrderBy(x => x), p.Vectors.Keys.OrderBy(x => x));
            foreach (var v in vecs.Properties())
            {
                Assert.Equal(4, p.Vectors[v.Name].Length);
                for (var i = 0; i < 4; i++) Assert.Equal(v.Value[i].Value<double>(), p.Vectors[v.Name][i], 6);
            }
            Assert.Equal(e["ramp"].Type == JTokenType.Null ? null : e["ramp"].Value<string>(), Hex(p.Ramp));
        }

        [Fact]
        public void NegativeControlWrongRampByteIsDetected()
        {
            var c = Cases.First(x => x["plan"]["ramp"].Type != JTokenType.Null);
            var p = MaterialPlanner.Plan(Stack(c["stack"]), Palettes.Ramps[c["element"].Value<string>()].Ramp, c["blend"].Value<string>());
            p.Ramp[10] ^= 1;
            Assert.NotEqual(c["plan"]["ramp"].Value<string>(), Hex(p.Ramp));
        }

        [Fact]
        public void NoStackGivesEmptyPlan()
        {
            var p = MaterialPlanner.Plan(null, new string[0], "alpha");
            Assert.Equal("Tavlei/FX/Particle", p.Shader); Assert.Equal("alpha", p.Blend);
            Assert.Empty(p.Keywords); Assert.Empty(p.Floats); Assert.Empty(p.Vectors); Assert.Null(p.Ramp);
        }

        [Fact]
        public void ElementRampWithoutElementRampIsTwoLineError()
        {
            var s = new FxMaterialStack(); s.Nodes.Add(new FxMaterialNode { Node = "ramp", Input = "luma", ElementGradient = true });
            var ex = Assert.Throws<FxirException>(() => MaterialPlanner.Plan(s, new string[0]));
            Assert.StartsWith("ramp node uses the \"element\" gradient but no element ramp was given\nPass the ramp", ex.Message);
        }

        [Fact]
        public void BakeRampClampsOutsideKeys()
        {
            var g = new FxGradient();
            g.Keys.Add(new FxGradientKey { T = 0.5f, R = 1, G = 0, B = 0, A = 0.5f });
            g.Keys.Add(new FxGradientKey { T = 0.75f, R = 0, G = 0, B = 1, A = 1 });
            var r = MaterialPlanner.BakeRamp(g);
            Assert.Equal(new byte[] { 255, 0, 0, 128 }, r.Take(4).ToArray());
            Assert.Equal(new byte[] { 0, 0, 255, 255 }, r.Skip(1020).ToArray());
        }
    }
}
