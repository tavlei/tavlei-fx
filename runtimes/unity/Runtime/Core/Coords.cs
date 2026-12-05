using System;

namespace Tavlei.Fx.Core
{
    public static class Coords
    {
        /// <summary>FXIR uses three.js axes; Unity is (x, y, -z).</summary>
        public static (double x, double y, double z) ToUnity((double x, double y, double z) p) => (p.x, p.y, -p.z);

        /// <summary>FXIR <c>rotation3d</c> (degrees, three.js Euler order XYZ: R = Rx·Ry·Rz) as Unity Euler degrees (Unity
        /// applies Z, then X, then Y: R = Ry·Rx·Rz) in Unity axes. Mirroring z negates the x and y angles; the two orders
        /// only agree when at most one angle is set, so the rotation is rebuilt and decomposed again.</summary>
        public static (double x, double y, double z) EulerToUnity(double xDeg, double yDeg, double zDeg)
        {
            const double d = Math.PI / 180;
            // mirrored rotation in Unity axes: Rx(-x) Ry(-y) Rz(z)
            var m = Mul(Mul(Rx(-xDeg * d), Ry(-yDeg * d)), Rz(zDeg * d));
            var s = Math.Max(-1, Math.Min(1, -m[1, 2]));
            var x = Math.Asin(s);
            double y, z;
            if (Math.Abs(m[1, 2]) < 0.9999999)
            {
                y = Math.Atan2(m[0, 2], m[2, 2]);
                z = Math.Atan2(m[1, 0], m[1, 1]);
            }
            else
            {
                y = Math.Atan2(-m[2, 0], m[0, 0]);
                z = 0;
            }
            return (x / d, y / d, z / d);
        }

        static double[,] Rx(double a) => new[,] { { 1, 0, 0 }, { 0, Math.Cos(a), -Math.Sin(a) }, { 0, Math.Sin(a), Math.Cos(a) } };
        static double[,] Ry(double a) => new[,] { { Math.Cos(a), 0, Math.Sin(a) }, { 0, 1, 0 }, { -Math.Sin(a), 0, Math.Cos(a) } };
        static double[,] Rz(double a) => new[,] { { Math.Cos(a), -Math.Sin(a), 0 }, { Math.Sin(a), Math.Cos(a), 0 }, { 0, 0, 1 } };

        static double[,] Mul(double[,] a, double[,] b)
        {
            var o = new double[3, 3];
            for (var i = 0; i < 3; i++)
                for (var j = 0; j < 3; j++)
                    for (var k = 0; k < 3; k++)
                        o[i, j] += a[i, k] * b[k, j];
            return o;
        }
    }
}
