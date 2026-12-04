using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>textureSheet</c> → Texture Sheet Animation (grid, whole sheet). Mirrors runtimes/web FrameOverLife.
    /// Unity frame values are fractions of the whole grid (<see cref="Sheet"/>).</summary>
    internal static class TextureSheet
    {
        public static void Apply(ParticleSystem ps, FxirEmitter em, string path)
        {
            var s = em.TextureSheet;
            if (s == null) return;
            var tsa = ps.textureSheetAnimation;
            tsa.enabled = true;
            tsa.mode = ParticleSystemAnimationMode.Grid;
            tsa.numTilesX = s.Cols;
            tsa.numTilesY = s.Rows;
            tsa.animation = ParticleSystemAnimationType.WholeSheet;
            if (s.Mode == "fps")
            {
                if (!s.Fps.HasValue) throw new FxirException(path + ".textureSheet.fps", "mode \"fps\" needs fps");
                tsa.timeMode = ParticleSystemAnimationTimeMode.FPS;
                tsa.fps = (float)s.Fps.Value;
            }
            else
            {
                tsa.timeMode = ParticleSystemAnimationTimeMode.Lifetime;
                tsa.cycleCount = Mathf.Max(1, Mathf.RoundToInt((float)Sheet.Cycles(s)));
            }
            tsa.frameOverTime = new ParticleSystem.MinMaxCurve(1f, AnimationCurve.Linear(0f, 0f, 1f, (float)Sheet.FrameOverTimeEnd(s)));
            var (a, b) = Sheet.StartFrame(s);
            tsa.startFrame = a == b ? new ParticleSystem.MinMaxCurve((float)a) : new ParticleSystem.MinMaxCurve((float)a, (float)b);
        }
    }
}
