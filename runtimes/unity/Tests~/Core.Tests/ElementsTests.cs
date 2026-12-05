using System.IO;
using System.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    /// <summary>Element resolution for the public API: the effect's own elements, tint fallback for any other
    /// taxonomy element, an error with suggestions for a typo.</summary>
    public class ElementsTests
    {
        private static FxirEffect OrbMin() =>
            FxirParser.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", "orb-min.json")));

        [Fact]
        public void AnElementOfTheEffectUsesItsOwnGradient()
        {
            var fx = OrbMin();
            var g = Elements.GradientOrTint(fx, fx.Emitters[0].Id, "ice");
            Assert.Same(Elements.GradientFor(fx, fx.Emitters[0].Id, "ice"), g);
        }

        [Fact]
        public void ARealTaxonomyElementTheEffectDoesNotOverrideIsTintedNotAnError()
        {
            var fx = OrbMin();
            Assert.DoesNotContain("poison", fx.Elements.Keys);
            var emitter = fx.Emitters[0];
            // a coloured gradient (the fixture's is white, which keeps its value and stays white)
            emitter.ColorOverLifetime = new FxGradient();
            emitter.ColorOverLifetime.Keys.Add(new FxGradientKey { T = 0, R = 0.93f, G = 0.35f, B = 0.08f, A = 1 });
            emitter.ColorOverLifetime.Keys.Add(new FxGradientKey { T = 1, R = 0.64f, G = 0.13f, B = 0.05f, A = 0 });
            var g = Elements.GradientOrTint(fx, emitter.Id, "poison");
            var expected = Tint.Apply(emitter.ColorOverLifetime, Palettes.Ramps["poison"].Ramp);
            Assert.Equal(expected.Keys.Count, g.Keys.Count);
            for (var i = 0; i < g.Keys.Count; i++)
            {
                Assert.Equal(expected.Keys[i].R, g.Keys[i].R);
                Assert.Equal(expected.Keys[i].G, g.Keys[i].G);
                Assert.Equal(expected.Keys[i].B, g.Keys[i].B);
                Assert.Equal(emitter.ColorOverLifetime.Keys[i].A, g.Keys[i].A); // alpha and t unchanged
                Assert.Equal(emitter.ColorOverLifetime.Keys[i].T, g.Keys[i].T);
            }
            Assert.NotEqual(emitter.ColorOverLifetime.Keys[0].R, g.Keys[0].R);
        }

        [Fact]
        public void RealisticStyleTintsOntoTheRealisticRampWhenTheElementHasOne()
        {
            var fx = OrbMin();
            fx.Style = "realistic";
            var emitter = fx.Emitters[0];
            var g = Elements.GradientOrTint(fx, emitter.Id, "fire"); // fire is not special-cased: effect has it → own gradient
            Assert.Same(Elements.GradientFor(fx, emitter.Id, "fire"), g);
            Assert.Equal(Palettes.Ramps["fire"].RampRealistic, Elements.Ramp("fire", "realistic"));
            Assert.Equal(Palettes.Ramps["fire"].Ramp, Elements.Ramp("fire", "toon"));
            Assert.Equal(Palettes.Ramps["ice"].Ramp, Elements.Ramp("ice", "realistic")); // no realistic ramp
            Assert.Null(Elements.Ramp("fyre", "toon"));
        }

        [Fact]
        public void ATypoIsAnErrorWithTheSameTextAsTheTypeScriptRuntime()
        {
            var fx = OrbMin();
            var ex = Assert.Throws<FxNotFoundException>(() => Elements.GradientOrTint(fx, fx.Emitters[0].Id, "fyre"));
            Assert.Equal("unknown element \"fyre\". Did you mean \"fire\"?", ex.Message);
            Assert.Equal(new[] { "fire" }, ex.Suggestions);
        }

        [Fact]
        public void NullMeansTheDefaultElement()
        {
            var fx = OrbMin();
            var g = Elements.GradientOrTint(fx, fx.Emitters[0].Id, null);
            Assert.Same(Elements.GradientFor(fx, fx.Emitters[0].Id, fx.DefaultElement), g);
        }

        [Fact]
        public void KnownElementsAreTheSortedUnionOfTaxonomyAndEffect()
        {
            var fx = OrbMin();
            var known = Elements.Known(fx);
            Assert.Equal(known.OrderBy(x => x, System.StringComparer.Ordinal), known);
            Assert.Contains("poison", known);
            Assert.Contains("ice", known);
            Assert.Equal(known.Count, known.Distinct().Count());
        }
    }
}
