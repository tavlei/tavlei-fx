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

        [Fact]
        public void MatchesTheVector()
        {
            foreach (var c in V["cases"])
            {
                var layers = c["emitters"].Select(e => (e["id"].Value<string>(), e["order"]?.Value<int>() ?? 0)).ToList();
                Assert.True(c["sequence"].Values<string>().SequenceEqual(LayerOrder.Sequence(layers)),
                    c["name"] + ": " + string.Join(",", LayerOrder.Sequence(layers)));
            }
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
