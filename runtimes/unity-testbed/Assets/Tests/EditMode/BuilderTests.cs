using System.Collections.Generic;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;
using UnityEngine.Rendering;

namespace Tavlei.Fx.Testbed.Tests
{
    public class BuilderTests
    {
        readonly List<GameObject> made = new List<GameObject>();

        [TearDown]
        public void Clean()
        {
            foreach (var go in made) if (go != null) Object.DestroyImmediate(go);
            made.Clear();
        }

        GameObject Build(FxirEffect fx, string element)
        {
            var go = FxBuilder.Build(fx, element);
            made.Add(go);
            return go;
        }

        FxHandle Play(FxirEffect fx, Vector3 from, Vector3 to, string element = null)
        {
            var h = FxPlayer.Play(fx, from, to, element);
            made.Add(h.GameObject);
            return h;
        }

        [Test]
        public void Build_creates_one_ParticleSystem_per_emitter_named_by_id()
        {
            var fx = OrbFixture.Load();
            var go = Build(fx, "fire");
            var systems = go.GetComponentsInChildren<ParticleSystem>();
            Assert.AreEqual(fx.Emitters.Count, systems.Length);
            for (var i = 0; i < fx.Emitters.Count; i++) Assert.AreEqual(fx.Emitters[i].Id, systems[i].name);
        }

        [Test]
        public void Random_seed_is_fixed_to_seed_plus_emitter_index()
        {
            var fx = OrbFixture.Load();
            fx.Seed = 7;
            var systems = Build(fx, "ice").GetComponentsInChildren<ParticleSystem>();
            for (var i = 0; i < systems.Length; i++)
            {
                Assert.IsFalse(systems[i].useAutoRandomSeed, systems[i].name);
                Assert.AreEqual((uint)(7 + i), systems[i].randomSeed, systems[i].name);
            }
        }

        [Test]
        public void Stretched_emitters_get_length_size_plus_speed_times_stretch()
        {
            var fx = OrbFixture.Load();
            var go = Build(fx, "fire");
            var stretched = 0;
            foreach (var r in go.GetComponentsInChildren<ParticleSystemRenderer>())
            {
                var em = fx.Emitters.Find(e => e.Id == r.name);
                if (em.Render.Mode != "stretched") continue;
                stretched++;
                Assert.AreEqual(ParticleSystemRenderMode.Stretch, r.renderMode, r.name);
                Assert.AreEqual(1f, r.lengthScale, 1e-6f, r.name);
                Assert.AreEqual((float)em.Render.Stretch, r.velocityScale, 1e-6f, r.name);
            }
            Assert.Greater(stretched, 0, "the orb fixture has a stretched emitter");
        }

        [Test]
        public void Blend_modes_map_to_additive_and_alpha_materials()
        {
            var fx = OrbFixture.Load();
            var go = Build(fx, "fire");
            foreach (var r in go.GetComponentsInChildren<ParticleSystemRenderer>())
            {
                var em = fx.Emitters.Find(e => e.Id == r.name);
                var dst = (BlendMode)(int)r.sharedMaterial.GetFloat("_DstBlend");
                Assert.AreEqual(em.Render.Blend == "additive" ? BlendMode.One : BlendMode.OneMinusSrcAlpha, dst, r.name);
                Assert.IsNotNull(r.sharedMaterial.GetTexture("_BaseMap"), r.name);
            }
        }

        [Test]
        public void OnHit_fires_once_at_hit_time_when_stepping_1_60()
        {
            var fx = OrbFixture.Load();
            var calls = 0;
            var stepAtHit = -1;
            var step = 0;
            var h = Play(fx, OrbFixture.From, OrbFixture.To).OnHit(() => { calls++; stepAtHit = step; });
            for (step = 1; step <= 120; step++) h.Step(OrbFixture.Dt);
            Assert.AreEqual(1, calls);
            Assert.AreEqual(66, stepAtHit); // 66 / 60 = 1.1 s = impact.start
            Assert.IsTrue(h.Done);
        }

