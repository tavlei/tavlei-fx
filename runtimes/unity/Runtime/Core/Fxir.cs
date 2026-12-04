using System;
using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    /// <summary>Error in an FXIR file or a request against it. Message is "path: text" when a JSON path is known.</summary>
    public sealed class FxirException : Exception
    {
        public string Path { get; }

        public FxirException(string path, string message)
            : base(string.IsNullOrEmpty(path) ? message : path + ": " + message)
        {
            Path = path ?? "";
        }
    }

    public sealed class FxRange
    {
        public double Min;
        public double Max;
    }

    public struct FxCurveKey
    {
        public double T;
        public double Value;
    }

    /// <summary>Colour key; r, g, b are sRGB 0..1 (convert to linear in the engine adapter), a is 0..1.</summary>
    public struct FxGradientKey
    {
        public float T, R, G, B, A;
    }

    /// <summary>Not UnityEngine.Gradient: Core has no engine references.</summary>
    public sealed class FxGradient
    {
        public List<FxGradientKey> Keys = new List<FxGradientKey>();
    }

    public sealed class FxirPhase
    {
        public string Name;
        public double Start;
        public double End;
    }

    public sealed class FxirMotion
    {
        public string Kind; // none | straight | arc
        public double Height;
    }

    public sealed class FxirShape
    {
        public string Type; // point | sphere | cone | circle
        public double Radius;
        public double Angle;
    }

    public struct FxirBurst
    {
        public double Time;
        public int Count;
    }

    public sealed class FxirRender
    {
        public string Mode;    // billboard | stretched
        public double Stretch;
        public string Texture; // soft_circle | ring
        public string Blend;   // additive | alpha
        public double Intensity;
    }

    public sealed class FxirEmitter
    {
        public string Id;
        public string Phase;
        public string Anchor; // source | projectile | target
        public bool Loop;
        public int MaxParticles;
        public FxRange Lifetime;
        public FxRange Speed;
        public FxRange Size;
        public FxRange Rotation; // null when absent
        public double Rate;
        public List<FxirBurst> Bursts = new List<FxirBurst>();
        public FxirShape Shape;
        public string Space; // local | world
        public FxGradient ColorOverLifetime;
        public List<FxCurveKey> SizeOverLifetime; // null when absent
        public double[] Velocity;                 // null when absent
        public double? Gravity;
        public FxirRender Render;
    }

    public sealed class FxirElement
    {
        public Dictionary<string, FxGradient> Gradients = new Dictionary<string, FxGradient>();
    }

    public sealed class FxirTaxonomy
    {
        public string Role, Lifecycle, Intensity, Perf;
        public List<string> Attach = new List<string>();
    }

    /// <summary>Mirrors spec/src/fxir.ts (FXIR 0.1).</summary>
    public sealed class FxirEffect
    {
        public string Id;
        public string Style;
        public FxirTaxonomy Taxonomy;
        public double Duration;
        public int Seed;
        public List<FxirPhase> Phases = new List<FxirPhase>();
        public FxirMotion Motion;
        public string DefaultElement;
        /// <summary>element name -> emitter id -> colour gradient, in file order.</summary>
        public Dictionary<string, FxirElement> Elements = new Dictionary<string, FxirElement>();
        public List<string> ElementNames = new List<string>();
        public List<FxirEmitter> Emitters = new List<FxirEmitter>();
    }
}
