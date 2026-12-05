using System;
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
            Assert.Equal(expect, Run(c, e, c["dt"].Value<double>(), expect.Length));
        }

        /// <summary>Unity steps with a float dt: through StepTime the counts are the web's (the 1/60 case of the vector
        /// spawned a step early from (double)(1f/60f)).</summary>
        [Theory]
        [MemberData(nameof(Cases))]
        public void MatchesQuarksFromAFloatStep(int index)
        {
            var c = V["cases"][index];
            var bursts = c["bursts"].Select(b => new FxirBurst { Time = b["time"].Value<double>(), Count = b["count"].Value<int>() }).ToList();
            var e = new Emission(c["rate"].Value<double>(), c["duration"].Value<double>(), c["looping"].Value<bool>(), bursts);
            var expect = c["spawned"].Select(x => x.Value<int>()).ToArray();
            var dt = StepTime.Exact((float)c["dt"].Value<double>());
            Assert.Equal(expect, Run(c, e, dt, expect.Length));
        }

        /// <summary>Spawned per step. With maxParticles and lifetime: live particles are counted (spawn at the step start,
        /// age dt, die once age reaches the lifetime) and the engine caps the emit at the free slots, as Unity's Emit.</summary>
        private static int[] Run(JToken c, Emission e, double dt, int steps)
        {
            var max = c["maxParticles"]?.Value<int>() ?? int.MaxValue;
            var life = c["lifetime"]?.Value<double>() ?? double.MaxValue;
            var ages = new List<double>();
            var got = new int[steps];
            for (var i = 0; i < steps; i++)
            {
                var free = max == int.MaxValue ? int.MaxValue : max - ages.Count;
                var n = Math.Min(e.Step(dt, free), free);
                for (var k = 0; k < n; k++) ages.Add(0);
                for (var k = 0; k < ages.Count; k++) ages[k] += dt;
                ages.RemoveAll(a => a >= life);
                got[i] = n;
            }
            return got;
        }

        [Fact]
        public void NegativeControlDroppingTheOwedParticleStopsTheLoop()
        {
            // the capped case without the owed particle (the old rule: free slots ignored, Unity drops the rate particle)
            var c = V["cases"].First(x => x["maxParticles"]?.Value<int>() == 2);
            var bursts = c["bursts"].Select(b => new FxirBurst { Time = b["time"].Value<double>(), Count = b["count"].Value<int>() }).ToList();
            var e = new Emission(c["rate"].Value<double>(), c["duration"].Value<double>(), c["looping"].Value<bool>(), bursts);
            var expect = c["spawned"].Select(x => x.Value<int>()).ToArray();
            var ages = new List<double>();
            var got = new int[expect.Length];
            for (var i = 0; i < got.Length; i++)
            {
                var n = Math.Min(e.Step(c["dt"].Value<double>()), 2 - ages.Count);
                for (var k = 0; k < n; k++) ages.Add(0);
                for (var k = 0; k < ages.Count; k++) ages[k] += c["dt"].Value<double>();
                ages.RemoveAll(a => a >= c["lifetime"].Value<double>());
                got[i] = n;
            }
            Assert.NotEqual(expect, got);
        }

        [Fact]
        public void StepTimeRecoversWholeStepRates()
        {
            Assert.Equal(1.0 / 60, StepTime.Exact(1f / 60f));
            Assert.Equal(1.0 / 30, StepTime.Exact(1f / 30f));
            Assert.Equal(0.0625, StepTime.Exact(0.0625f));
            Assert.Equal((double)0.017f, StepTime.Exact(0.017f)); // not a whole rate: as it is
            Assert.Equal(0.0, StepTime.Exact(0f));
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
