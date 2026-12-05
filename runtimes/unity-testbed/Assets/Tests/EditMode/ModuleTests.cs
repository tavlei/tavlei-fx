using System;
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>FXIR v1 modules on Shuriken, against the T1 fixtures (spec/test/fixtures), and the lifecycle clock.</summary>
    public class ModuleTests
    {
        readonly List<GameObject> made = new List<GameObject>();

        [TearDown]
        public void Clean()
        {
            foreach (var go in made) if (go != null) UnityEngine.Object.DestroyImmediate(go);
            made.Clear();
        }

        static FxirEffect Fixture(string name) =>
            FxirParser.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test", "fixtures", name + ".json")));

        GameObject Build(FxirEffect fx, string element = null)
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

        static ParticleSystem Ps(GameObject root, string id)
        {
            foreach (var ps in root.GetComponentsInChildren<ParticleSystem>(true))
                if (ps.name == id) return ps;
            Assert.Fail("no system " + id);
            return null;
        }

        static void Steps(FxHandle h, int n) { for (var i = 0; i < n; i++) h.Step(OrbFixture.Dt); }

        /// <summary>A weapon-tip trail (semantics-effect, rate 240 point emitter on the projectile, 8 m in the 0.8 s travel):
        /// x of the particles each step 30..33 spawned (they are appended after the live ones).</summary>
        List<float[]> TipSpawns(string space, string motion)
        {
            var fx = FxirParser.Parse(File.ReadAllText(Path.Combine(OrbFixture.RepoRoot, "spec", "test-vectors", "semantics-effect.json")));
            fx.Motion = new FxirMotion { Kind = motion };
            var e = fx.Emitters[0];
            e.Rate = 240;
            e.Lifetime = new FxRange { Min = 1, Max = 1 };
            e.MaxParticles = 1000;
            e.Shape = new FxirShape { Type = "point" };
            e.Space = space;
            var h = Play(fx, new Vector3(-4, 1, 0), new Vector3(4, 1, 0));
            var ps = Ps(h.GameObject, e.Id);
            var buf = new ParticleSystem.Particle[1000];
            var out_ = new List<float[]>();
            for (var step = 1; step <= 33; step++)
            {
                var before = ps.particleCount;
                h.Step(OrbFixture.Dt);
                if (step < 30) continue;
                var n = ps.GetParticles(buf);
                var xs = new float[n - before];
                for (var k = before; k < n; k++) xs[k - before] = buf[k].position.x;
                out_.Add(xs);
            }
            return out_;
        }

        [Test]
        public void Spawn_spread_lays_one_steps_rate_particles_along_a_fast_emitters_path()
        {
            var per = 8f / 0.8f / 60f;
            foreach (var xs in TipSpawns("world", "straight"))
            {
                Assert.AreEqual(4, xs.Length);
                for (var k = 1; k < xs.Length; k++) Assert.AreEqual(per / 4, xs[k] - xs[k - 1], 1e-3f);
            }
        }

        [Test]
        public void Spawn_spread_negative_control_still_and_local_emitters_spawn_at_one_point()
        {
            foreach (var xs in TipSpawns("world", "none"))
            {
                Assert.AreEqual(4, xs.Length);
                for (var k = 1; k < xs.Length; k++) Assert.AreEqual(xs[0], xs[k], 1e-4f); // float noise; a spread step is 4e-2
            }
            foreach (var xs in TipSpawns("local", "straight"))
            {
                Assert.AreEqual(4, xs.Length);
                for (var k = 1; k < xs.Length; k++) Assert.AreEqual(xs[0], xs[k], 1e-4f); // float noise; a spread step is 4e-2
            }
        }

        /// <summary>Steps with no live particle of a looping rate 0.5 mesh emitter (one burst per loop start, cap 2, 2 s
        /// loop) over 13 s.</summary>
        int LowRateLoopEmptySteps(double lifetime)
        {
            var fx = Fixture("loop-min");
            fx.Materials.Clear();
            fx.Phases = new List<FxirPhase>
            {
                new FxirPhase { Name = "intro", Start = 0, End = 0.5 },
                new FxirPhase { Name = "loop", Start = 0.5, End = 2.5 },
                new FxirPhase { Name = "outro", Start = 2.5, End = 3 },
            };
            fx.Duration = 3;
            var e = fx.Emitters[0];
            e.Rate = 0.5;
            e.Lifetime = new FxRange { Min = lifetime, Max = lifetime };
            e.MaxParticles = 2;
            e.Bursts = new List<FxirBurst> { new FxirBurst { Time = 0, Count = 1 } };
            e.Noise = null;
            e.TextureSheet = null;
            e.Render.Material = null;
            var h = Play(fx, Vector3.zero, Vector3.zero);
            var ps = Ps(h.GameObject, e.Id);
            var empty = 0;
            for (var step = 0; step < 13 * 60; step++)
            {
                h.Step(OrbFixture.Dt);
                if (step > 31 && ps.particleCount == 0) empty++; // from the first loop step on
            }
            return empty;
        }

        [Test]
        public void Low_rate_loop_keeps_emitting_under_its_cap()
        {
            // lifetime 2.1 > 1 / rate: with the rate particle owed when the cap drops it, one is always alive (the old
            // rule lost it at every loop wrap, where the burst refills the cap: empty for ~2 s of every 4)
            Assert.AreEqual(0, LowRateLoopEmptySteps(2.1));
            Assert.Greater(LowRateLoopEmptySteps(1), 0, "negative control: lifetime 1 < 1 / rate leaves gaps, the metric can fail");
        }

        [Test]
        public void Hard_masks_sample_anisotropically_soft_textures_do_not()
        {
            Assert.AreEqual(ProceduralTextures.HardMaskAnisotropy, FxTextures.Get("ring_hard").anisoLevel);
            Assert.Greater(ProceduralTextures.HardMaskAnisotropy, 1);
            Assert.AreEqual(1, FxTextures.Get("soft_circle").anisoLevel); // negative control
        }

        [Test]
        public void TextureSheet_maps_grid_lifetime_and_cycles()
        {
            var tsa = Ps(Build(Fixture("loop-min")), "flames").textureSheetAnimation; // 4×4, lifetime
            Assert.IsTrue(tsa.enabled);
            Assert.AreEqual(ParticleSystemAnimationMode.Grid, tsa.mode);
            Assert.AreEqual(4, tsa.numTilesX);
            Assert.AreEqual(4, tsa.numTilesY);
            Assert.AreEqual(ParticleSystemAnimationType.WholeSheet, tsa.animation);
            Assert.AreEqual(ParticleSystemAnimationTimeMode.Lifetime, tsa.timeMode);
            Assert.AreEqual(1, tsa.cycleCount);
            Assert.AreEqual(0f, LastFrameKey(tsa, 0), 1e-6f);
            Assert.AreEqual(0.9999f, LastFrameKey(tsa, 1), 1e-6f); // Unity scales frame-over-time by 0.9999 itself (1 would wrap to frame 0)
        }

        /// <summary>Frame-over-time curve key value (the module's MinMaxCurve.Evaluate samples a baked curve).</summary>
        static float LastFrameKey(ParticleSystem.TextureSheetAnimationModule tsa, int key) =>
            tsa.frameOverTime.curve.keys[key].value * tsa.frameOverTime.curveMultiplier;

        [Test]
        public void TextureSheet_fps_mode_and_partial_frames()
        {
            var fx = Fixture("loop-min");
            fx.Emitters[0].TextureSheet = new FxTextureSheet { Cols = 4, Rows = 2, Frames = 6, Mode = "fps", Fps = 24 };
            var tsa = Ps(Build(fx), "flames").textureSheetAnimation;
            Assert.AreEqual(ParticleSystemAnimationTimeMode.FPS, tsa.timeMode);
            Assert.AreEqual(24f, tsa.fps, 1e-6f);
            Assert.AreEqual(6f / 8f * 0.9999f, LastFrameKey(tsa, 1), 1e-6f);
        }

        [Test]
        public void Noise_maps_strength_frequency_scroll_and_octaves()
        {
            var n = Ps(Build(Fixture("loop-min")), "flames").noise; // 0.3, 1.5, 0.5, 2
            Assert.IsTrue(n.enabled);
            Assert.IsFalse(n.separateAxes);
            Assert.AreEqual(0.3f, n.strength.constant, 1e-6f);
            Assert.AreEqual(1.5f, n.frequency, 1e-6f);
            Assert.AreEqual(0.5f, n.scrollSpeed.constant, 1e-6f);
            Assert.AreEqual(2, n.octaveCount);
        }

        [Test]
        public void Collision_uses_a_hidden_ground_plane_at_world_y_0()
        {
            var c = Ps(Build(Fixture("compound-min")), "ember").collision; // bounce .4, dampen .2, lifetimeLoss .1
            Assert.IsTrue(c.enabled);
            Assert.AreEqual(ParticleSystemCollisionType.Planes, c.type);
            var plane = c.GetPlane(0);
            Assert.IsNotNull(plane);
            Assert.AreEqual("tfx_ground", plane.name);
            Assert.AreEqual(0f, plane.position.y, 1e-6f);
            Assert.AreEqual(Vector3.up, plane.up);
            Assert.AreEqual(0.4f, c.bounce.constant, 1e-6f);
            Assert.AreEqual(0.2f, c.dampen.constant, 1e-6f);
            Assert.AreEqual(0.1f, c.lifetimeLoss.constant, 1e-6f);
        }

        [Test]
        public void Collision_keeps_falling_particles_above_the_ground()
        {
            var fx = Fixture("compound-min");
            var h = Play(fx, new Vector3(0, 0.5f, 0), new Vector3(0, 0.5f, 0));
            var ember = Ps(h.GameObject, "ember");
            var buf = new ParticleSystem.Particle[64];
            var seen = 0;
            for (var i = 0; i < 90; i++)
            {
                h.Step(OrbFixture.Dt);
                var n = ember.GetParticles(buf);
                seen += n;
                for (var k = 0; k < n; k++) Assert.GreaterOrEqual(buf[k].position.y, -0.05f, "step " + i);
            }
            Assert.Greater(seen, 0, "embers were emitted");
        }

        [Test]
        public void Trail_maps_ratio_lifetime_width_colour_and_vertex_distance()
        {
            var root = Build(Fixture("mesh-min"));
            var blade = Ps(root, "blade");
            var t = blade.trails; // lifetime .5, width [[0,1],[1,0]], minVertexDistance .05
            Assert.IsTrue(t.enabled);
            Assert.AreEqual(ParticleSystemTrailMode.PerParticle, t.mode);
            Assert.AreEqual(1f, t.ratio, 1e-6f);
            Assert.AreEqual(0.5f, t.lifetime.constant, 1e-6f);
            Assert.AreEqual(0.05f, t.minVertexDistance, 1e-6f);
            Assert.AreEqual(1f, t.widthOverTrail.Evaluate(0f), 1e-4f);
            Assert.AreEqual(0f, t.widthOverTrail.Evaluate(1f), 1e-4f);
            Assert.AreEqual(1f, t.colorOverTrail.gradient.Evaluate(0.5f).a, 1e-4f);
            Assert.IsNotNull(blade.GetComponent<ParticleSystemRenderer>().trailMaterial);
        }

        [Test]
        public void SubEmitters_are_children_wired_by_trigger()
        {
            var root = Build(Fixture("compound-min"));
            var body = Ps(root, "body");
            var ember = Ps(root, "ember");
            Assert.AreEqual(body.transform, ember.transform.parent);
            var s = body.subEmitters;
            Assert.IsTrue(s.enabled);
            Assert.AreEqual(1, s.subEmittersCount);
            Assert.AreEqual(ParticleSystemSubEmitterType.Death, s.GetSubEmitterType(0));
            Assert.AreEqual(ember, s.GetSubEmitterSystem(0));
        }

        [Test]
        public void Death_sub_emitter_emits_only_after_parent_particles_die()
        {
            // body: loop from 0.2 s, lifetime 0.5 → the first deaths come at 0.7 s
            var h = Play(Fixture("compound-min"), Vector3.up, Vector3.up);
            var ember = Ps(h.GameObject, "ember");
            Steps(h, 36); // 0.6 s
            Assert.AreEqual(0, ember.particleCount, "no embers before any body particle died");
            var max = 0;
            for (var i = 0; i < 24; i++) { h.Step(OrbFixture.Dt); max = Math.Max(max, ember.particleCount); }
            Assert.Greater(max, 0, "embers after deaths");
        }

        [Test]
        public void Lights_follow_their_curve_over_the_phase()
        {
            var fx = Fixture("compound-min"); // glow: loop 0.2..1.2, intensity 1 → 0.5, range 2, colour element
            var h = Play(fx, Vector3.up, new Vector3(1, 1, 1));
            var light = h.GameObject.transform.Find("light:glow").GetComponent<Light>();
            Assert.AreEqual(LightType.Point, light.type);
            Assert.AreEqual(2f, light.range, 1e-6f);
            ColorUtility.TryParseHtmlString(Palettes.Ramps["fire"].Ramp[Tavlei.Fx.Core.Lights.ElementStop], out var want);
            Assert.AreEqual(want, light.color);
            h.Step(OrbFixture.Dt);
            Assert.IsFalse(light.enabled, "intro: off");
            Steps(h, 41); // t = 0.7
            Assert.IsTrue(light.enabled);
            Assert.AreEqual(0.75f / Mathf.PI, light.intensity, 1e-3f, "curve 0.75 in three.js units; URP has no 1/pi in Lambert");
            Assert.AreEqual(new Vector3(1, 1, 1), light.transform.position); // anchor: target
        }

        [Test]
        public void Mesh_render_uses_the_procedural_mesh_flipped_to_unity_axes()
        {
            var fx = Fixture("mesh-min");
            var blade = Ps(Build(fx), "blade");
            var r = blade.GetComponent<ParticleSystemRenderer>();
            Assert.AreEqual(ParticleSystemRenderMode.Mesh, r.renderMode);
            var data = Meshes.Procedural(fx.Emitters[0].Render.Mesh);
            Assert.AreEqual(data.VertexCount, r.mesh.vertexCount);
            Assert.AreEqual(-(float)data.Positions[2], r.mesh.vertices[0].z, 1e-6f);
            Assert.IsTrue(blade.main.startRotation3D);
            Assert.AreEqual(-10f * Mathf.Deg2Rad, blade.main.startRotationY.constantMin, 1e-5f); // [-10, 10] mirrored
            Assert.AreEqual(10f * Mathf.Deg2Rad, blade.main.startRotationY.constantMax, 1e-5f);
        }

        [Test]
        public void Mesh_conversion_reverses_winding_for_the_z_flip()
        {
            var data = Meshes.Procedural(new FxMeshRef { Procedural = "quad" });
            var m = FxMeshes.ToMesh(data, "quad");
            var tri = m.triangles;
            Assert.AreEqual(data.Indices[0], tri[0]);
            Assert.AreEqual(data.Indices[2], tri[1]);
            Assert.AreEqual(data.Indices[1], tri[2]);
        }

        [Test]
        public void Missing_mesh_file_says_what_to_do()
        {
            var e = Assert.Throws<FxirException>(() => FxMeshes.Get(new FxMeshRef { File = "meshes/nope.mesh.json" }));
            StringAssert.Contains("TavleiFx/Meshes/nope.mesh", e.Message);
            StringAssert.Contains("fx:build", e.Message);
        }

        [Test]
        public void Missing_texture_file_says_what_to_do()
        {
            var e = Assert.Throws<FxirException>(() => FxTextures.Get(new FxTextureRef { File = "textures/nope.png" }));
            StringAssert.Contains("TavleiFx/Textures/nope", e.Message);
            StringAssert.Contains("fx:build", e.Message);
        }

        [Test]
        public void Horizontal_mode_is_a_horizontal_billboard()
        {
            var fx = Fixture("loop-min");
            fx.Emitters[0].Render.Mode = "horizontal";
            Assert.AreEqual(ParticleSystemRenderMode.HorizontalBillboard,
                Ps(Build(fx), "flames").GetComponent<ParticleSystemRenderer>().renderMode);
        }

        [Test]
        public void Vertex_streams_are_set_for_the_uber_shader()
        {
            var r = Ps(Build(OrbFixture.Load(), "fire"), "core").GetComponent<ParticleSystemRenderer>();
            var got = new List<ParticleSystemVertexStream>();
            r.GetActiveVertexStreams(got);
            CollectionAssert.AreEqual(new[]
            {
                ParticleSystemVertexStream.Position, ParticleSystemVertexStream.Normal, ParticleSystemVertexStream.Color,
                ParticleSystemVertexStream.UV, ParticleSystemVertexStream.UV2, ParticleSystemVertexStream.AnimBlend,
                ParticleSystemVertexStream.AgePercent,
            }, got);
        }

        [Test]
        public void Aim_yaws_local_x_toward_the_target()
        {
            var h = Play(Fixture("mesh-min"), new Vector3(0, 1, 0), new Vector3(0, 1, 3));
            h.Step(OrbFixture.Dt);
            var right = Ps(h.GameObject, "blade").transform.right;
            Assert.AreEqual(0f, right.x, 1e-5f);
            Assert.AreEqual(1f, right.z, 1e-5f);
        }

        [Test]
        public void Orb_events_in_order_with_steps()
        {
            var h = Play(OrbFixture.Load(), OrbFixture.From, OrbFixture.To);
            var got = new List<string>();
            foreach (var k in new[] { "phase", "hit", "hitstop", "shake", "done" })
                h.On(k, e => got.Add(e + "@" + h.Steps));
            Steps(h, 120);
            CollectionAssert.AreEqual(new[]
            {
                "phase:anticipation@0", "phase:travel@18", "phase:impact@66", "hit@66", "phase:linger@84", "done@120",
            }, got);
        }

        [Test]
        public void On_a_named_phase_fires_once()
        {
            var calls = 0;
            var h = Play(OrbFixture.Load(), OrbFixture.From, OrbFixture.To);
            h.On("phase:impact", e => calls++);
            Steps(h, 120);
            Assert.AreEqual(1, calls);
        }

        [Test]
        public void Loop_Stop_jumps_to_the_outro_and_finishes()
        {
            var fx = Fixture("loop-min"); // intro 0..0.3, loop 0.3..1.3, outro 1.3..2
            var h = Play(fx, Vector3.zero, Vector3.zero);
            var got = new List<string>();
            h.On("phase", e => got.Add(e.ToString()));
            h.On("done", e => got.Add("done"));
            Steps(h, 300);
            Assert.IsFalse(h.Done, "a loop runs until stopped");
            var flames = Ps(h.GameObject, "flames");
            Assert.Greater(flames.particleCount, 0);
            got.Clear();
            h.Stop();
            h.Step(OrbFixture.Dt);
            Assert.IsFalse(flames.emission.enabled, "loop emitters stop emitting");
            Steps(h, 45);
            h.Stop(); // second stop: no-op
            Assert.DoesNotThrow(() => h.Stop());
            CollectionAssert.AreEqual(new[] { "phase:outro", "done" }, got);
            Assert.IsTrue(h.Done);
        }

        [Test]
        public void Proc_restarts_proc_emitters()
        {
            var h = Play(Fixture("compound-min"), Vector3.up, Vector3.up);
            var flash = Ps(h.GameObject, "proc_flash");
            Steps(h, 40); // proc 0..0.4 is over, the 0.2 s flash is gone
            Assert.AreEqual(0, flash.particleCount);
            h.Proc();
            h.Step(OrbFixture.Dt);
            Assert.AreEqual(1, flash.particleCount);
        }

        [Test]
        public void Homing_target_destroyed_mid_flight_hits_once_at_its_last_position()
        {
            var fx = OrbFixture.Load();
            fx.Motion.Kind = "homing";
            var a = new GameObject("a").transform;
            var b = new GameObject("b").transform;
            made.Add(a.gameObject);
            a.position = OrbFixture.From;
            b.position = OrbFixture.To;
            var hits = 0;
            var h = Play(fx, a.position, b.position).OnHit(() => hits++);
            h.SetTargets(() => a.position, () => b.position);
            Steps(h, 30);
            b.position = new Vector3(2, 1, 2);
            h.Step(OrbFixture.Dt);
            UnityEngine.Object.DestroyImmediate(b.gameObject);
            Assert.DoesNotThrow(() => Steps(h, 89));
            Assert.AreEqual(1, hits);
            Assert.IsTrue(h.Done);
            var core = Ps(h.GameObject, "core");
            Assert.AreEqual(2f, core.transform.position.x, 1e-4f); // travel ended at the last known target
            Assert.AreEqual(2f, core.transform.position.z, 1e-4f);
        }

        [Test]
        public void Straight_motion_freezes_targets_when_set()
        {
            var fx = OrbFixture.Load();
            fx.Motion.Kind = "straight";
            var b = new GameObject("b").transform;
            made.Add(b.gameObject);
            b.position = OrbFixture.To;
            var h = Play(fx, OrbFixture.From, OrbFixture.To);
            h.SetTargets(() => OrbFixture.From, () => b.position);
            b.position = new Vector3(9, 9, 9);
            Steps(h, 70);
            Assert.AreEqual(OrbFixture.To.x, Ps(h.GameObject, "core").transform.position.x, 1e-4f);
        }

        [Test]
        public void Every_emitter_uses_the_uber_shader()
        {
            foreach (var name in new[] { "loop-min", "mesh-min", "compound-min" })
                foreach (var r in Build(Fixture(name)).GetComponentsInChildren<ParticleSystemRenderer>())
                    Assert.AreEqual(FxMaterials.ShaderName, r.sharedMaterial.shader.name, name + "/" + r.name);
            foreach (var r in Build(OrbFixture.Load(), "fire").GetComponentsInChildren<ParticleSystemRenderer>())
            {
                Assert.AreEqual(FxMaterials.ShaderName, r.sharedMaterial.shader.name, r.name);
                Assert.IsEmpty(r.sharedMaterial.shaderKeywords, r.name + ": no material stack, no keywords");
            }
        }

        [Test]
        public void Material_stack_sets_keywords_params_and_the_element_ramp()
        {
            var fx = Fixture("loop-min");
            foreach (var element in new[] { "fire" }) // the fixture overrides fire only
            {
                var m = Ps(Build(fx, element), "flames").GetComponent<ParticleSystemRenderer>().sharedMaterial;
                CollectionAssert.AreEquivalent(new[] { "_TFX_FLIPBOOK", "_TFX_NOISE", "_TFX_RAMP", "_TFX_DISSOLVE", "_TFX_SOFT", "_TFX_EMISSIVE" },
                    m.shaderKeywords, element);
                Assert.AreEqual(2f, m.GetFloat("_TfxEmissiveIntensity"), element);
                Assert.AreEqual(new Vector4(0f, 0.5f, 0f, 0f), m.GetVector("_TfxNoiseScroll"), element);
                var want = MaterialPlanner.Plan(fx.Materials["flame"], Palettes.Ramps[element].Ramp).Ramp;
                CollectionAssert.AreEqual(want, ((Texture2D)m.GetTexture("_TfxRampTex")).GetRawTextureData(), element);
                Assert.AreEqual((float)UnityEngine.Rendering.BlendMode.One, m.GetFloat("_DstBlend"), element + ": additive");
            }
        }

        [Test]
        public void Effect_time_reaches_the_renderers()
        {
            var h = Play(Fixture("loop-min"), new Vector3(0, 1, 0), new Vector3(0, 1, 0));
            Steps(h, 30);
            var block = new MaterialPropertyBlock();
            Ps(h.GameObject, "flames").GetComponent<ParticleSystemRenderer>().GetPropertyBlock(block);
            Assert.AreEqual(0.5f, block.GetFloat("_TfxTime"), 1e-5f);
        }

        [Test]
        public void Stop_ends_live_loop_particles_within_the_outro()
        {
            var fx = Fixture("loop-min"); // loop 0.3..1.3, outro 0.7 s
            fx.Emitters[0].Lifetime = new FxRange { Min = 3, Max = 4 }; // longer than the outro: without the stop rule they outlive the effect
            var h = Play(fx, Vector3.up, Vector3.up);
            var flames = Ps(h.GameObject, "flames");
            Steps(h, 60); // t = 1.0, inside the loop
            Assert.Greater(flames.particleCount, 0);
            var buf = new ParticleSystem.Particle[flames.main.maxParticles];
            var n = flames.GetParticles(buf);
            var before = new float[n];
            for (var i = 0; i < n; i++) before[i] = 1 - buf[i].remainingLifetime / buf[i].startLifetime;
            h.Stop();
            Assert.AreEqual(n, flames.GetParticles(buf));
            for (var i = 0; i < n; i++)
            {
                Assert.AreEqual(before[i], 1 - buf[i].remainingLifetime / buf[i].startLifetime, 1e-4f, "normalised age kept");
                Assert.LessOrEqual(buf[i].remainingLifetime, (float)StopRule.Fade(fx) + 1e-4f);
            }
            h.Stop(); // a second stop is a no-op
            Steps(h, 43); // 0.7 s = the outro, plus one step of float slack
            Assert.IsTrue(h.Done);
            Assert.AreEqual(0, flames.particleCount);
        }

        [Test]
        public void Mesh_cull_maps_to_TfxCull_and_sprites_stay_off()
        {
            Material Mat(FxirEffect fx, string id) => Ps(Build(fx), id).GetComponent<ParticleSystemRenderer>().sharedMaterial;
            var mesh = Fixture("mesh-min");
            Assert.AreEqual((float)UnityEngine.Rendering.CullMode.Back, Mat(mesh, "blade").GetFloat("_TfxCull"), "absent = back");
            mesh.Emitters[0].Render.Cull = "none";
            Assert.AreEqual((float)UnityEngine.Rendering.CullMode.Off, Mat(mesh, "blade").GetFloat("_TfxCull"));
            mesh.Emitters[0].Render.Cull = "front";
            Assert.AreEqual((float)UnityEngine.Rendering.CullMode.Front, Mat(mesh, "blade").GetFloat("_TfxCull"));
            Assert.AreEqual((float)UnityEngine.Rendering.CullMode.Off, Mat(Fixture("loop-min"), "flames").GetFloat("_TfxCull"), "billboards");
        }

        [Test]
        public void Tint_fallback_recolours_authored_ramp_gradients()
        {
            static FxGradientKey K(float t, string hex)
            {
                ColorUtility.TryParseHtmlString(hex, out var c);
                return new FxGradientKey { T = t, R = c.r, G = c.g, B = c.b, A = 1 };
            }
            var authored = new FxGradient();
            authored.Keys.AddRange(new[] { K(0, "#1c1048"), K(0.5f, "#1c1048"), K(0.5f, "#c04adc"), K(1, "#c04adc") });
            byte[] RampOf(string element)
            {
                var fx = Fixture("loop-min");
                var node = fx.Materials["flame"].Nodes.Find(n => n.Node == "ramp");
                node.ElementGradient = false;
                node.Gradient = authored;
                var m = Ps(Build(fx, element), "flames").GetComponent<ParticleSystemRenderer>().sharedMaterial;
                return ((Texture2D)m.GetTexture("_TfxRampTex")).GetRawTextureData();
            }
            Assert.AreEqual(MaterialPlanner.BakeRamp(authored), RampOf("fire"), "an element the effect defines keeps the authored ramp");
            var neutral = Elements.Ramp("neutral", "toon");
            Assert.AreEqual(MaterialPlanner.BakeRamp(Tint.Apply(authored, neutral)), RampOf("neutral"));
            Assert.AreNotEqual(RampOf("fire"), RampOf("neutral"));
        }
    }
}
