using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class ShapeRadiusTests
    {
        [Fact]
        public void Point_speed_factor_has_the_quarks_mean()
        {
            double sum = 0;
            const int n = 20000;
            for (uint s = 1; s <= n; s++) sum += ShapeRadius.PointSpeed(ShapeRadius.Uniform(s));
            Assert.InRange(sum / n, 0.74, 0.76); // E[cbrt(u)] = 0.75
            Assert.Equal(0.5, ShapeRadius.PointSpeed(0.125), 9);
        }
    }
}
