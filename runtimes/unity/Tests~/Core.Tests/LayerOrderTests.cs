using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class LayerOrderTests
    {
        private static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "layer-order.json")));

        /// <summary>The vector layer as an emitter (texture, blend, mode) through LayerOrder.BatchKey.</summary>
        private static string BatchOf(JToken e) => LayerOrder.BatchKey(new FxirEmitter
        {
            Id = e["id"].Value<string>(),
            Render = new FxirRender
            {
                Mode = e["mode"]?.Value<string>() ?? "billboard",
                Texture = new FxTextureRef { Name = e["texture"].Value<string>() },
                Blend = e["blend"].Value<string>(),
            },
        });

        [Fact]
        public void Only_matching_opaque_file_meshes_share_a_layer()
        {
            string Key(string id, string file = "wing.mesh.json", string blend = "opaque", string cull = "back") =>
                LayerOrder.BatchKey(new FxirEmitter
                {
                    Id = id,
                    Render = new FxirRender
                    {
                        Mode = "mesh", Blend = blend, Cull = cull, Mesh = new FxMeshRef { File = file },
                        Texture = new FxTextureRef { Name = "disc" },
                    },
                });

            Assert.Equal(Key("a"), Key("b"));
            Assert.NotEqual(Key("a"), Key("b", file: "other.mesh.json"));
            Assert.NotEqual(Key("a"), Key("b", cull: "front"));
            Assert.NotEqual(Key("a", blend: "alpha"), Key("b", blend: "alpha"));
            Assert.NotEqual(Key("a", file: null), Key("b", file: null));
            var sequence = LayerOrder.Sequence(new[]
            {
                ("a", Key("a"), 0), ("other", Key("other", file: "body.mesh.json"), 0),
                ("b", Key("b"), 0), ("c", Key("c"), 1)
            });
            Assert.Equal(new[] { "a", "b", "other", "c" }, sequence);
        }

        [Fact]
        public void MatchesTheVector()
        {
            foreach (var c in V["cases"])
            {
                var layers = c["emitters"].Select(e => (e["id"].Value<string>(), BatchOf(e), e["order"]?.Value<int>() ?? 0)).ToList();
                Assert.True(c["sequence"].Values<string>().SequenceEqual(LayerOrder.Sequence(layers)),
                    c["name"] + ": " + string.Join(",", LayerOrder.Sequence(layers)));
            }
        }

        [Fact]
        public void A_later_emitter_of_an_earlier_batch_sorts_under_the_emitters_between()
        {
            // explosion/magic: smoke (puff), ring (ring_hard), dome (puff): the web draws the puff batch, then the ring
            var so = LayerOrder.SortingOrders(new[] { ("puff", 0), ("ring_hard", 0), ("puff", 0) });
            Assert.Equal(new[] { 0, 2, 1 }, so);
        }

        [Fact]
        public void Order_zero_keeps_sorting_order_equal_to_the_emitter_index()
        {
            for (var i = 0; i < 20; i++) Assert.Equal(i, LayerOrder.SortingOrder(0, i));
        }

        [Fact]
        public void Parser_reads_render_order_and_rejects_bad_values()
        {
            var j = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", "loop-min.json")));
            Assert.Equal(0, FxirParser.Parse(j.ToString()).Emitters[0].Render.Order);
            j["emitters"][0]["render"]["order"] = -3;
            Assert.Equal(-3, FxirParser.Parse(j.ToString()).Emitters[0].Render.Order);
            foreach (var bad in new JToken[] { 11, -11, 0.5 })
            {
                j["emitters"][0]["render"]["order"] = bad;
                var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(j.ToString()));
                Assert.Contains("render.order", ex.Message);
            }
        }
    }
}
