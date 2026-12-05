using System.Collections.Generic;
using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class DrawOrderTests
    {
        private static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "draw-order.json")));

        [Fact]
        public void MatchesQuarks()
        {
            var order = new DrawOrder();
            var step = 0;
            foreach (var s in V["steps"])
            {
                var born = order.Spawn(s["born"].Value<int>());
                Assert.Equal(born.Count, s["born"].Value<int>());
                var died = new HashSet<int>(s["died"].Values<int>());
                order.Kill(died.Contains);
                Assert.True(s["order"].Values<int>().SequenceEqual(order.Ids), "step " + step + ": " + string.Join(",", order.Ids));
                step++;
            }
        }

        [Fact]
        public void A_dead_particle_takes_the_last_one_in_its_place()
        {
            var order = new DrawOrder();
            order.Spawn(4); // 1 2 3 4
            order.Kill(id => id == 1 || id == 4);
            Assert.Equal(new[] { 3, 2 }, order.Ids); // 1 swaps with 4, 4 is dead too: 3 moves in
            Assert.Equal(new[] { 5 }, order.Spawn(1));
            Assert.Equal(new[] { 3, 2, 5 }, order.Ids);
        }
    }
}
