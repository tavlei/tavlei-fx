using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    /// <summary>The engine-neutral driver behind the Unity FxHandle: clock, emitter start/stop, lights, aim, targets,
    /// texture sheet numbers.</summary>
    public class PlaybackTests
    {
        private static readonly string Root = Paths.RepoRoot();
        private static FxirEffect Orb() => FxirParser.Parse(File.ReadAllText(Path.Combine(Root, "effects", "projectile", "orb", "toon.fx.json")));
        private static FxirEffect Fixture(string name) =>
            FxirParser.Parse(File.ReadAllText(Path.Combine(Root, "spec", "test", "fixtures", name + ".json")));

        private const double Dt = 1.0 / 60;

        private static List<string> Run(Playback p, int steps)
        {
            var all = new List<string>();
            for (var i = 0; i < steps; i++)
            {
                p.BeginStep();
                all.AddRange(p.Advance(Dt).Select(e => e.ToString()));
            }
            return all;
        }

        [Fact]
        public void OrbEventsInOrder()
        {
            var p = new Playback(Orb());
            Assert.Equal(new[] { "phase:anticipation" }, p.StartEvents.Select(e => e.ToString()));
            var ev = Run(p, 120);
            Assert.Equal(new[] { "phase:travel", "phase:impact", "hit", "phase:linger", "done" }, ev);
            Assert.True(p.Done);
        }

        [Fact]
        public void OrbHitComesOutOfStep66()
        {
            var p = new Playback(Orb());
            for (var step = 1; step <= 120; step++)
            {
                p.BeginStep();
                var ev = p.Advance(Dt);
                if (ev.Any(e => e.Kind == FxEventKind.Hit)) { Assert.Equal(66, step); return; }
            }
            Assert.Fail("no hit");
        }

        [Fact]
        public void EmitterStartsOnceWhenItsPhaseIsEnteredAndStopsEmittingAfter()
        {
            var fx = Orb();
            var core = fx.Emitters.FindIndex(e => e.Id == "core"); // travel 0.3 .. 1.1
            var p = new Playback(fx);
            var actions = new List<EmitterAction>();
            for (var i = 0; i < 120; i++)
            {
                actions.Add(p.BeginStep()[core]);
                p.Advance(Dt);
            }
            Assert.Equal(EmitterAction.Idle, actions[0]);
            Assert.Equal(EmitterAction.Restart, actions[18]); // step start t = 18/60 = 0.3
            Assert.Equal(1, actions.Count(a => a == EmitterAction.Restart));
            Assert.Equal(EmitterAction.EmissionOff, actions[66]); // t = 1.1, impact
            Assert.Equal(1, actions.Count(a => a == EmitterAction.EmissionOff));
            Assert.Equal(EmitterAction.Simulate, actions[119]); // live particles finish their lifetime
        }

        [Fact]
        public void LoopStopJumpsToOutroAndFinishes()
        {
            var fx = Fixture("loop-min"); // intro 0..0.3, loop 0.3..1.3, outro 1.3..2
            var flames = fx.Emitters.FindIndex(e => e.Id == "flames");
            var p = new Playback(fx);
            Run(p, 600);
            Assert.False(p.Done); // a loop runs until stopped
            p.Stop();
            Assert.Equal(EmitterAction.EmissionOff, p.BeginStep()[flames]);
            var ev = p.Advance(Dt).Select(e => e.ToString()).ToList();
            Assert.Equal("phase:outro", ev[0]);
            var rest = Run(p, 60);
            Assert.Equal("done", rest.Last());
            Assert.True(p.Done);
            p.Stop(); // second stop is a no-op
            Assert.Empty(p.Advance(Dt));
        }

        [Fact]
        public void ProcRestartsProcEmitters()
        {
            var fx = Fixture("compound-min"); // proc 0..0.4
            var flash = fx.Emitters.FindIndex(e => e.Id == "proc_flash");
            var p = new Playback(fx);
            Assert.Contains("phase:proc", p.StartEvents.Select(e => e.ToString()));
            Assert.Equal(EmitterAction.Restart, p.BeginStep()[flash]);
            p.Advance(Dt);
            Assert.Equal(EmitterAction.Simulate, p.BeginStep()[flash]);
            p.Advance(Dt);
            p.Proc();
            Assert.Equal(EmitterAction.Restart, p.BeginStep()[flash]);
            Assert.Contains("phase:proc", p.Advance(Dt).Select(e => e.ToString()));
        }

        [Fact]
        public void SubEmittersAreNeverDrivenByTheClock()
        {
            var fx = Fixture("compound-min");
            var ember = fx.Emitters.FindIndex(e => e.Id == "ember");
            var p = new Playback(fx);
            for (var i = 0; i < 100; i++)
            {
                Assert.Equal(EmitterAction.Idle, p.BeginStep()[ember]);
                p.Advance(Dt);
            }
        }

        [Fact]
        public void LightIntensityFollowsItsCurveOverThePhaseAndIsZeroOutside()
        {
            var fx = Fixture("compound-min"); // glow: loop 0.2..1.2, intensity [[0,1],[1,0.5]]
            var light = fx.Lights[0];
            var p = new Playback(fx);
            Assert.Equal(0, p.LightIntensity(light), 6); // intro
            for (var i = 0; i < 42; i++) { p.BeginStep(); p.Advance(Dt); } // t = 0.7, halfway through loop
            Assert.Equal(0.75, p.LightIntensity(light), 6);
        }

        [Fact]
        public void CurveEvaluatesLinearlyAndClamps()
        {
            var k = new List<FxCurveKey> { new FxCurveKey { T = 0, Value = 1 }, new FxCurveKey { T = 0.5, Value = 3 }, new FxCurveKey { T = 1, Value = 0 } };
            Assert.Equal(1, Curves.Evaluate(k, -1), 9);
            Assert.Equal(2, Curves.Evaluate(k, 0.25), 9);
            Assert.Equal(1.5, Curves.Evaluate(k, 0.75), 9);
            Assert.Equal(0, Curves.Evaluate(k, 2), 9);
        }

        [Fact]
        public void LightColorIsTheHexOrTheElementRampGuessStop()
        {
            var l = new FxLight { Color = "#123456" };
            Assert.Equal("#123456", Lights.Color(l, "fire", "toon"));
            l.Color = "element";
            Assert.Equal(Palettes.Ramps["fire"].Ramp[3], Lights.Color(l, "fire", "toon"));
            Assert.Equal(Palettes.Ramps["fire"].RampRealistic[3], Lights.Color(l, "fire", "realistic"));
            Assert.Equal(Palettes.Ramps["ice"].Ramp[3], Lights.Color(l, "ice", "realistic")); // no realistic ramp
        }

        [Fact]
        public void AimYawTurnsPlusXTowardTheTarget()
        {
            // three.js: rotation.y = a maps +X to (cos a, 0, -sin a)
            foreach (var (dx, dz) in new[] { (1.0, 0.0), (0.0, 1.0), (-1.0, 0.0), (1.0, -1.0) })
            {
                var a = Aim.YawRadians((0, 0, 0), (dx, 5, dz));
                var len = Math.Sqrt(dx * dx + dz * dz);
                Assert.Equal(dx / len, Math.Cos(a), 9);
                Assert.Equal(dz / len, -Math.Sin(a), 9);
            }
            Assert.Equal(0, Aim.YawRadians((1, 1, 1), (1, 3, 1)), 9); // no horizontal distance
        }

        [Fact]
        public void TargetsFreezeForStraightAndFollowForHoming()
        {
            var pos = (1.0, 0.0, 0.0);
            var fx = Orb();
            fx.Motion.Kind = "straight";
            var t = new Targets(fx, () => (0, 0, 0), () => pos);
            pos = (5, 0, 0);
            Assert.Equal((1.0, 0.0, 0.0), t.Read().to);
            fx.Motion.Kind = "homing";
            t = new Targets(fx, () => (0, 0, 0), () => pos);
            pos = (7, 0, 0);
            Assert.Equal((7.0, 0.0, 0.0), t.Read().to);
        }

        [Fact]
        public void HomingRetainsLaunchPositionWhenBothActorsMove()
        {
            var fx = Orb();
            fx.Motion.Kind = "homing";
            var launch = (-2d, 1d, 0d);
            var target = (2d, 1d, 0d);
            var reads = 0;
            var actors = new Targets(fx, () => { reads++; return launch; }, () => target);
            launch = (12, 4, -8);
            target = (4, 1, 2);
            var at = actors.Read();
            Assert.Equal((-2d, 1d, 0d), at.from);
            Assert.Equal(target, at.to);
            var travel = fx.Phases.Find(p => p.Name == "travel");
            var mid = Motion.AnchorPosition(fx, "projectile", at.from, at.to, (travel.Start + travel.End) / 2);
            Assert.Equal(1, mid.x, 7);
            Assert.Equal(1, mid.z, 7);
            Assert.Equal(1, reads);
        }

        [Fact]
        public void LostTargetKeepsItsLastKnownPosition()
        {
            var fx = Orb();
            fx.Motion.Kind = "homing";
            var alive = true;
            var t = new Targets(fx, () => (0, 0, 0), () => alive ? (3, 1, 0) : throw new InvalidOperationException("destroyed"));
            Assert.Equal((3.0, 1.0, 0.0), t.Read().to);
            alive = false;
            Assert.Equal((3.0, 1.0, 0.0), t.Read().to);
            Assert.True(t.ToLost);
        }

        [Fact]
        public void TextureSheetNumbers()
        {
            var s = new FxTextureSheet { Cols = 4, Rows = 4, Mode = "lifetime" };
            Assert.Equal(16, Sheet.FrameCount(s));
            Assert.Equal(1, Sheet.Cycles(s), 9);
            Assert.Equal(1, Sheet.FrameOverTimeEnd(s), 9);
            s.Frames = 8;
            Assert.Equal(0.5, Sheet.FrameOverTimeEnd(s), 9);
            s.StartFrame = new FxRange { Min = 0, Max = 4 };
            Assert.Equal((0.0, 0.25), Sheet.StartFrame(s));
            s.Cycles = 2;
            Assert.Equal(2, Sheet.Cycles(s), 9);
        }

        [Theory]
        [InlineData("textures/fire/flame_sheet.png", "TavleiFx/Textures/fire/flame_sheet")]
        [InlineData("fire/flame_sheet", "TavleiFx/Textures/fire/flame_sheet")]
        [InlineData("textures\\a.png", "TavleiFx/Textures/a")]
        public void TextureResourcePath(string file, string want) => Assert.Equal(want, ResourcePaths.Texture(file));

        [Theory]
        [InlineData("meshes/blade.mesh.json", "TavleiFx/Meshes/blade.mesh")]
        [InlineData("blade", "TavleiFx/Meshes/blade.mesh")]
        public void MeshResourcePath(string file, string want) => Assert.Equal(want, ResourcePaths.Mesh(file));

        [Fact]
        public void EffectResourcePath() => Assert.Equal("TavleiFx/Effects/projectile/orb/toon.fx", ResourcePaths.Effect("projectile/orb", "toon"));
    }
}
