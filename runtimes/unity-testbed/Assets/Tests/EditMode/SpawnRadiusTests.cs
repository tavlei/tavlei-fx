using System.IO;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>Spawn radius of sphere and circle emitters: uniform in volume / area (FXIR shape), Unity's own shape module
    /// as is (the web moves quarks' radius * u onto the same distribution, runtimes/web/src/modules/shapes.ts). A quarks
    /// point emitter scales speed by cbrt(u) (Core ShapeRadius.PointSpeed).</summary>
    public class SpawnRadiusTests
    {
        const int N = 1000;

        /// <summary>One burst of <see cref="N"/> resting particles at t = 0 on the target, from the semantics effect.</summary>
        static FxirEffect Burst(string shape, string space, double speed = 0)
        {
            var fx = JObject.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test-vectors", "semantics-effect.json")));
            fx["motion"] = JObject.Parse("{\"kind\":\"none\"}");
            var em = (JObject)fx["emitters"][0];
            em["phase"] = "anticipation";
            em["anchor"] = "target";
            em["loop"] = false;
            em["rate"] = 0;
            em["maxParticles"] = N;
            em["lifetime"] = 1;
            em["bursts"] = JArray.Parse("[{\"time\":0,\"count\":" + N + "}]");
            em["shape"] = JObject.Parse("{\"type\":\"" + shape + "\",\"radius\":1}");
            em["space"] = space;
            em["speed"] = speed;
            return FxirParser.Parse(fx.ToString());
        }

        /// <summary>Mean distance of the particles from the system's origin, over the radius (1).</summary>
        static float MeanRadius(ParticleSystem ps)
        {
            var buf = new ParticleSystem.Particle[ps.particleCount];
            var n = ps.GetParticles(buf);
            Assert.AreEqual(N, n);
            var centre = ps.main.simulationSpace == ParticleSystemSimulationSpace.World ? ps.transform.position : Vector3.zero;
            var sum = 0f;
            for (var i = 0; i < n; i++) sum += (buf[i].position - centre).magnitude;
            return sum / n;
        }

        [TestCase("sphere", "world", 0.75f)]
        [TestCase("sphere", "local", 0.75f)]
        [TestCase("circle", "world", 2f / 3f)]
        [TestCase("circle", "local", 2f / 3f)]
        public void Spawn_radius_is_uniform_in_volume_and_area(string shape, string space, float mean)
        {
            var target = new Vector3(2f, 0.5f, -1f);
            var h = FxPlayer.Play(Burst(shape, space), target, target);
            try
            {
                h.Step(OrbFixture.Dt);
                var ps = h.GameObject.transform.Find("core").GetComponent<ParticleSystem>();
                // uniform: E[r] = 0.75 R (sphere), 0.67 R (circle); radius * u (quarks' own) would give 0.5 R
                Assert.AreEqual(mean, MeanRadius(ps), 0.03f, shape + " " + space);
            }
            finally { Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Point_speed_is_scaled_like_quarks()
        {
            // quarks PointEmitter: velocity = direction * cbrt(u) * startSpeed, mean 0.75; Unity's own keeps 1
            var target = new Vector3(0f, 1f, 0f);
            var h = FxPlayer.Play(Burst("point", "world", 2), target, target);
            try
            {
                h.Step(OrbFixture.Dt);
                var ps = h.GameObject.transform.Find("core").GetComponent<ParticleSystem>();
                var buf = new ParticleSystem.Particle[ps.particleCount];
                var n = ps.GetParticles(buf);
                Assert.AreEqual(N, n);
                var sum = 0f;
                for (var i = 0; i < n; i++) sum += buf[i].velocity.magnitude;
                Assert.AreEqual(1.5f, sum / n, 0.05f);
            }
            finally { Object.DestroyImmediate(h.GameObject); }
        }

        [TestCase("sphere", 0.75f)]
        [TestCase("circle", 2f / 3f)]
        public void Unity_shape_module_alone_spawns_uniform_in_volume_and_area(string shape, float mean)
        {
            // the premise of keeping Unity's shape module as is: if Unity changes its sampling, this fails first
            var go = FxBuilder.Build(Burst(shape, "local"), null);
            try
            {
                var ps = go.transform.Find("core").GetComponent<ParticleSystem>();
                ps.Emit(N);
                Assert.AreEqual(mean, MeanRadius(ps), 0.03f, shape);
            }
            finally { Object.DestroyImmediate(go); }
        }
    }
}
