using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class ShakeMixerTests
    {
        private static FxShake Sh(double amp = 0.1, double freq = 20, double seconds = 0.4) =>
            new FxShake { Amplitude = amp, Frequency = freq, Seconds = seconds };

        [Fact]
        public void OneShakeFollowsTheOffsetFunctionFromItsStart()
        {
            var m = new ShakeMixer();
            m.Add(Sh(), 7);
            var first = m.Next(0.05);
            Assert.Equal(0.007347685682224273, first.x, 9); // spec vector: tau 0
            var second = m.Next(0.05);
            Assert.Equal(0.005625571850452927, second.x, 9); // tau 0.05
        }

        [Fact]
        public void OverlappingShakesAddUp()
        {
            var a = new ShakeMixer(); var b = new ShakeMixer(); var both = new ShakeMixer();
            a.Add(Sh(), 1); b.Add(Sh(0.2, 10, 1), 2);
            both.Add(Sh(), 1); both.Add(Sh(0.2, 10, 1), 2);
            for (var i = 0; i < 10; i++)
            {
                var x = a.Next(1.0 / 60); var y = b.Next(1.0 / 60); var s = both.Next(1.0 / 60);
                Assert.Equal(x.x + y.x, s.x, 12);
                Assert.Equal(x.y + y.y, s.y, 12);
            }
        }

        [Fact]
        public void ItEndsAfterItsSecondsAndThenIsZeroAndIdle()
        {
            var m = new ShakeMixer();
            m.Add(Sh(seconds: 0.1), 3);
            Assert.False(m.Idle);
            for (var i = 0; i < 7; i++) m.Next(1.0 / 60); // past 0.1 s (1/60 sums fall a hair short at 6)
            Assert.True(m.Idle);
            Assert.Equal((0.0, 0.0, 0.0), m.Next(1.0 / 60));
        }
    }
}
