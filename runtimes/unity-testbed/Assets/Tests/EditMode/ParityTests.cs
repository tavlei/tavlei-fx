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
        static string Effect(string id) => Path.Combine(OrbFixture.RepoRoot, "effects", id, "toon.fx.json").Replace("\\", "/");

        /// <summary>Renders one effect with the batch rig; returns the frame's pixel at (x, y) with y down, as the PNG.</summary>
        static Color32 Pixel(string id, string element, string name, int frame, int x, int y)
        {
            var dir = Path.Combine(OrbFixture.RepoRoot, "out", "parity-test", name).Replace("\\", "/");
            if (Directory.Exists(dir)) Directory.Delete(dir, true);
            Directory.CreateDirectory(dir);
            var list = Path.Combine(dir, "list.json");
            File.WriteAllText(list, "[{\"fx\":\"" + Effect(id) + "\",\"element\":\"" + element + "\",\"seed\":1,\"out\":\"" + dir + "/a\"}]");
            RenderCli.RenderBatchFile(list);
            var tex = new Texture2D(2, 2);
            tex.LoadImage(File.ReadAllBytes(Path.Combine(dir, "a", "frame_" + frame.ToString("00") + ".png")));
            var c = tex.GetPixel(x, tex.height - 1 - y);
            UnityEngine.Object.DestroyImmediate(tex);
            return c;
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
    }
}
