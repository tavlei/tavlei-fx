using System;
using System.IO;
using Newtonsoft.Json.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class MeshRotationTests
    {
        private const string Track = "rotation3dOverPhase";
        private static JObject Sample()
        {
            var path = Path.Combine(Paths.RepoRoot(), "spec", "test", "fixtures", "mesh-min.json");
            var effect = JObject.Parse(File.ReadAllText(path));
            effect["emitters"][0][Track] = JArray.Parse("[[[0,-15],[1,35]],[[0,22]],[[0,0],[1,540]]]");
            return effect;
        }

        [Fact]
        public void AnglesAreAbsoluteAcrossFrameRates()
        {
            foreach (var hz in new[] { 24, 30, 40, 48, 50, 60, 72, 90, 120, 144 })
            {
                var p = new Playback(FxirParser.Parse(Sample().ToString()));
                for (var i = 0; i < .46 * hz; i++)
                {
                    var u = Math.Min(1.0, Math.Max(0.0, (i / (double)hz - .1) / .2));
                    var v = p.MeshRotation(0);
                    Assert.Equal(-15 + 50 * u, v.x, 7);
                    Assert.Equal(22, v.y, 7);
                    Assert.Equal(540 * u, v.z, 7);
                    p.BeginStep();
                    p.Advance(1.0 / hz);
                }
            }
        }

        [Fact]
        public void LoopWrapsWhileProcHoldsItsEndUntilRetriggered()
        {
            var fx = Sample();
            fx["taxonomy"]["lifecycle"] = "compound";
            fx["phases"] = JArray.Parse("[{name:'loop',start:0,end:0.6},{name:'proc',start:0,end:0.2}]");
            fx.Remove("feel");
            var em = fx["emitters"][0];
            em["phase"] = "proc";
            var other = (JObject)em.DeepClone();
            other["phase"] = "loop";
            other["id"] = "rotor";
            ((JArray)fx["emitters"]).Add(other);
            var play = new Playback(FxirParser.Parse(fx.ToString()));
            play.Advance(.1);
            Assert.Equal(270, play.MeshRotation(0).z, 7);
            play.Advance(.55);
            Assert.Equal(540, play.MeshRotation(0).z, 7);
            Assert.Equal(45, play.MeshRotation(1).z, 7);
            play.Proc();
            Assert.Equal(0, play.MeshRotation(0).z, 7);
            play.Advance(.05);
            Assert.Equal(135, play.MeshRotation(0).z, 7);
            Assert.Equal(90, play.MeshRotation(1).z, 7);
        }

        [Theory]
        [InlineData("[]")]
        [InlineData("[[],[[0,0]],[[1,0]]]")]
        [InlineData("[[[0,0]],[[1,0],[0,90]],[[0,0]]]")]
        [InlineData("[[[0,0]],[[0,0]],[[-0.1,0]]]")]
        [InlineData("[[[0,0]],[[0,0]],[[1.1,0]]]")]
        public void RejectsInvalidCurves(string json)
        {
            var sample = Sample();
            sample["emitters"][0][Track] = JArray.Parse(json);
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(sample.ToString()));
            Assert.Contains(Track, ex.Message);
        }

        [Theory]
        [InlineData("world")]
        [InlineData("billboard")]
        [InlineData("sub")]
        public void RejectsIncompatibleEmitter(string kind)
        {
            var sample = Sample();
            var em = sample["emitters"][0];
            if (kind == "world") em["space"] = "world";
            if (kind == "billboard") em["render"]["mode"] = kind;
            if (kind == "sub") em["sub"] = true;
            var ex = Assert.Throws<FxirException>(() => FxirParser.Parse(sample.ToString()));
            Assert.Contains(Track, ex.Message);
        }
    }
}
