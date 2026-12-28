using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class V1ParserTests
    {
        private static readonly string Root = Paths.RepoRoot();
        private static JObject Base() => JObject.Parse(File.ReadAllText(Path.Combine(Root, "spec", "test-vectors", "semantics-effect.json")));

        [Fact]
        public void ParsesEveryEffectFile()
        {
            var files = Directory.GetFiles(Path.Combine(Root, "effects"), "*.fx.json", SearchOption.AllDirectories);
            Assert.NotEmpty(files);
            foreach (var f in files)
            {
                var fx = FxirParser.Parse(File.ReadAllText(f));
                Assert.False(string.IsNullOrEmpty(fx.Id), f);
            }
        }

        [Fact]
        public void RejectsFxir01WithTheSameMessageAsTypeScript()
        {
            var o = Base();
            o["fxir"] = "0.1";
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString()));
            Assert.Equal("fxir: version \"0.1\" is not read by this library, expected \"1.0\". " +
                "Migrate: set fxir \"1.0\" (defineEffect does it) and rename phase \"charge\" to \"anticipation\"", ex.Message);
        }

        [Fact]
        public void UnknownMaterialNodeNamesItsPath()
        {
            var o = Base();
            o["materials"] = JObject.Parse("{\"glow\":{\"nodes\":[{\"node\":\"emissive\",\"intensity\":2},{\"node\":\"bogus\"}]}}");
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString()));
            Assert.Equal("materials.glow.nodes[1].node", ex.Path);
            Assert.Contains("bogus", ex.Message);
        }

        [Fact]
        public void ParsesRefractionAndRejectsAnUnknownSource()
        {
            var o = Base();
            o["materials"] = JObject.Parse("{\"haze\":{\"nodes\":[{\"node\":\"refraction\",\"strength\":0.03,\"scale\":2,\"scroll\":[0,0.5],\"source\":\"radial\"}]}}");
            var n = FxirParser.Parse(o.ToString()).Materials["haze"].Nodes[0];
            Assert.Equal("refraction", n.Node);
            Assert.Equal(0.03, n.Strength);
            Assert.Equal(0.5, n.ScrollY);
            Assert.Equal("radial", n.Source);
            o["materials"]["haze"]["nodes"][0]["source"] = "uv";
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString()));
            Assert.Equal("materials.haze.nodes[0].source", ex.Path);
        }

        [Fact]
        public void ParsesTheV1Fields()
        {
            var o = Base();
            o["taxonomy"]["lifecycle"] = "compound";
            o["motion"] = JObject.Parse("{\"kind\":\"homing\"}");
            o["materials"] = JObject.Parse(@"{""m"":{""nodes"":[
                {""node"":""flipbook"",""blend"":true},
                {""node"":""distortion"",""strength"":0.1,""scale"":2,""scroll"":[0.5,0.25]},
                {""node"":""noise"",""scale"":3,""scroll"":[0,1],""octaves"":2,""seed"":4},
                {""node"":""ramp"",""input"":""mask"",""gradient"":""element""},
                {""node"":""dissolve"",""from"":0,""to"":1,""edge"":0.1,""edgeColor"":""#ff8800""},
                {""node"":""fresnel"",""power"":2,""bias"":0.1},
                {""node"":""soft"",""distance"":0.5},
                {""node"":""emissive"",""intensity"":3}]}}");
            o["lights"] = JArray.Parse("[{\"id\":\"l\",\"anchor\":\"source\",\"phase\":\"impact\",\"color\":\"element\",\"intensity\":[[0,0],[0.5,2],[1,0]],\"range\":3}]");
            o["feel"] = JObject.Parse("{\"shake\":[{\"phase\":\"impact\",\"amplitude\":0.1,\"frequency\":20,\"seconds\":0.4}],\"hitstop\":{\"seconds\":0.05}}");
            var em = (JObject)o["emitters"][0];
            em["aim"] = true;
            em["rotation3d"] = JArray.Parse("[[0,10],5,[1,2]]");
            em["textureSheet"] = JObject.Parse("{\"cols\":8,\"rows\":8,\"mode\":\"lifetime\"}");
            em["noise"] = JObject.Parse("{\"strength\":1,\"frequency\":2,\"scrollSpeed\":0.5,\"octaves\":3}");
            em["collision"] = JObject.Parse("{\"plane\":\"ground\",\"bounce\":0.5,\"dampen\":0.1,\"lifetimeLoss\":0.2}");
            em["trail"] = JObject.Parse("{\"lifetime\":0.5,\"width\":[[0,1],[1,0]],\"colorOverTrail\":[{\"t\":0,\"color\":\"#ffffff\",\"a\":1}],\"minVertexDistance\":0.1}");
            em["subEmitters"] = JArray.Parse("[{\"trigger\":\"death\",\"emitter\":\"core\"}]");
            em["render"]["mode"] = "mesh";
            em["render"]["mesh"] = JObject.Parse("{\"procedural\":\"ring\",\"inner\":0.5,\"outer\":1,\"segments\":8}");
            em["render"]["texture"] = JObject.Parse("{\"file\":\"textures/smoke.png\"}");
            em["render"]["blend"] = "premultiplied";
            em["render"]["material"] = "m";

            var fx = FxirParser.Parse(o.ToString());
            Assert.Equal("compound", fx.Lifecycle);
            Assert.Equal("homing", fx.Motion.Kind);
            Assert.Equal(8, fx.Materials["m"].Nodes.Count);
            Assert.True(fx.Materials["m"].Nodes[3].ElementGradient);
            Assert.Equal(0.25, fx.Materials["m"].Nodes[1].ScrollY);
            Assert.Equal("#ff8800", fx.Materials["m"].Nodes[4].EdgeColor);
            Assert.Equal(3, fx.Lights[0].Intensity.Count);
            Assert.Equal(0.05, fx.Feel.HitstopSeconds);
            Assert.Single(fx.Feel.Shakes);
            var e = fx.Emitters[0];
            Assert.True(e.Aim);
            Assert.Equal(3, e.Rotation3d.Length);
            Assert.Equal(5, e.Rotation3d[1].Max);
            Assert.Equal(8, e.TextureSheet.Cols);
            Assert.Equal(3, e.Noise.Octaves);
            Assert.Equal(0.2, e.Collision.LifetimeLoss);
            Assert.Equal(2, e.Trail.Width.Count);
            Assert.Equal("death", e.SubEmitters.Single().Trigger);
            Assert.Equal("ring", e.Render.Mesh.Procedural);
            Assert.True(e.Render.Texture.IsFile);
            Assert.Equal("textures/smoke.png", (string)e.Render.Texture);
            Assert.Equal("m", e.Render.Material);
        }

        [Fact]
        public void EmitterWithoutPhaseNeedsSub()
        {
            var o = Base();
            ((JObject)o["emitters"][0]).Remove("phase");
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString()));
            Assert.Equal("emitters[0].phase", ex.Path);
            o["emitters"][0]["sub"] = true;
            Assert.Null(FxirParser.Parse(o.ToString()).Emitters[0].Phase);
        }

        private static JObject Fixture(string name) => JObject.Parse(File.ReadAllText(Path.Combine(Root, "spec", "test", "fixtures", name + ".json")));

        [Fact]
        public void SolidPlatesUseOpaquePassAndRejectTrailsSpritesAndMaterials()
        {
            var plates = FxirParser.Parse(Fixture("solid-plates").ToString());
            Assert.All(plates.Emitters, e => Assert.Equal("opaque", e.Render.Blend));
            var trail = Fixture("mesh-min");
            ((JObject)trail["emitters"][0]["render"]).Remove("material");
            var shaded = Fixture("mesh-min");
            ((JObject)shaded["emitters"][0]).Remove("trail");
            foreach (var example in new[] { Fixture("loop-min"), trail, shaded })
            {
                example["emitters"][0]["render"]["blend"] = "opaque";
                var e = Assert.Throws<FxirException>(() => FxirParser.Parse(example.ToString()));
                Assert.StartsWith("emitters[0].render.blend", e.Message);
            }
        }

        [Fact]
        public void RenderCullDefaultsToBackAndIsMeshOnly()
        {
            var o = Fixture("mesh-min");
            Assert.Equal("back", FxirParser.Parse(o.ToString()).Emitters[0].Render.Cull);
            o["emitters"][0]["render"]["cull"] = "none";
            Assert.Equal("none", FxirParser.Parse(o.ToString()).Emitters[0].Render.Cull);
            o["emitters"][0]["render"]["cull"] = "both";
            Assert.StartsWith("emitters[0].render.cull", Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString())).Message);
            var sprite = Fixture("loop-min");
            sprite["emitters"][0]["render"]["cull"] = "back";
            var e = Assert.Throws<FxirException>(() => FxirParser.Parse(sprite.ToString()));
            Assert.StartsWith("emitters[0].render.cull", e.Message);
            Assert.Contains("mesh", e.Message);
        }

        [Fact]
        public void RigViewDefaultsToSide()
        {
            var o = Fixture("loop-min");
            Assert.Equal("side", FxirParser.Parse(o.ToString()).RigView);
            o["rigView"] = "elevated";
            Assert.Equal("elevated", FxirParser.Parse(o.ToString()).RigView);
            o["rigView"] = "top";
            Assert.StartsWith("rigView", Assert.Throws<FxirException>(() => FxirParser.Parse(o.ToString())).Message);
        }
    }
}