        [Test]
        public void Not_done_before_duration()
        {
            var h = Play(OrbFixture.Load(), OrbFixture.From, OrbFixture.To);
            for (var i = 0; i < 119; i++) h.Step(OrbFixture.Dt);
            Assert.IsFalse(h.Done);
            h.Step(OrbFixture.Dt);
            Assert.IsTrue(h.Done);
        }

        [Test]
        public void Zero_distance_plays_without_NaN_and_hits_once()
        {
            var fx = OrbFixture.Load();
            var calls = 0;
            var h = Play(fx, Vector3.zero, Vector3.zero).OnHit(() => calls++);
            var buf = new ParticleSystem.Particle[5000];
            for (var i = 0; i < 120; i++)
            {
                h.Step(OrbFixture.Dt);
                foreach (var ps in h.GameObject.GetComponentsInChildren<ParticleSystem>())
                {
                    Assert.IsFalse(float.IsNaN(ps.transform.position.y), ps.name);
                    var n = ps.GetParticles(buf);
                    for (var k = 0; k < n; k++) Assert.IsFalse(float.IsNaN(buf[k].position.x + buf[k].position.y + buf[k].position.z), ps.name);
                }
            }
            Assert.AreEqual(1, calls);
        }

        [Test]
        public void Unknown_element_throws_with_a_suggestion()
        {
            // S1 T15: a name that is no taxonomy element at all is the same error as in the web runtime; a real taxonomy
            // element the effect lacks is tinted instead (ApiTests).
            var fx = OrbFixture.Load();
            var e = Assert.Throws<FxNotFoundException>(() => Build(fx, "fyre"));
            Assert.AreEqual("unknown element \"fyre\". Did you mean \"fire\"?", e.Message);
        }

        [Test]
        public void Gradient_with_more_than_8_keys_is_an_error_naming_the_emitter()
        {
            var fx = OrbFixture.Load();
            var g = new FxGradient();
            for (var i = 0; i < 9; i++) g.Keys.Add(new FxGradientKey { T = i / 8f, R = 1, G = 1, B = 1, A = 1 });
            fx.Elements["fire"].Gradients["trail"] = g;
            var e = Assert.Throws<FxirException>(() => Build(fx, "fire"));
            StringAssert.Contains("trail", e.Message);
            StringAssert.Contains("9", e.Message);
        }

        [Test]
        public void Particles_appear_during_charge()
        {
            var h = Play(OrbFixture.Load(), OrbFixture.From, OrbFixture.To);
            for (var i = 0; i < 5; i++) h.Step(OrbFixture.Dt);
            var glow = h.GameObject.transform.Find("charge_glow").GetComponent<ParticleSystem>();
            Assert.Greater(glow.particleCount, 0);
            var core = h.GameObject.transform.Find("core").GetComponent<ParticleSystem>();
            Assert.AreEqual(0, core.particleCount); // travel has not started
        }
        [Test]
        public void Hard_stop_bands_survive_as_flat_colour_bands()
        {
            var fx = OrbFixture.Load();
            var core = Build(fx, "fire").transform.Find("core").GetComponent<ParticleSystem>();
            var g = core.colorOverLifetime.color.gradient;
            ColorUtility.TryParseHtmlString("#fff2c8", out var band0);
            ColorUtility.TryParseHtmlString("#ffb23a", out var band1);
            ColorUtility.TryParseHtmlString("#ee5a14", out var band2);
            AssertColor(band0, g.Evaluate(0.1f));
            AssertColor(band0, g.Evaluate(0.32f));
            AssertColor(band1, g.Evaluate(0.35f));
            AssertColor(band1, g.Evaluate(0.65f));
            AssertColor(band2, g.Evaluate(0.9f));
        }

        static void AssertColor(Color want, Color got)
        {
            Assert.AreEqual(want.r, got.r, 0.01f, "r");
            Assert.AreEqual(want.g, got.g, 0.01f, "g");
            Assert.AreEqual(want.b, got.b, 0.01f, "b");
        }
    }
}
