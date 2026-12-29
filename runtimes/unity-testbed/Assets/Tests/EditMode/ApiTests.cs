using System;
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>The public Fx API, stepped by hand through FxDriver.Step. Until the reference effects (T16-T18) exist,
    /// status / loop / homing examples run on spec fixtures registered under the ids the docs use.</summary>
    public class ApiTests
    {
        const float Dt = 1f / 60f;
        readonly List<GameObject> made = new List<GameObject>();

        static string Fixture(string name) =>
            File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test", "fixtures", name + ".json"));

        /// <summary>status/burn and environment_loop/torch (as in the spec's calls), slash/arc (homing, with feel).</summary>
        static void UseFixtures()
        {
            var files = new Dictionary<string, string>
            {
                ["status/burn/toon"] = Fixture("compound-min"),
                ["environment_loop/torch/toon"] = Fixture("loop-min"),
                ["slash/arc/toon"] = Fixture("mesh-min"),
                ["projectile/orb/toon"] = Fixture("orb-min"),
            };
            FxDriver.UseSource(new List<string>(files.Keys), k => files[k]);
        }

        [SetUp]
        public void Setup()
        {
            FxDriver.Shutdown();
            Fx.ShakeCamera = null;
            Fx.DefaultStyle = "toon";
        }

        [TearDown]
        public void Clean()
        {
            FxDriver.Shutdown();
            Fx.ShakeCamera = null;
            foreach (var go in made) if (go != null) UnityEngine.Object.DestroyImmediate(go);
            made.Clear();
        }

        GameObject Unit(string name, Vector3 at)
        {
            var go = new GameObject(name);
            go.transform.position = at;
            made.Add(go);
            return go;
        }

        static void Run(int frames) { for (var i = 0; i < frames; i++) FxDriver.Step(Dt); }

        [Test]
        public void Spec_call_play_orb_between_two_transforms_fires_OnHit_once()
        {
            var a = Unit("a", new Vector3(-2, 1, 0));
            var b = Unit("b", new Vector3(2, 1, 0));
            var hits = 0;
            FxHitEvent last = default;
            var play = Fx.Play("projectile/orb", element: "fire", from: a.transform, to: b.transform)
                .OnHit(e => { hits++; last = e; });
            Run(150);
            Assert.AreEqual(1, hits);
            Assert.AreEqual("projectile/orb", last.Id);
            Assert.AreEqual("fire", last.Element);
            Assert.AreEqual(2f, last.Position.x, 1e-3f);
            Assert.IsTrue(play.Done);
        }

        [Test]
        public void FxIds_constants_work_in_every_overload()
        {
            var hits = 0;
            Fx.Play(FxIds.Projectile.Orb, element: "ice", from: new Vector3(-1, 1, 0), to: new Vector3(1, 1, 0)).OnHit(_ => hits++);
            Fx.Play(FxIds.Projectile.Orb, new Vector3(0, 1, 0), element: "ice").OnHit(_ => hits++);
            Fx.Play(FxIds.Projectile.Orb, element: "ice", from: Unit("p", Vector3.zero).transform).OnHit(_ => hits++);
            Run(150);
            Assert.AreEqual(3, hits);
        }

        [Test]
        public void Short_id_form_plays_with_its_element()
        {
            FxHitEvent last = default;
            Fx.Play("projectile/orb:ice", new Vector3(0, 1, 0)).OnHit(e => last = e);
            Run(150);
            Assert.AreEqual("ice", last.Element);
        }

        [Test]
        public void Typo_in_the_id_throws_the_TypeScript_text()
        {
            var ex = Assert.Throws<FxNotFoundException>(() => Fx.Play("projectil/orb", Vector3.zero));
            Assert.AreEqual("unknown effect \"projectil/orb\". Did you mean \"projectile/orb\"?\nSearch: npx tavlei-fx search \"projectil/orb\"", ex.Message);
        }

        [Test]
        public void Typo_in_the_element_throws_with_a_suggestion_but_a_real_element_the_effect_lacks_is_tinted()
        {
            var ex = Assert.Throws<FxNotFoundException>(() => Fx.Play("projectile/orb", Vector3.zero, element: "fyre"));
            Assert.AreEqual("unknown element \"fyre\". Did you mean \"fire\"?", ex.Message);
            var hits = 0;
            Fx.Play("projectile/orb", element: "poison", from: new Vector3(-1, 1, 0), to: new Vector3(1, 1, 0)).OnHit(_ => hits++);
            Run(150);
            Assert.AreEqual(1, hits);
        }

        [Test]
        public void Unknown_style_throws_naming_the_known_ones()
        {
            var ex = Assert.Throws<FxNotFoundException>(() => Fx.Play("projectile/orb", Vector3.zero, style: "tonn"));
            StringAssert.StartsWith("unknown style \"tonn\"", ex.Message);
            StringAssert.Contains("toon", ex.Message);
        }

        [Test]
        public void DefaultStyle_starts_as_toon()
        {
            Fx.DefaultStyle = null;
            Assert.AreEqual("toon", Fx.DefaultStyle);
        }

        [Test]
        public void Phase_events_and_OnDone_and_unknown_phase()
        {
            UseFixtures();
            var phases = new List<string>();
            var done = 0;
            var p = Fx.Play("projectile/orb", new Vector3(0, 1, 0))
                .On("impact", () => phases.Add("impact")).OnDone(() => done++);
            Run(200);
            Assert.AreEqual(new[] { "impact" }, phases);
            Assert.AreEqual(1, done);
            var ex = Assert.Throws<ArgumentException>(() => Fx.Play("projectile/orb", Vector3.zero).On("impakt", () => { }));
            StringAssert.Contains("impakt", ex.Message);
            StringAssert.Contains("travel", ex.Message);
        }

        [Test]
        public void Stop_on_a_one_shot_does_nothing_and_twice_is_fine()
        {
            var hits = 0;
            var p = Fx.Play("projectile/orb", from: new Vector3(-1, 1, 0), to: new Vector3(1, 1, 0)).OnHit(_ => hits++);
            Run(10);
            p.Stop();
            p.Stop();
            Run(150);
            Assert.AreEqual(1, hits);
        }

        [Test]
        public void A_hundred_plays_in_one_frame_give_a_hundred_hits_and_the_pool_keeps_at_most_eight()
        {
            var hits = 0;
            for (var i = 0; i < 100; i++)
                Fx.Play("projectile/orb", element: "fire", from: new Vector3(-1, 1, 0), to: new Vector3(1, 1, 0)).OnHit(_ => hits++);
            Assert.AreEqual(100, FxDriver.ActiveCount);
            Run(150);
            Assert.AreEqual(100, hits);
            Assert.AreEqual(0, FxDriver.ActiveCount);
            var kept = FxDriver.PooledCount("projectile/orb", "fire");
            Assert.AreEqual(8, kept);
            // a second wave is served from the pool and still plays through
            var more = 0;
            for (var i = 0; i < 5; i++) Fx.Play("projectile/orb", element: "fire", from: Vector3.zero, to: Vector3.right).OnHit(_ => more++);
            Assert.AreEqual(3, FxDriver.PooledCount("projectile/orb", "fire"));
            Run(150);
            Assert.AreEqual(5, more);
            Assert.AreEqual(8, FxDriver.PooledCount("projectile/orb", "fire"));
        }

        [Test]
        public void Spec_call_status_burn_extends_without_a_second_overlay()
        {
            UseFixtures();
            var unit = Unit("enemy", Vector3.zero);
            var s = Fx.Status(unit.transform, "status/burn", seconds: 3);
            Assert.AreEqual(3f, s.Remaining, 1e-4f);
            Assert.AreEqual(1, FxDriver.ActiveCount);
            Run(60);
            Assert.AreEqual(2f, s.Remaining, 0.02f);
            var again = Fx.Status(unit.transform, "status/burn", seconds: 3);
            Assert.AreSame(s, again);
            Assert.AreEqual(3f, s.Remaining, 1e-4f);
            Assert.AreEqual(1, FxDriver.ActiveCount, "no second overlay");
            Fx.Status(unit.transform, "status/burn", seconds: 1); // shorter: keeps the longer remaining
            Assert.AreEqual(3f, s.Remaining, 1e-4f);
            Run(200); // 3 s + outro
            Assert.AreEqual(0f, s.Remaining);
            Run(30);
            Assert.AreEqual(0, FxDriver.ActiveCount);
        }

        [Test]
        public void Status_is_per_target_and_id_and_Remove_ends_it_early()
        {
            UseFixtures();
            var a = Unit("a", Vector3.zero);
            var b = Unit("b", Vector3.zero);
            var sa = Fx.Status(a.transform, "status/burn", seconds: 5);
            var sb = Fx.Status(b.transform, "status/burn", seconds: 5);
            Assert.AreNotSame(sa, sb);
            Assert.AreEqual(2, FxDriver.ActiveCount);
            sa.Remove();
            Assert.AreEqual(0f, sa.Remaining);
            Run(60); // outro (0.3 s) finishes
            Assert.AreEqual(1, FxDriver.ActiveCount);
            Assert.AreEqual(5f - 1f, sb.Remaining, 0.02f);
        }

        [Test]
        public void A_destroyed_status_target_ends_the_status_silently()
        {
            UseFixtures();
            var unit = Unit("enemy", Vector3.zero);
            var s = Fx.Status(unit.transform, "status/burn", seconds: 10);
            Run(10);
            UnityEngine.Object.DestroyImmediate(unit);
            Assert.DoesNotThrow(() => Run(5));
            Assert.AreEqual(0, FxDriver.ActiveCount);
            Assert.AreEqual(0f, s.Remaining);
        }

        [Test]
        public void Status_on_a_destroyed_target_is_an_error_naming_the_fix()
        {
            UseFixtures();
            var unit = Unit("enemy", Vector3.zero);
            var t = unit.transform;
            UnityEngine.Object.DestroyImmediate(unit);
            var ex = Assert.Throws<ArgumentException>(() => Fx.Status(t, "status/burn", seconds: 1));
            StringAssert.Contains("destroyed", ex.Message);
        }

        [Test]
        public void Proc_replays_the_flash_without_duplicating_the_loop_or_touching_a_reused_handle()
        {
            UseFixtures();
            var owner = Unit("holder", Vector3.zero);
            var shield = Fx.Loop("status/burn", owner.transform);
            Run(30);
            var flash = owner.transform.GetChild(0).Find("proc_flash").GetComponent<ParticleSystem>();
            Assert.AreEqual(0, flash.particleCount);
            shield.Proc();
            Run(2);
            Assert.AreEqual(1, flash.particleCount);
            Assert.AreEqual(1, FxDriver.ActiveCount);

            Run(30);
            shield.Stop();
            shield.Proc();
            Run(2);
            Assert.AreEqual(0, flash.particleCount);
            Run(30);
            Assert.IsTrue(shield.Done);

            var next = Fx.Loop("status/burn", owner.transform);
            Run(30);
            Assert.AreSame(flash, owner.transform.GetChild(0).Find("proc_flash").GetComponent<ParticleSystem>());
            shield.Proc();
            Run(2);
            Assert.AreEqual(0, flash.particleCount);
            next.Proc();
            Run(2);
            Assert.AreEqual(1, flash.particleCount);
            next.Stop();
        }

        [Test]
        public void Spec_call_loop_lasts_until_Stop_then_plays_its_outro()
        {
            UseFixtures();
            var l = Fx.Loop("environment_loop/torch", new Vector3(3, 0, 0));
            l.Proc(); // A plain loop has no proc phase.
            Run(600); // 10 s
            Assert.IsFalse(l.Done);
            l.Stop();
            l.Stop();
            Run(130); // outro 0.7 s
            Assert.IsTrue(l.Done);
            Assert.AreEqual(0, FxDriver.ActiveCount);
        }

        [Test]
        public void Loop_with_a_parent_follows_it_and_dies_silently_with_it()
        {
            UseFixtures();
            var parent = Unit("torch holder", new Vector3(1, 2, 3));
            var l = Fx.Loop("environment_loop/torch", parent.transform);
            Run(5);
            var root = parent.transform.GetChild(0);
            StringAssert.StartsWith("fx:", root.name);
            parent.transform.position = new Vector3(5, 5, 5);
            Assert.AreEqual(new Vector3(5, 5, 5), root.position, "follows the parent");
            UnityEngine.Object.DestroyImmediate(parent);
            Assert.DoesNotThrow(() => Run(5));
            Assert.IsTrue(l.Done);
            Assert.AreEqual(0, FxDriver.ActiveCount);
        }

        [Test]
        public void A_destroyed_target_mid_flight_still_gives_exactly_one_hit_at_the_last_position()
        {
            UseFixtures();
            var from = Unit("from", new Vector3(-2, 1, 0));
            var to = Unit("to", new Vector3(2, 1, 0));
            var hits = new List<FxHitEvent>();
            Fx.Play("slash/arc", element: "fire", from: from.transform, to: to.transform).OnHit(hits.Add); // homing
            Run(5);
            to.transform.position = new Vector3(3, 1, 0);
            Run(2);
            UnityEngine.Object.DestroyImmediate(to);
            Assert.DoesNotThrow(() => Run(120));
            Assert.AreEqual(1, hits.Count);
            Assert.AreEqual(3f, hits[0].Position.x, 1e-3f);
        }

        [Test]
        public void Hitstop_is_an_opt_in_event_and_only_a_registered_camera_shakes()
        {
            UseFixtures();
            var stops = new List<float>();
            Action<float> h = s => stops.Add(s);
            Fx.Hitstop += h;
            try
            {
                // no camera registered: no shake, hitstop still raised
                var cam = Unit("cam", new Vector3(0, 1, -10)).AddComponent<Camera>();
                Fx.Play("slash/arc", from: new Vector3(-1, 1, 0), to: new Vector3(1, 1, 0));
                Run(40);
                Assert.AreEqual(new Vector3(0, 1, -10), cam.transform.position);
                CollectionAssert.AreEqual(new[] { 0.06f }, stops);

                Fx.ShakeCamera = cam;
                Fx.Play("slash/arc", from: new Vector3(-1, 1, 0), to: new Vector3(1, 1, 0));
                var moved = false;
                for (var i = 0; i < 40; i++)
                {
                    FxDriver.Step(Dt);
                    if ((cam.transform.position - new Vector3(0, 1, -10)).sqrMagnitude > 1e-8f) moved = true;
                }
                Assert.IsTrue(moved, "camera shook during impact");
                Run(20);
                Assert.AreEqual(0f, (cam.transform.position - new Vector3(0, 1, -10)).magnitude, 1e-5f, "back at its base");
            }
            finally { Fx.Hitstop -= h; }
        }

        [Test]
        public void Handles_are_reused_from_the_pool_and_start_over_clean()
        {
            var first = new List<int>();
            var second = new List<int>();
            Fx.Play("projectile/orb", from: Vector3.zero, to: Vector3.right).On("travel", () => first.Add(1)).OnDone(() => first.Add(2));
            Run(150);
            Assert.AreEqual(new[] { 1, 2 }, first);
            Assert.AreEqual(1, FxDriver.PooledCount("projectile/orb"));
            Fx.Play("projectile/orb", from: Vector3.zero, to: Vector3.right).On("travel", () => second.Add(1)).OnDone(() => second.Add(2));
            Assert.AreEqual(0, FxDriver.PooledCount("projectile/orb"));
            Run(150);
            Assert.AreEqual(new[] { 1, 2 }, second);
            Assert.AreEqual(new[] { 1, 2 }, first, "the old listeners did not fire again");
        }
    }
}
