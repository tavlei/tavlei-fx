namespace Tavlei.Fx.Core
{
    public static class Coords
    {
        /// <summary>FXIR uses three.js axes; Unity is (x, y, -z).</summary>
        public static (double x, double y, double z) ToUnity((double x, double y, double z) p) => (p.x, p.y, -p.z);
    }
}
