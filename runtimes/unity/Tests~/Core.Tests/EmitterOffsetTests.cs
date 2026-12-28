using System;
using System.IO;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class EmitterOffsetTests
    {
        private const string Field = "offsetOverPhase";

        private static JObject Sample()
        {
            var path = Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", "mesh-min.json");
            var root = JObject.Parse(File.ReadAllText(path));
            var emitter = root["emitters"][0];
            emitter[Field] = JArray.Parse("[[[0,-2],[1,2]],[[0,0],[0.5,3],[1,1]],[[0,0.5]]]");
            emitter["rotation3dOverPhase"] = JArray.Parse("[[[0,0]],[[0,0]],[[0,0],[1,720]]]");
            return root;
        }

        [Fact]
        public void TranslationIsIndependentOfMeshSpinAndFrameRate()
        {
            foreach (var hz in new[] { 24, 30, 40, 48, 50, 60, 72, 90, 120, 144 })
            {
                var p = new Playback(FxirParser.Parse(Sample().ToString()));
                for (int i = 0; i < .46 * hz; i++)
                {
                    var u = Math.Clamp((i / (double)hz - .1) / .2, 0, 1);
                    var point = Coords.ToUnity(p.EmitterOffset(0));
                    Assert.Equal(-2 + 4 * u, point.x, 7);
                    Assert.Equal(u <= .5 ? 6 * u : 5 - 4 * u, point.y, 7);
                    Assert.Equal(-.5, point.z, 7);
                    Assert.Equal(720 * u, p.MeshRotation(0).z, 7);
                    p.BeginStep();
                    p.Advance(1.0 / hz);
                }
            }
        }

        [Fact]
        public void WorldSpawnsAcceptATrackAndOldEffectsDefaultToZero()
        {
            var json = Sample();
            var emitter = (JObject)json["emitters"][0];
            emitter.Remove("rotation3dOverPhase");
            emitter["space"] = "world";
            var p = new Playback(FxirParser.Parse(json.ToString()));
            p.Advance(.2);
            Assert.Equal(3.0, p.EmitterOffset(0).y, 7);
            emitter.Remove(Field);
            p = new Playback(FxirParser.Parse(json.ToString()));
            Assert.Equal((0d, 0d, 0d), p.EmitterOffset(0));
        }

        [Theory]
        [InlineData("[]")]
        [InlineData("[[[0,1]],[],[[0,0]]]")]
        [InlineData("[[[0,1]],[[0,0]],[[0.3,1],[0.1,1]]]")]
        [InlineData("[[[-0.1,1]],[[0,0]],[[1,1]]]")]
        [InlineData("[[[0,1]],[[1.1,0]],[[1,1]]]")]
        [InlineData("[[[NaN,0]],[[0,0]],[[1,1]]]")]
        [InlineData("[[[0,1]],[[1,0]],[[1,Infinity]]]")]
        public void RejectsBadOffsetKeys(string track)
        {
            var json = Sample();
            json["emitters"][0][Field] = JArray.Parse(track);
            var error = Assert.Throws<FxirException>(() => FxirParser.Parse(json.ToString()));
            Assert.Contains(Field, error.Message);
        }

        [Fact]
        public void RejectsChildEmittersWithNoClockOfTheirOwn()
        {
            var json = Sample();
            var em = (JObject)json["emitters"][0];
            em.Remove("rotation3dOverPhase");
            em.Remove("phase");
            em["sub"] = true;
            var error = Assert.Throws<FxirException>(() => FxirParser.Parse(json.ToString()));
            Assert.Contains(Field, error.Message);
        }
    }
}
