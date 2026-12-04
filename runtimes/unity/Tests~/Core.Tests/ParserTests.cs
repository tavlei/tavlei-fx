using System.IO;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    /// <summary>Skips with a reason until Task 5 produces effects/projectile/orb/toon.fx.json.</summary>
    public sealed class FactIfOrbExistsAttribute : FactAttribute
    {
        public FactIfOrbExistsAttribute()
        {
            var path = Path.Combine(Paths.RepoRoot(), "effects", "projectile", "orb", "toon.fx.json");
            if (!File.Exists(path)) Skip = "effects/projectile/orb/toon.fx.json does not exist yet (Task 5)";
        }
    }

    public class ParserTests
    {
        private static readonly string Root = Paths.RepoRoot();

        private static string EffectJson() =>
            File.ReadAllText(Path.Combine(Root, "spec", "test-vectors", "semantics-effect.json"));

        /// <summary>The shared effect extended with an "ice" element so element errors can list two names.</summary>
        private static JObject FireAndIce()
        {
            var o = JObject.Parse(EffectJson());
            ((JObject)o["elements"])["ice"] = JObject.Parse(
                "{\"gradients\":{\"core\":[{\"t\":0,\"color\":\"#88ccff\",\"a\":1},{\"t\":1,\"color\":\"#2244ff\",\"a\":0}]}}");
            return o;
        }

        [Fact]
        public void ParsesTheOrbEffect()
        {
            var fx = FxirParser.Parse(EffectJson());
            Assert.Equal("projectile/orb", fx.Id);
            Assert.Equal("toon", fx.Style);
            Assert.Equal(2.0, fx.Duration);
            Assert.Equal(1, fx.Seed);
            Assert.Equal(4, fx.Phases.Count);
            Assert.Equal("fire", fx.DefaultElement);
            Assert.Single(fx.Emitters);
            var e = fx.Emitters[0];
            Assert.Equal("core", e.Id);
            Assert.Equal(0.3, e.Lifetime.Min);
            Assert.Equal(0.5, e.Lifetime.Max);
            Assert.Equal(0.0, e.Speed.Min);
            Assert.Equal(0.0, e.Speed.Max);
            Assert.Equal("sphere", e.Shape.Type);
            Assert.Equal("additive", e.Render.Blend);
        }

        [FactIfOrbExists]
        public void ParsesEffectFileWhenItExists()
        {
            var path = Path.Combine(Root, "effects", "projectile", "orb", "toon.fx.json");
            var fx = FxirParser.Parse(File.ReadAllText(path));
            Assert.Equal("projectile/orb", fx.Id);
            Assert.Equal(0.0 + 1.1, Timeline.HitTime(fx).Value, 6);
        }

        [Fact]
        public void UnknownBlendThrowsWithPath()
        {
            var o = FireAndIce();
            o["emitters"][0]["render"]["blend"] = "multiply";
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString()));
            Assert.Equal("emitters[0].render.blend", ex.Path);
            Assert.Contains("emitters[0].render.blend", ex.Message);
            Assert.Contains("multiply", ex.Message);
            Assert.Contains("additive", ex.Message);
        }

        [Fact]
        public void MissingFieldThrowsWithPath()
        {
            var o = FireAndIce();
            ((JObject)o["emitters"][0]).Remove("maxParticles");
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString()));
            Assert.Equal("emitters[0].maxParticles", ex.Path);
        }

        [Fact]
        public void BadJsonIsAnFxirException()
        {
            Assert.Throws<FxirException>(() => FxirParser.Parse("{ not json"));
        }

        [Fact]
        public void UnknownElementListsDefinedOnes()
        {
            var fx = FxirParser.Parse(FireAndIce().ToString());
            var ex = Assert.Throws<FxirException>(() => Elements.GradientFor(fx, "core", "fyre"));
            Assert.Contains("fyre", ex.Message);
            Assert.Contains("fire", ex.Message);
            Assert.Contains("ice", ex.Message);
        }

        [Fact]
        public void ElementGradientOverridesEmitterGradient()
        {
            var fx = FxirParser.Parse(FireAndIce().ToString());
            var ice = Elements.GradientFor(fx, "core", "ice");
            Assert.Equal(2, ice.Keys.Count);
            Assert.Equal(0x88 / 255f, ice.Keys[0].R, 5);
            Assert.Equal(1f, ice.Keys[0].A);
        }

        [Fact]
        public void EmitterWithoutElementGradientFallsBackToItsOwn()
        {
            var o = FireAndIce();
            var fx = FxirParser.Parse(o.ToString());
            fx.Elements["ice"].Gradients.Clear();
            var g = Elements.GradientFor(fx, "core", "ice");
            Assert.Equal(1f, g.Keys[0].R, 5); // white from colorOverLifetime
        }

        [Fact]
        public void UnknownEmitterThrows()
        {
            var fx = FxirParser.Parse(EffectJson());
            var ex = Assert.Throws<FxirException>(() => Elements.GradientFor(fx, "nope", "fire"));
            Assert.Contains("core", ex.Message);
        }
    }
}
