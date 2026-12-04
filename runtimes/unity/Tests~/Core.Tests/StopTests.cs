using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class StopTests
    {
        private static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "stop.json")));
        private static readonly double Tol = V["tolerance"].Value<double>();

        public static IEnumerable<object[]> Particles() => Enumerable.Range(0, ((JArray)V["particle"]).Count).Select(i => new object[] { i });
        public static IEnumerable<object[]> Effects() => Enumerable.Range(0, ((JArray)V["effect"]).Count).Select(i => new object[] { i });

        [Theory]
        [MemberData(nameof(Particles))]
        public void ParticleVector(int index)
        {
            var c = V["particle"][index];
            var (age, life) = StopRule.Particle(c["age"].Value<double>(), c["life"].Value<double>(), c["fade"].Value<double>());
            Assert.InRange(age, c["expect"]["age"].Value<double>() - Tol, c["expect"]["age"].Value<double>() + Tol);
            Assert.InRange(life, c["expect"]["life"].Value<double>() - Tol, c["expect"]["life"].Value<double>() + Tol);
        }

        [Theory]
        [MemberData(nameof(Effects))]
        public void EffectVector(int index)
        {
            var c = V["effect"][index];
            var raw = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), V["base"].Value<string>())));
            var first = (JObject)raw["emitters"][0];
            raw["phases"] = c["phases"].DeepClone();
            var ems = new JArray();
            foreach (JObject e in c["emitters"])
            {
                var em = (JObject)first.DeepClone();
                foreach (var p in e.Properties()) em[p.Name] = p.Value.DeepClone();
                if (e["sub"] != null) em.Remove("phase");
                ems.Add(em);
            }
            raw["emitters"] = ems;
            raw["elements"] = new JObject { [raw["defaultElement"].Value<string>()] = new JObject { ["gradients"] = new JObject() } };
            var fx = FxirParser.Parse(raw.ToString());
            Assert.InRange(StopRule.Fade(fx), c["expect"]["stopFade"].Value<double>() - Tol, c["expect"]["stopFade"].Value<double>() + Tol);
            Assert.Equal(c["expect"]["stopEmitters"].Select(x => x.Value<string>()).ToList(), StopRule.Emitters(fx));
        }
    }
}
