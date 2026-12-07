using System.Collections.Generic;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>The published effects that play generated flipbooks (textures/flipbooks/ at 1024, or the procedural burst
    /// atlases in textures/procedural/ at 2048, copied into Resources by
    /// <c>npm run fx:build</c>): they load from Resources, build, bind the atlas and the sheet grid, and play.</summary>
    public class GeneratedFlipbookTests
    {
        readonly List<GameObject> made = new List<GameObject>();

        [TearDown]
        public void Clean()
        {
            foreach (var go in made) if (go != null) Object.DestroyImmediate(go);
            made.Clear();
        }

        [TestCase("explosion/large", "realistic")]
        [TestCase("explosion/magic", "stylized_realistic")]
        [TestCase("smoke_cloud/puff", "realistic")]
        [TestCase("environment_loop/campfire", "stylized_realistic")]
        [TestCase("aoe/eruption", "realistic")]
        [TestCase("sky_strike/lightning_strike", "realistic")]
        [TestCase("explosion/large", "stylized_realistic")]
        [TestCase("smoke_cloud/bomb", "realistic")]
        [TestCase("portal/vertical", "realistic")]
        [TestCase("portal/ground", "realistic")]
        [TestCase("magic_circle/summon", "stylized_realistic")]
        [TestCase("cast/channel", "stylized_realistic")]
        [TestCase("cast/charge", "realistic")]
        [TestCase("projectile/orb", "realistic")]
        [TestCase("status/shock", "realistic")]
        [TestCase("environment_loop/torch", "realistic")]
        [TestCase("nova/pulse", "realistic")]
        [TestCase("impact/magic", "realistic")]
        [TestCase("splash/splash", "realistic")]
        [TestCase("splash/splash", "stylized_realistic")]
        [TestCase("impact/spark", "realistic")]
        [TestCase("environment_loop/candle", "realistic")]
        [TestCase("environment_loop/brazier", "realistic")]
        [TestCase("environment_loop/torch", "stylized_realistic")]
        [TestCase("status/burn", "realistic")]
        [TestCase("status/burn", "stylized_realistic")]
        [TestCase("projectile/bolt", "realistic")]
        [TestCase("muzzle/magic", "realistic")]
        [TestCase("nova/shockwave", "realistic")]
        [TestCase("zone/trap", "realistic")]
        [TestCase("aoe/circle", "realistic")]
        [TestCase("heal/burst", "realistic")]
        [TestCase("status/regen", "realistic")]
        [TestCase("nova/ring", "realistic")]
        [TestCase("splash/ripple", "realistic")]
        [TestCase("level_up/ring", "realistic")]
        [TestCase("movement/swim", "realistic")]
        [TestCase("projectile/lance", "realistic")]
        [TestCase("vortex/black_hole", "realistic")]
        [TestCase("smoke_cloud/column", "realistic")]
        public void Builds_with_its_flipbook_atlas(string id, string style)
        {
            var asset = Resources.Load<TextAsset>(ResourcePaths.Effect(id, style));
            Assert.IsNotNull(asset, "published effect " + id + "/" + style);
            var fx = FxirParser.Parse(asset.text);
            var go = FxBuilder.Build(fx, null);
            made.Add(go);

            var sheets = 0;
            foreach (var em in fx.Emitters)
            {
                if (em.Render.Texture == null || !em.Render.Texture.IsFile) continue;
                var file = em.Render.Texture.File;
                var procedural = file.StartsWith("textures/procedural/");
                if (!file.StartsWith("textures/flipbooks/") && !procedural) continue;
                sheets++;
                ParticleSystem ps = null;
                foreach (var p in go.GetComponentsInChildren<ParticleSystem>(true)) if (p.name == em.Id) ps = p;
                Assert.IsNotNull(ps, "system " + em.Id);
                var tsa = ps.textureSheetAnimation;
                Assert.IsTrue(tsa.enabled, em.Id + " texture sheet");
                Assert.AreEqual(em.TextureSheet.Cols, tsa.numTilesX, em.Id + " cols");
                Assert.AreEqual(em.TextureSheet.Rows, tsa.numTilesY, em.Id + " rows");
                var tex = ps.GetComponent<ParticleSystemRenderer>().sharedMaterial.GetTexture("_BaseMap");
                Assert.IsNotNull(tex, em.Id + " atlas");
                Assert.AreEqual(procedural ? 2048 : 1024, tex.width, em.Id + " atlas size");
            }
            Assert.Greater(sheets, 0, "uses a generated flipbook");

            var h = FxPlayer.Play(fx, Vector3.zero, Vector3.zero, null);
            made.Add(h.GameObject);
            Assert.DoesNotThrow(() => { for (var i = 0; i < 60; i++) h.Step(OrbFixture.Dt); });
        }
    }
}
