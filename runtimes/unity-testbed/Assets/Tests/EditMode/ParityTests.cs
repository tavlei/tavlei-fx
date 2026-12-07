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

        /// <summary>A frozen FXIR fixture (spec/test/fixtures), for tests that pin an emitter's numbers or pixels: library
        /// effects get redesigned, the fixture does not. Pass it as the id of <see cref="Pixel"/> / <see cref="Row"/>.</summary>
        static string Fixture(string name) => Path.Combine(OrbFixture.RepoRoot, "spec", "test", "fixtures", name + ".json").Replace("\\", "/");

        /// <summary>beam/pillar toon as it was before its rework (#239), procedural textures only.</summary>
        static readonly string PillarFixture = Fixture("pillar-parity");

        /// <summary>Renders one effect with the batch rig; returns the frame's pixel at (x, y) with y down, as the PNG.</summary>
        static Color32 Pixel(string id, string element, string name, int frame, int x, int y, string style = "toon")
        {
            var dir = Path.Combine(OrbFixture.RepoRoot, "out", "parity-test", name).Replace("\\", "/");
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            var list = Path.Combine(dir, "list.json");
            File.WriteAllText(list, "[{\"fx\":\"" + (id.EndsWith(".json") ? id : Effect(id, style)) + "\",\"element\":\"" + element + "\",\"seed\":1,\"out\":\"" + dir + "/a\"}]");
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
            // torch frame 5, far edge of the ground disc: the web leaves it at the rig background #101014 (the ground is an
            // additive light receiver, no ambient light in its scene). Unity's default skybox ambient lit it blue-grey
            // (45, 54, 70); an opaque ground rendered it black.
            var c = Pixel("environment_loop/torch", "fire", "ground", 5, 10, 500);
            Assert.AreEqual(0x10, c.r, 3, "ground far from the light is the background: " + c);
            Assert.AreEqual(0x10, c.g, 3, "ground far from the light is the background: " + c);
            Assert.AreEqual(0x14, c.b, 3, "ground far from the light is the background: " + c);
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
        public void Emitters_draw_in_web_batch_order()
        {
            // the web draws batches in the order of their first emitter: flare_sparks (spark, additive) joins no earlier
            // batch, inner and core join earlier ones (spec drawSequence; runtimes/web/test/layer-order.test.ts checks
            // every library effect against quarks)
            var fx = FxirParser.Parse(File.ReadAllText(Effect("status/burn")));
            var want = new[] { "glow", "smoke", "outro_smoke", "flare_ring", "licks", "flare", "inner", "core", "flare_sparks", "embers" };
            var h = FxPlayer.Play(fx, Vector3.up, Vector3.up, "fire");
            try
            {
                var got = fx.Emitters
                    .Select(e => (e.Id, order: h.GameObject.transform.Find(e.Id).GetComponent<ParticleSystemRenderer>().sortingOrder))
                    .OrderBy(x => x.order).Select(x => x.Id).ToArray();
                Assert.AreEqual(want, got);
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
            // pillar fixture (beam/pillar toon before #239), holy frame 0: the guide ray (intensity 2.5, gold #fde998 at alpha 0.3; rig from/to at x = +-1 since #157, the row was x 410-436 at +-1.4). Particle colours are
            // Color32 (clamped at 1) and the 8-bit rig target clamped each fragment before blending, so the ray drew
            // grey-white (129, 129, 117) where the web draws gold (196, 181, 118).
            var best = new Color32(0, 0, 0, 0);
            foreach (var c in Row(PillarFixture, "holy", "intensity", 0, 100, 366, 392))
                if (c.r > best.r) best = c;
            Assert.GreaterOrEqual(best.r, 170, "ray brightest pixel " + best);
            Assert.GreaterOrEqual(best.r - best.b, 60, "gold, not grey: " + best);
        }

        [Test]
        public void Intensity_is_the_material_colour_scale()
        {
            var fx = FxirParser.Parse(File.ReadAllText(PillarFixture));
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
            // slash/arc realistic frame 2: the blade (rotation3d [62, 32, 0], two axes) passes (382, 120) on the web (was 339 before the rig narrowed from/to to +-1 in #157)
            // render. Per-axis Euler angles in Unity's Z-X-Y order stood the swing plane up elsewhere (iou 0).
            var c = Pixel("slash/arc", "physical", "rot3d", 2, 382, 120, "realistic");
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
            // pillar fixture (beam/pillar toon before #239), pillar: one particle at the impact start, life 1.45 s, size curve 0.75 -> 1.3 within 3% of life.
            // quarks evaluates over-life values at the age before the step adds dt (spec/test-vectors/over-life.json).
            var fx = FxirParser.Parse(File.ReadAllText(PillarFixture));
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

        [Test]
        public void Fade_in_emitters_are_invisible_in_their_first_step()
        {
            // slash/arc realistic frame 1: air (refraction) and smear fade in from alpha 0. The web evaluates their
            // colour one step late, so in their first step they are fully transparent (Unity drew them: centroid 77.7).
            var fx = FxirParser.Parse(File.ReadAllText(Effect("slash/arc", "realistic")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.right, "physical");
            try
            {
                var air = h.GameObject.transform.Find("air").GetComponent<ParticleSystem>();
                var smear = h.GameObject.transform.Find("smear").GetComponent<ParticleSystem>();
                var buf = new ParticleSystem.Particle[1];
                var guard = 0;
                while (air.particleCount == 0 && guard++ < 120) h.Step(1f / 60f);
                Assert.AreEqual(1, air.particleCount);
                Assert.AreEqual(1, smear.particleCount);
                air.GetParticles(buf);
                Assert.AreEqual(0, buf[0].GetCurrentColor(air).a, "air alpha in its first step");
                smear.GetParticles(buf);
                Assert.AreEqual(0, buf[0].GetCurrentColor(smear).a, "smear alpha in its first step");
                h.Step(1f / 60f);
                air.GetParticles(buf);
                Assert.Greater(buf[0].GetCurrentColor(air).a, 0, "air fades in from its second step");
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        /// <summary>slash/arc realistic with one billboard particle: the hard "streak" texture (fat head at +u), size 1.6,
        /// a fixed sprite rotation, white, rendered with the batch rig; returns the frame 3 path.</summary>
        static string StreakFrame(int degrees)
        {
            var fx = Newtonsoft.Json.Linq.JObject.Parse(File.ReadAllText(Effect("slash/arc", "realistic")));
            var white = Newtonsoft.Json.Linq.JArray.Parse("[{\"a\":1,\"color\":\"#ffffff\",\"t\":0},{\"a\":1,\"color\":\"#ffffff\",\"t\":1}]");
            var em = (Newtonsoft.Json.Linq.JObject)((Newtonsoft.Json.Linq.JArray)fx["emitters"]).First(e => (string)e["id"] == "flash_core");
            em["lifetime"] = 1.5;
            em["size"] = 1.6;
            em["rotation"] = new Newtonsoft.Json.Linq.JArray(degrees, degrees);
            em["colorOverLifetime"] = white;
            em["render"]["texture"] = "streak";
            em["render"]["intensity"] = 1;
            fx["emitters"] = new Newtonsoft.Json.Linq.JArray(em);
            foreach (var el in ((Newtonsoft.Json.Linq.JObject)fx["elements"]).Properties())
                if (el.Value["gradients"] is Newtonsoft.Json.Linq.JObject)
                    el.Value["gradients"] = new Newtonsoft.Json.Linq.JObject { ["flash_core"] = white.DeepClone() };
            fx["lights"] = new Newtonsoft.Json.Linq.JArray();
            var dir = Path.Combine(OrbFixture.RepoRoot, "out", "parity-test", "streak" + degrees).Replace("\\", "/");
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            File.WriteAllText(dir + "/streak.fx.json", fx.ToString());
            File.WriteAllText(dir + "/list.json", "[{\"fx\":\"" + dir + "/streak.fx.json\",\"element\":\"physical\",\"seed\":1,\"out\":\"" + dir + "/a\"}]");
            RenderCli.RenderBatchFile(dir + "/list.json");
            return dir + "/a/frame_03.png";
        }

        /// <summary>Screen direction (degrees, counter-clockwise from +x, y up) from the streak's centroid to its fat head:
        /// the principal axis of the bright pixels, signed by the third moment along it.</summary>
        static double HeadDirection(string png)
        {
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(png));
            var px = tex.GetPixels32();
            int w = tex.width, h = tex.height;
            UnityEngine.Object.DestroyImmediate(tex);
            var bg = px[0];
            double sw = 0, sx = 0, sy = 0;
            var pts = new System.Collections.Generic.List<(double x, double y, double w)>();
            for (var i = 0; i < px.Length; i++)
            {
                var v = (px[i].r + px[i].g + px[i].b - bg.r - bg.g - bg.b) / 3.0;
                if (v < 20) continue;
                double x = i % w, y = i / w; // GetPixels rows run bottom-up: y is up
                pts.Add((x, y, v));
                sw += v; sx += v * x; sy += v * y;
            }
            Assert.Greater(pts.Count, 500, "streak drawn");
            double cx = sx / sw, cy = sy / sw, xx = 0, yy = 0, xy = 0;
            foreach (var p in pts) { xx += p.w * (p.x - cx) * (p.x - cx); yy += p.w * (p.y - cy) * (p.y - cy); xy += p.w * (p.x - cx) * (p.y - cy); }
            var th = 0.5 * Math.Atan2(2 * xy, xx - yy);
            double skew = 0;
            foreach (var p in pts) { var u = (p.x - cx) * Math.Cos(th) + (p.y - cy) * Math.Sin(th); skew += p.w * u * u * u; }
            var deg = th * 180 / Math.PI + (skew < 0 ? 180 : 0);
            return (deg % 360 + 360) % 360;
        }

        /// <summary>explosion/magic with only its ground rune: one white sprite (<paramref name="texture"/>, size 2) in
        /// <paramref name="mode"/>, no size curve, rendered with the batch rig; returns frame 3 as grey levels (y down) and its width.</summary>
        static (int[] grey, int w) RuneFrame(string mode, string texture)
        {
            var fx = Newtonsoft.Json.Linq.JObject.Parse(File.ReadAllText(Effect("explosion/magic")));
            var white = Newtonsoft.Json.Linq.JArray.Parse("[{\"a\":1,\"color\":\"#ffffff\",\"t\":0},{\"a\":1,\"color\":\"#ffffff\",\"t\":1}]");
            var em = (Newtonsoft.Json.Linq.JObject)((Newtonsoft.Json.Linq.JArray)fx["emitters"]).First(e => (string)e["id"] == "rune");
            em["size"] = 2.0;
            em.Remove("sizeOverLifetime");
            em["colorOverLifetime"] = white;
            em["render"]["texture"] = texture;
            em["render"]["mode"] = mode;
            fx["emitters"] = new Newtonsoft.Json.Linq.JArray(em);
            foreach (var el in ((Newtonsoft.Json.Linq.JObject)fx["elements"]).Properties())
                if (el.Value["gradients"] is Newtonsoft.Json.Linq.JObject)
                    el.Value["gradients"] = new Newtonsoft.Json.Linq.JObject { ["rune"] = white.DeepClone() };
            fx["lights"] = new Newtonsoft.Json.Linq.JArray();
            var dir = Path.Combine(OrbFixture.RepoRoot, "out", "parity-test", "rune-" + mode + "-" + texture).Replace("\\", "/");
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            File.WriteAllText(dir + "/rune.fx.json", fx.ToString());
            File.WriteAllText(dir + "/list.json", "[{\"fx\":\"" + dir + "/rune.fx.json\",\"element\":\"neutral\",\"seed\":1,\"out\":\"" + dir + "/a\"}]");
            RenderCli.RenderBatchFile(dir + "/list.json");
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(dir + "/a/frame_03.png"));
            var px = tex.GetPixels32();
            var w = tex.width;
            UnityEngine.Object.DestroyImmediate(tex);
            return (px.Select(c => (c.r + c.g + c.b) / 3).ToArray(), w);
        }

        /// <summary>Width in pixels of the widest row of the white "disc" rune (<see cref="RuneFrame"/>) at half its
        /// brightness (half-height edges do not move with the edge blur of either engine).</summary>
        static int DiscWidth(string mode)
        {
            var (px, w) = RuneFrame(mode, "disc");
            var h = px.Length / w;
            var bg = px[0];
            var peak = px.Max();
            var half = bg + (peak - bg) / 2.0;
            var widest = 0;
            for (var y = 0; y < h; y++)
            {
                int x0 = -1, x1 = -1;
                for (var x = 0; x < w; x++)
                {
                    if (px[y * w + x] < half) continue;
                    if (x0 < 0) x0 = x;
                    x1 = x;
                }
                if (x0 >= 0) widest = Math.Max(widest, x1 - x0 + 1);
            }
            Assert.Greater(widest, 50, mode + " disc drawn");
            return widest;
        }

        [Test]
        public void Horizontal_sprite_is_as_wide_as_a_billboard()
        {
            // Measured on the web reference (three.quarks, render rig, frame 3, size 2, widest row at half brightness):
            // billboard 208.4 px, horizontal 213.5 px (a flat disc seen from above the ground is a little wider than its
            // billboard: perspective). Unity's HorizontalBillboard drew it 148 px, 1/sqrt(2) as wide (parity run 7: the
            // rune rings of explosion/magic and spawn/dissolve_in).
            var ratio = (double)DiscWidth("horizontal") / DiscWidth("billboard");
            Assert.AreEqual(213.5 / 208.4, ratio, 0.03, "horizontal / billboard width");
        }

        [Test]
        public void Hard_masks_sample_anisotropically_as_on_the_web()
        {
            // A flat ring seen at a grazing angle (rune, "ring_hard", horizontal, size 2, frame 3). Both engines sample hard
            // masks at the spec's anisotropy (textureAnisotropy, 16): on the web 21.3% of the pixels above 10% brightness
            // are partial (10-90%); at anisotropy 1 it was 42.1% (the blurred ring, runtime-fixes-1). Per-texture
            // anisotropy in the testbed (parity run 7), so FxTextures' anisoLevel is what draws.
            var (px, _) = RuneFrame("horizontal", "ring_hard");
            int bg = px[0], peak = px.Max();
            var lit = px.Select(v => (v - bg) / (double)(peak - bg)).Where(v => v > 0.1).ToList();
            Assert.AreEqual(0.213, lit.Count(v => v < 0.9) / (double)lit.Count, 0.04, "partial share of the ring's pixels");
        }

        [Test]
        public void Horizontal_quad_is_size_across()
        {
            // explosion/magic rune (horizontal, size 2.4, size curve 0.3 at birth): the baked quad after the first step is
            // FXIR size times the curve across (RenderSemantics.QuadSide), as the web draws it.
            var fx = FxirParser.Parse(File.ReadAllText(Effect("explosion/magic")));
            var em = fx.Emitters.Find(e => e.Id == "rune");
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, "neutral");
            var cam = new GameObject("bake camera").AddComponent<Camera>();
            var mesh = new Mesh();
            try
            {
                cam.transform.position = new Vector3(0, 4, -6);
                cam.transform.LookAt(Vector3.zero);
                var ps = h.GameObject.transform.Find("rune").GetComponent<ParticleSystem>();
                var guard = 0;
                while (ps.particleCount == 0 && guard++ < 120) h.Step(1f / 60f);
                Assert.AreEqual(1, ps.particleCount);
                ps.GetComponent<ParticleSystemRenderer>().BakeMesh(mesh, cam);
                var want = RenderSemantics.QuadSide("horizontal", em.Size.Min * Curves.Evaluate(em.SizeOverLifetime, 0));
                Assert.AreEqual(want, mesh.bounds.size.x, want * 0.01, "quad width");
                Assert.AreEqual(want, mesh.bounds.size.z, want * 0.01, "quad depth");
                Assert.AreEqual(0, mesh.bounds.size.y, 1e-4, "flat on the ground");
            }
            finally
            {
                UnityEngine.Object.DestroyImmediate(mesh);
                UnityEngine.Object.DestroyImmediate(cam.gameObject);
                UnityEngine.Object.DestroyImmediate(h.GameObject);
            }
        }

        [Test]
        public void Sprite_rotation_turns_counter_clockwise_as_on_the_web()
        {
            // Measured on the web reference (three.quarks, render rig, frame 3): head at 180.0 deg unrotated and 210.0 deg
            // with rotation 30, so a positive FXIR rotation turns the sprite counter-clockwise on screen.
            var turn = HeadDirection(StreakFrame(30)) - HeadDirection(StreakFrame(0));
            Assert.AreEqual(30, turn, 3, "screen turn of rotation 30");
        }

        [Test]
        public void A_particle_dying_on_a_step_with_size_over_life_does_not_throw()
        {
            // burn with fixed lifetimes (the middle of each range; e.g. flare_ring 0.36 s and size over life): a particle
            // reaches zero lifetime left exactly on a step. Writing it back (SetParticles) kills it, so custom data written after it was one entry too
            // long and threw.
            var fx = Newtonsoft.Json.Linq.JObject.Parse(File.ReadAllText(Effect("status/burn")));
            foreach (Newtonsoft.Json.Linq.JObject em in (Newtonsoft.Json.Linq.JArray)fx["emitters"])
                if (em["lifetime"] is Newtonsoft.Json.Linq.JArray r) em["lifetime"] = ((double)r[0] + (double)r[1]) / 2;
            var h = FxPlayer.Play(FxirParser.Parse(fx.ToString()), Vector3.zero, Vector3.zero, "fire");
            try
            {
                for (var i = 0; i < 90; i++) h.Step(1f / 60f);
                Assert.Greater(h.GameObject.transform.Find("licks").GetComponent<ParticleSystem>().particleCount, 0);
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Alpha_particles_keep_the_quarks_buffer_order()
        {
            // burn licks (alpha, 130/s, random lifetimes): the order a system keeps its particles in is the order it draws
            // them in. quarks swaps a dead particle with its last one (spec/test-vectors/draw-order.json); Unity's own
            // kill order differs (measured: first difference at step 8 of a 1/30 s burst + rate run). Particles are told
            // apart by their random seed; after every step the array must be the Core DrawOrder replay.
            var fx = FxirParser.Parse(File.ReadAllText(Effect("status/burn")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, "fire");
            try
            {
                var ps = h.GameObject.transform.Find("licks").GetComponent<ParticleSystem>();
                var buf = new ParticleSystem.Particle[ps.main.maxParticles];
                var model = new Tavlei.Fx.Core.DrawOrder();
                var idOf = new System.Collections.Generic.Dictionary<uint, int>();
                for (var s = 0; s < 90; s++)
                {
                    h.Step(1f / 60f);
                    var n = ps.GetParticles(buf);
                    var fresh = buf.Take(n).Where(p => !idOf.ContainsKey(p.randomSeed)).ToList();
                    var born = new System.Collections.Generic.HashSet<int>(model.Spawn(fresh.Count));
                    var present = new System.Collections.Generic.HashSet<int>(buf.Take(n).Where(p => idOf.ContainsKey(p.randomSeed)).Select(p => idOf[p.randomSeed]));
                    model.Kill(id => !born.Contains(id) && !present.Contains(id));
                    // particles born in one step are alike (same age): a newborn slot of the model takes the array's newborn
                    Assert.AreEqual(model.Ids.Count, n, "licks count after step " + (s + 1));
                    for (var i = 0; i < n; i++)
                    {
                        var id = model.Ids[i];
                        if (born.Contains(id) && !idOf.ContainsKey(buf[i].randomSeed)) idOf[buf[i].randomSeed] = id;
                        Assert.IsTrue(idOf.TryGetValue(buf[i].randomSeed, out var got) && got == id,
                            "licks order after step " + (s + 1) + " at " + i + ": want " + string.Join(",", model.Ids));
                    }
                }
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }

        [Test]
        public void Coin_loop_respawns_after_the_burst_pair_dies()
        {
            // pickup/coin rim (loop, life 0.8, cap 3, burst 2 at 0, rate 2.5), stepped 1/60 as the rig does. three.quarks
            // (runtimes/web): 2 live at step 0, 3 until step 46, then 1 at 47-48 (the rate particle the cap dropped at step
            // 46 is owed and spawns at 47), 2 from step 49 to 72, 3 from step 73 (runtime-fixes-1; before the owed rule:
            // 0 at 48, 1 from 49 to 72, 2 from 73). Unity kept 0 from step 49 to 71 (coin f06-f08 drew nothing):
            // its float step (1f/60f) made rate emission spawn at step 48, where the cap of 3 dropped it (Core StepTime).
            // Steps 47-48: Unity's float lifetime ended the particles of steps 0-1 a step later than quarks (Core Lifespan).
            var fx = FxirParser.Parse(File.ReadAllText(Effect("pickup/coin")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, "neutral");
            try
            {
                var got = new System.Collections.Generic.List<string>();
                var want = new System.Collections.Generic.List<string>();
                for (var s = 0; s < 76; s++)
                {
                    h.Step(1f / 60f);
                    var counts = new[] { "outline", "rim", "face" }
                        .Select(id => h.GameObject.transform.Find(id).GetComponent<ParticleSystem>().particleCount);
                    got.Add(s + ":" + string.Join("/", counts));
                    var n = s == 0 ? 2 : s <= 46 ? 3 : s <= 48 ? 1 : s <= 72 ? 2 : 3;
                    want.Add(s + ":" + n + "/" + n + "/" + n);
                }
                Assert.IsTrue(want.SequenceEqual(got), "first difference: want " + want.Zip(got, (w, g) => w + " got " + g).FirstOrDefault(p => p.Split(" got ")[0] != p.Split(" got ")[1]) + "; all: " + string.Join(" ", got));
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }
            static Newtonsoft.Json.Linq.JObject Vector(string name) =>
            Newtonsoft.Json.Linq.JObject.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test-vectors", name)));

        [Test]
        public void Particles_die_on_the_step_quarks_ends_them()
        {
            // spec/test-vectors/death.json: one particle of a burst at 0 with a fixed lifetime (pickup/coin pop, changed),
            // stepped as the rig does. Unity's float lifetime ended it a step late (life 0.8, 1, 1.2) or early (0.4, 0.5).
            var bad = new System.Collections.Generic.List<string>();
            foreach (var c in Vector("death.json")["cases"])
            {
                var fx = Newtonsoft.Json.Linq.JObject.Parse(File.ReadAllText(Effect("pickup/coin")));
                var ems = (Newtonsoft.Json.Linq.JArray)fx["emitters"];
                var pop = ems.First(e => (string)e["id"] == "pop");
                ems.Clear();
                pop["lifetime"] = c["life"];
                pop["bursts"] = Newtonsoft.Json.Linq.JArray.Parse("[{\"time\":0,\"count\":1}]");
                ems.Add(pop);
                var h = FxPlayer.Play(FxirParser.Parse(fx.ToString()), Vector3.zero, Vector3.zero, "neutral");
                try
                {
                    var ps = h.GameObject.transform.Find("pop").GetComponent<ParticleSystem>();
                    var dt = (float)(double)c["dt"];
                    var alive = 0;
                    for (var s = 1; s < 1000; s++)
                    {
                        h.Step(dt);
                        if (ps.particleCount == 0) break;
                        alive = s;
                    }
                    if (alive != (int)c["steps"]) bad.Add(c["name"] + ": " + alive + " steps, quarks " + c["steps"]);
                }
                finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
            }
            Assert.IsEmpty(bad, string.Join("; ", bad));
        }

        [Test]
        public void Hard_band_edges_show_the_later_colour_from_the_edge_on()
        {
            // spec/test-vectors/gradient-edge.json: quarks draws the later key from the edge (and a rounding below it) on;
            // Unity drew the earlier one there (pickup/coin pop at frame 1, fraction 0.5: colorDelta 85.8).
            var bad = new System.Collections.Generic.List<string>();
            foreach (var c in Vector("gradient-edge.json")["cases"])
            {
                var g = new FxGradient();
                foreach (var k in c["keys"])
                {
                    ColorUtility.TryParseHtmlString((string)k["color"], out var col);
                    g.Keys.Add(new FxGradientKey { T = (float)k["t"], R = col.r, G = col.g, B = col.b, A = (float)k["a"] });
                }
                var u = (Gradient)typeof(FxPlayer).Assembly.GetType("Tavlei.Fx.FxConvert") // internal
                    .GetMethod("ToGradient", BindingFlags.Public | BindingFlags.Static).Invoke(null, new object[] { g, "keys", "e" });
                foreach (var s in c["samples"])
                {
                    var want = g.Keys[(int)s["want"]];
                    var got = u.Evaluate((float)(double)s["t"]);
                    if (Math.Abs(got.r - want.R) > 0.01f || Math.Abs(got.g - want.G) > 0.01f || Math.Abs(got.b - want.B) > 0.01f || Math.Abs(got.a - want.A) > 0.01f)
                        bad.Add(c["name"] + " t=" + s["t"] + ": " + got + ", want key " + s["want"]);
                }
            }
            Assert.IsEmpty(bad, string.Join("; ", bad));
        }

        [Test]
        public void Coin_pop_shows_its_second_band_at_frame_1()
        {
            // pickup/coin pop (life 0.2, born at step 6) at rig frame 1 (step 12): quarks evaluates its colour at life
            // fraction 0.5, the band edge, and draws #a8a8b0. Unity drew #dcdce0.
            var fx = FxirParser.Parse(File.ReadAllText(Effect("pickup/coin")));
            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, "neutral");
            try
            {
                for (var s = 0; s < 12; s++) h.Step(1f / 60f);
                var ps = h.GameObject.transform.Find("pop").GetComponent<ParticleSystem>();
                var buf = new ParticleSystem.Particle[1];
                Assert.AreEqual(1, ps.GetParticles(buf));
                Color32 c = buf[0].startColor;
                Assert.AreEqual(new[] { 0xa8, 0xa8, 0xb0 }, new[] { (int)c.r, c.g, c.b }, "pop colour " + c);
            }
            finally { UnityEngine.Object.DestroyImmediate(h.GameObject); }
        }
    }
}
