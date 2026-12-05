using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class LifespanTests
    {
        private static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "death.json")));

        public static IEnumerable<object[]> Cases() => Enumerable.Range(0, ((JArray)V["cases"]).Count).Select(i => new object[] { i });

        [Theory]
        [MemberData(nameof(Cases))]
        public void MatchesQuarks(int index)
        {
            var c = V["cases"][index];
            var life = c["life"].Value<double>();
            var dt = c["dt"].Value<double>();
            var steps = c["steps"].Value<int>();
            Assert.Equal(steps, Lifespan.Steps(life, dt));
            for (var k = 1; k <= steps; k++) Assert.True(Lifespan.Alive(k, life, dt), "alive after step " + k);
            Assert.False(Lifespan.Alive(steps + 1, life, dt), "dead after step " + (steps + 1));
        }

        [Fact]
        public void MatchesQuarksFromAUnityParticle()
        {
            // Unity keeps the lifetime as float (0.8f is 0.800000011920929) and the age as startLifetime - remainingLifetime:
            // the steps a particle lived and the life the FXIR set come back from them.
            const float dt = 1f / 60f;
            var step = StepTime.Exact(dt);
            float remaining = 0.8f;
            for (var k = 1; k <= 47; k++)
            {
                remaining -= dt;
                var lived = Lifespan.StepsLived(0.8f - remaining, step);
                Assert.Equal(k, lived);
                Assert.True(Lifespan.Alive(lived, Lifespan.Life(0.8f, 0.8), step));
            }
            Assert.False(Lifespan.Alive(48, Lifespan.Life(0.8f, 0.8), step));
            Assert.True(Lifespan.Alive(48, 0.8f, step)); // the float life outlives quarks by a step
        }

        [Fact]
        public void LifeIsTheFxirValueOnlyWhenTheFloatIsItsFloat()
        {
            Assert.Equal(0.8, Lifespan.Life(0.8f, 0.8));
            Assert.Equal((double)0.5f, Lifespan.Life(0.5f, double.NaN)); // a random lifetime: as Unity drew it
            Assert.Equal((double)0.45f, Lifespan.Life(0.45f, 0.8)); // shortened by a stop: as Unity holds it
        }

        [Fact]
        public void ZeroLifeDiesInItsFirstStep()
        {
            Assert.Equal(0, Lifespan.Steps(0, 1.0 / 60));
            Assert.False(Lifespan.Alive(1, 0, 1.0 / 60));
        }
    }
}
