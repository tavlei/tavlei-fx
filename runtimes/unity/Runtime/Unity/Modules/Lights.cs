using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>lights</c> → point <see cref="Light"/> children named <c>light:&lt;id&gt;</c>. The handle places them
    /// at their anchor and sets the intensity from <see cref="Playback.LightIntensity"/> each step.</summary>
    internal static class Lights
    {
        public const string Prefix = "light:";

        public static void Build(FxirEffect fx, string element, Transform root)
        {
            for (var i = 0; i < fx.Lights.Count; i++)
            {
                var l = fx.Lights[i];
                var go = new GameObject(Prefix + l.Id);
                go.transform.SetParent(root, false);
                var light = go.AddComponent<Light>();
                light.type = LightType.Point;
                light.range = (float)l.Range;
                light.color = FxConvert.Hex(Core.Lights.Color(l, element, fx.Style), "lights[" + i + "].color");
                light.shadows = LightShadows.None;
                light.renderMode = LightRenderMode.ForcePixel;
                light.intensity = 0f;
                light.enabled = false;
            }
        }

        public static Light Find(Transform root, FxLight l) => root.Find(Prefix + l.Id).GetComponent<Light>();

        /// <summary>FXIR light intensity is three.js's (the reference): its Lambert term divides by pi, URP's does not, so
        /// the same number lit the ground about 3x brighter in Unity (torch in parity batch 1).</summary>
        public static float UnityIntensity(double intensity) => (float)(intensity / System.Math.PI);

        public static void Apply(Light light, double intensity)
        {
            light.intensity = UnityIntensity(intensity);
            light.enabled = intensity > 0;
        }
    }
}
