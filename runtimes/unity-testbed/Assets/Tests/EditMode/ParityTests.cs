using System;
using System.IO;
using System.Linq;
using System.Reflection;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>Unity render differences from the web reference found by parity batch 1 (docs/reports/2026-12-05-parity-batch1.md).</summary>
    public class ParityTests
    {
        static string Effect(string id, string style = "toon") => Path.Combine(OrbFixture.RepoRoot, "effects", id, style + ".fx.json").Replace("\\", "/");

        /// <summary>Renders one effect with the batch rig; returns the frame's pixel at (x, y) with y down, as the PNG.</summary>
        static Color32 Pixel(string id, string element, string name, int frame, int x, int y, string style = "toon")
        {
            var dir = Path.Combine(OrbFixture.RepoRoot, "out", "parity-test", name).Replace("\\", "/");
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            var list = Path.Combine(dir, "list.json");
            File.WriteAllText(list, "[{\"fx\":\"" + Effect(id, style) + "\",\"element\":\"" + element + "\",\"seed\":1,\"out\":\"" + dir + "/a\"}]");
            RenderCli.RenderBatchFile(list);
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(Path.Combine(dir, "a", "frame_" + frame.ToString("00") + ".png")));
            var c = tex.GetPixel(x, tex.height - 1 - y);
            UnityEngine.Object.DestroyImmediate(tex);
            return c;
        }

        /// <summary>As <see cref="Pixel"/>: the pixels x0..x1-1 of row y (y down) of one frame.</summary>
        static Color32[] Row(string id, string element, string name, int frame, int y, int x0, int x1)
        {
            Pixel(id, element, name, frame, x0, y);
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(Path.Combine(OrbFixture.RepoRoot, "out", "parity-test", name, "a", "frame_" + frame.ToString("00") + ".png")));
            var o = new Color32[x1 - x0];
            for (var x = x0; x < x1; x++) o[x - x0] = tex.GetPixel(x, tex.height - 1 - y);
            UnityEngine.Object.DestroyImmediate(tex);
            return o;
        }

        [Test]
        public void Rig_ground_is_lit_only_by_the_effect_lights()
        {
            // torch frame 5, far edge of the ground disc: the web renders it near black (no ambient light in its scene).
            // Unity's default skybox ambient lit it blue-grey (45, 54, 70).
            var c = Pixel("environment_loop/torch", "fire", "ground", 5, 10, 500);
            Assert.LessOrEqual(Math.Max(c.r, Math.Max(c.g, c.b)), 12, "ground far from the light: " + c);
            Assert.LessOrEqual(c.b, c.r, "no blue ambient: " + c);
        }

        [Test]
        public void Hard_colour_bands_render_hard()
        {
            // burn flare_ring at frame 1 (t = 0.3 s, 83% of its 0.36 s life) is in its last band: #a3200c at alpha 0.35.
            // Unity blended across the band towards the previous key (156, 49, 17).
            var want = RenderSemantics.BlendPixel("alpha", "#101014", "#a3200c", 1, 0.35);
            var c = Pixel("status/burn", "fire", "bands", 1, 256, 155);
            var got = new[] { (int)c.r, c.g, c.b };
            for (var i = 0; i < 3; i++)
                Assert.AreEqual(want[i], got[i], 3, "ring pixel " + string.Join(",", got) + ", want " + string.Join(",", want));
        }

        [Test]
        public void Emitters_draw_in_emitter_order()
        {
            var fx = FxirParser.Parse(File.ReadAllText(Effect("status/burn")));
            var h = FxPlayer.Play(fx, Vector3.up, Vector3.up, "fire");
            try
            {
                for (var i = 0; i < fx.Emitters.Count; i++)
                {
                    var r = h.GameObject.transform.Find(fx.Emitters[i].Id).GetComponent<ParticleSystemRenderer>();
                    Assert.AreEqual(i, r.sortingOrder, fx.Emitters[i].Id);
                }
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void No_runtime_component_has_a_Unity_message_name_with_parameters()
        {
            // Unity logs "Script error (FxDriver): Start() can not take parameters" for such methods.
            var messages = new[] { "Awake", "Start", "Update", "LateUpdate", "FixedUpdate", "OnEnable", "OnDisable", "OnDestroy", "OnValidate", "Reset" };
            var bad = typeof(FxDriver).Assembly.GetTypes()
                .Where(t => typeof(MonoBehaviour).IsAssignableFrom(t))
                .SelectMany(t => t.GetMethods(BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly))
                .Where(m => messages.Contains(m.Name) && m.GetParameters().Length > 0)
                .Select(m => m.DeclaringType.Name + "." + m.Name)
                .ToList();
            CollectionAssert.IsEmpty(bad);
        }
        // ---- parity batch 2 ----

        [Test]
        public void Intensity_above_one_keeps_its_colour()
        {
            // beam/pillar holy frame 0: the guide ray (intensity 2.5, gold #fde998 at alpha 0.3). Particle colours are
            // Color32 (clamped at 1) and the 8-bit rig target clamped each fragment before blending, so the ray drew
            // grey-white (129, 129, 117) where the web draws gold (196, 181, 118).
            var best = new Color32(0, 0, 0, 0);
            foreach (var c in Row("beam/pillar", "holy", "intensity", 0, 100, 410, 436))
                if (c.r > best.r) best = c;
            Assert.GreaterOrEqual(best.r, 170, "ray brightest pixel " + best);
            Assert.GreaterOrEqual(best.r - best.b, 60, "gold, not grey: " + best);
        }

        [Test]
        public void Intensity_is_the_material_colour_scale()
        {
            var fx = FxirParser.Parse(File.ReadAllText(Effect("beam/pillar")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.right, "holy");
            try
            {
                var ps = h.GameObject.transform.Find("guide_ray").GetComponent<ParticleSystem>();
                Assert.AreEqual(Color.white, ps.main.startColor.color);
                Assert.AreEqual(2.5f, ps.GetComponent<ParticleSystemRenderer>().sharedMaterial.GetFloat("_TfxColorScale"), 1e-6f);
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Rate_emission_spawns_as_quarks_does()
        {
            // shield/dome rim: rate 4 in the loop phase (from 0.3 s = step 18). quarks spawns its first rate particle one
            // step after the phase starts; Unity's emission module waited 1/rate = 0.25 s (15 steps).
            var fx = FxirParser.Parse(File.ReadAllText(Effect("shield/dome")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, "arcane");
            try
            {
                var rim = h.GameObject.transform.Find("rim").GetComponent<ParticleSystem>();
                for (var i = 0; i < 19; i++) h.Step(1f / 60f);
                Assert.AreEqual(0, rim.particleCount, "step 19: loop entered, nothing spawned yet");
                h.Step(1f / 60f);
                Assert.AreEqual(1, rim.particleCount, "step 20: first rate particle");
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Burst_between_steps_waits_for_the_next_step()
        {
            // shield/dome break_shards: burst of 16 at 0.04 s into the outro. quarks fires it at the first step that
            // starts at or after 0.04 s; Unity fired it inside the step that crosses 0.04 s, one step early.
            var fx = FxirParser.Parse(File.ReadAllText(Effect("shield/dome")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, "arcane");
            try
            {
                var shards = h.GameObject.transform.Find("break_shards").GetComponent<ParticleSystem>();
                for (var i = 0; i < 40; i++) h.Step(1f / 60f);
                h.Stop(); // the outro starts with the next step
                h.Step(1f / 60f); // outro emission time 0 → 1/60
                h.Step(1f / 60f); // 1/60 → 2/60
                h.Step(1f / 60f); // 2/60 → 3/60: 0.04 s falls inside this step
                Assert.AreEqual(0, shards.particleCount, "not before the step that starts at 3/60 s");
                h.Step(1f / 60f);
                Assert.AreEqual(16, shards.particleCount);
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Rotation3d_uses_the_three_js_euler_order()
        {
            // slash/arc realistic frame 2: the blade (rotation3d [62, 32, 0], two axes) passes (339, 120) on the web
            // render. Per-axis Euler angles in Unity's Z-X-Y order stood the swing plane up elsewhere (iou 0).
            var c = Pixel("slash/arc", "physical", "rot3d", 2, 339, 120, "realistic");
            Assert.GreaterOrEqual(c.r, 150, "blade pixel " + c);
        }

        [Test]
        public void Sprite_rotation_is_degrees()
        {
            var fx = FxirParser.Parse(File.ReadAllText(Effect("slash/arc", "realistic")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.right, "physical");
            try
            {
                var r = h.GameObject.transform.Find("flash").GetComponent<ParticleSystem>().main.startRotation; // FXIR [0, 360] degrees
                Assert.AreEqual(2f * Mathf.PI, Mathf.Abs(r.constantMin - r.constantMax), 1e-4f);
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Size_over_life_is_one_step_late_as_on_the_web()
        {
            // beam/pillar pillar: one particle at the impact start, life 1.45 s, size curve 0.75 -> 1.3 within 3% of life.
            // quarks evaluates over-life values at the age before the step adds dt (spec/test-vectors/over-life.json).
            var fx = FxirParser.Parse(File.ReadAllText(Effect("beam/pillar")));
            var em = fx.Emitters.Find(e => e.Id == "pillar");
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.right, "holy");
            try
            {
                var ps = h.GameObject.transform.Find("pillar").GetComponent<ParticleSystem>();
                var buf = new ParticleSystem.Particle[1];
                var dt = 1f / 60f;
                var guard = 0;
                while (ps.particleCount == 0 && guard++ < 120) h.Step(dt);
                Assert.AreEqual(1, ps.particleCount);
                for (var k = 1; k <= 3; k++)
                {
                    ps.GetParticles(buf);
                    var age = buf[0].startLifetime - buf[0].remainingLifetime;
                    Assert.AreEqual(k * dt, age, 1e-4f, "age after step " + k);
                    var want = em.Size.Min * Curves.Evaluate(em.SizeOverLifetime, (k - 1) * dt / em.Lifetime.Min);
                    Assert.AreEqual(want, buf[0].GetCurrentSize(ps), 1e-3, "size after step " + k);
                    h.Step(dt);
                }
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }
    }
}
