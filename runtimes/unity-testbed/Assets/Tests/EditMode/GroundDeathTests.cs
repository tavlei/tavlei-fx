using System.IO;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>Death sub emitters fire for every particle that ends: a ground kill (collision lifetimeLoss 1) where it
    /// landed, and a lifetime of a whole number of steps, as on the web (runtimes/web/test/sub-emitters.test.ts).</summary>
    public class GroundDeathTests
    {
        /// <summary>Three resting drops at t = 0 falling at 3 m/s onto the ground; each death fires one "pop".</summary>
        static FxirEffect Drops(double lifetimeLoss, double bounce, double dampen, double life = 2, double phaseEnd = 0.1) =>
            FxirParser.Parse(DropsJson(lifetimeLoss, bounce, dampen, life, phaseEnd).ToString());

        static JObject DropsJson(double lifetimeLoss, double bounce, double dampen, double life, double phaseEnd)
        {
            var fx = JObject.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test-vectors", "semantics-effect.json")));
            fx["motion"] = JObject.Parse("{\"kind\":\"none\"}");
            fx["duration"] = 3;
            fx["phases"] = JArray.Parse("[{\"name\":\"impact\",\"start\":0,\"end\":" + phaseEnd.ToString(System.Globalization.CultureInfo.InvariantCulture) + "}]");
            fx["elements"] = JObject.Parse("{\"fire\":{\"gradients\":{}}}");
            var drop = (JObject)fx["emitters"][0];
            drop["id"] = "drop";
            drop["phase"] = "impact";
            drop["anchor"] = "source";
            drop["loop"] = false;
            drop["rate"] = 0;
            drop["lifetime"] = life;
            drop["speed"] = 0;
            drop["bursts"] = JArray.Parse("[{\"time\":0,\"count\":3}]");
            drop["shape"] = JObject.Parse("{\"type\":\"point\"}");
            drop["velocity"] = JArray.Parse("[0,-3,0]");
            drop["collision"] = new JObject { ["plane"] = "ground", ["bounce"] = bounce, ["dampen"] = dampen, ["lifetimeLoss"] = lifetimeLoss };
            drop["subEmitters"] = JArray.Parse("[{\"trigger\":\"death\",\"emitter\":\"pop\"}]");
            var pop = (JObject)drop.DeepClone();
            pop.Remove("phase");
            pop.Remove("collision");
            pop.Remove("subEmitters");
            pop.Remove("velocity");
            pop["id"] = "pop";
            pop["sub"] = true;
            pop["lifetime"] = 0.5;
            pop["maxParticles"] = 50;
            pop["bursts"] = JArray.Parse("[{\"time\":0,\"count\":1}]");
            ((JArray)fx["emitters"]).Add(pop);
            return fx;
        }

        /// <summary>Most "pop" particles alive at once over <paramref name="steps"/> steps from <paramref name="at"/>.</summary>
        static int Pops(FxirEffect fx, Vector3 at, int steps, out float maxAbsY)
        {
            var h = FxPlayer.Play(fx, at, at);
            maxAbsY = 0f;
            try
            {
                ParticleSystem pop = null;
                foreach (var ps in h.GameObject.GetComponentsInChildren<ParticleSystem>(true)) if (ps.name == "pop") pop = ps;
                Assert.IsNotNull(pop);
                var buf = new ParticleSystem.Particle[64];
                var peak = 0;
                for (var i = 0; i < steps; i++)
                {
                    h.Step(OrbFixture.Dt);
                    var n = pop.GetParticles(buf);
                    peak = Mathf.Max(peak, n);
                    for (var k = 0; k < n; k++)
                    {
                        var p = pop.main.simulationSpace == ParticleSystemSimulationSpace.Local ? pop.transform.TransformPoint(buf[k].position) : buf[k].position;
                        maxAbsY = Mathf.Max(maxAbsY, Mathf.Abs(p.y));
                    }
                }
                return peak;
            }
            finally { Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void A_ground_kill_fires_the_death_sub_emitter_where_it_landed()
        {
            Assert.AreEqual(3, Pops(Drops(1, 0, 1), new Vector3(0, 1, 0), 40, out var y));
            Assert.Less(y, 0.06f);
        }

        [Test]
        public void A_drop_born_under_the_ground_and_killed_there_fires_too()
        {
            Assert.AreEqual(3, Pops(Drops(1, 0, 1), new Vector3(0, -0.5f, 0), 10, out _));
        }

        [Test]
        public void A_lifetime_death_of_a_whole_number_of_steps_fires()
        {
            // 0.2 s = 12 steps: Unity's own Death trigger fired nothing (LifeValues ends the particle with SetParticles)
            Assert.AreEqual(3, Pops(Drops(0, 0, 0, 0.2, 1), new Vector3(0, 5, 0), 40, out _), "phase outlives the drops");
            Assert.AreEqual(3, Pops(Drops(0, 0, 0, 0.2), new Vector3(0, 5, 0), 40, out _), "drops outlive the phase");
        }

        [Test]
        public void A_partial_lifetime_loss_does_not_fire_early()
        {
            Assert.AreEqual(0, Pops(Drops(0.1, 0.5, 0), new Vector3(0, 1, 0), 40, out _));
        }
    }
}
