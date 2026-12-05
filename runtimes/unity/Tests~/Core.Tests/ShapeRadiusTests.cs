using Tavlei.Fx.Core;
using Xunit;

namespace Tavlei.Fx.Core.Tests
{
    public class ShapeRadiusTests
    {
        [Fact]
        public void Maps_unity_volume_and_area_quantiles_onto_quarks_linear_radius()
        {
            // the Unity sample at quantile u (sphere r = R cbrt(u), circle r = R sqrt(u)) lands at quarks' R u
            foreach (var u in new[] { 0.0, 0.1, 0.5, 0.9, 1.0 })
            {
                Assert.Equal(2 * u, ShapeRadius.Remap("sphere", 2 * System.Math.Pow(u, 1.0 / 3), 2), 9);
                Assert.Equal(2 * u, ShapeRadius.Remap("circle", 2 * System.Math.Sqrt(u), 2), 9);
            }
            Assert.Equal(0.7, ShapeRadius.Remap("cone", 0.7, 1), 9);
            Assert.False(ShapeRadius.Differs("point", 0));
            Assert.False(ShapeRadius.Differs("sphere", 0));
            Assert.True(ShapeRadius.Differs("sphere", 0.3));
        }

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
