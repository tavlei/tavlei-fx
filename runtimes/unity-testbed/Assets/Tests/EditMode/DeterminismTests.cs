using NUnit.Framework;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    public class DeterminismTests
    {
        static float[] Snapshot(int seed, int steps)
        {
            var fx = OrbFixture.Load();
            fx.Seed = seed;
            var h = FxPlayer.Play(fx, OrbFixture.From, OrbFixture.To, "fire");
            try
            {
                for (var i = 0; i < steps; i++) h.Step(OrbFixture.Dt);
                var buf = new ParticleSystem.Particle[5000];
                var list = new System.Collections.Generic.List<float>();
                foreach (var ps in h.GameObject.GetComponentsInChildren<ParticleSystem>())
                {
                    var n = ps.GetParticles(buf);
                    list.Add(n);
                    for (var k = 0; k < n; k++)
                    {
                        var p = buf[k].position;
                        list.Add(p.x); list.Add(p.y); list.Add(p.z); list.Add(buf[k].GetCurrentSize(ps));
                    }
                }
                return list.ToArray();
            }
            finally { Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Same_seed_gives_identical_particles()
        {
            Assert.AreEqual(Snapshot(1, 75), Snapshot(1, 75));
        }

        [Test]
        public void Different_seed_gives_different_particles()
        {
            Assert.AreNotEqual(Snapshot(1, 75), Snapshot(2, 75)); // negative control
        }
    }
}
