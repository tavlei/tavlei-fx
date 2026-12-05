using System.IO;
using Newtonsoft.Json.Linq;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    /// <summary>Hard masks build the same bytes as the web runtime (spec/test-vectors/hard-masks.json).</summary>
    public class HardMaskTests
    {
        static readonly JObject V = JObject.Parse(File.ReadAllText(Path.Combine(Paths.RepoRoot(), "spec", "test-vectors", "hard-masks.json")));
        static readonly string[] Names = { "disc", "ring_hard", "star", "puff", "streak", "crescent", "flash" };

        static string Fnv(byte[][] levels)
        {
            unchecked
            {
                var h = 0x811c9dc5u;
                foreach (var b in levels)
                    foreach (var x in b) h = (h ^ x) * 0x01000193u;
                return h.ToString("x8");
            }
        }

        [Fact]
        public void SizesMatchTheVector()
        {
            Assert.Equal(V["size"].Value<int>(), ProceduralTextures.HardSize);
            Assert.Equal(ProceduralTextures.HardSize, ProceduralTextures.Size("ring_hard"));
            Assert.Equal(ProceduralTextures.SoftSize, ProceduralTextures.Size("soft_circle"));
        }

        [Fact]
        public void MipChainHashesMatchTheWebRuntime()
        {
            foreach (var n in Names)
                Assert.True(Fnv(ProceduralTextures.Mips(n, ProceduralTextures.HardSize)) == V["fnv1a"][n].Value<string>(), n);
        }

        [Fact]
        public void QuickCoverageEqualsExact()
        {
            foreach (var n in Names)
                Assert.Equal(ProceduralTextures.Alpha(n, ProceduralTextures.HardSize, true), ProceduralTextures.Alpha(n, ProceduralTextures.HardSize));
        }
    }
}
