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
        public string Kind; // none | straight | arc | homing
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
        public string Mode;    // billboard | stretched | horizontal | mesh
        public double Stretch;
        public FxMeshRef Mesh; // null unless given
        public FxTextureRef Texture;
        public string Blend;   // additive | alpha | premultiplied | opaque
        public double Intensity;
        public string Material; // key into FxirEffect.Materials, null when absent
        public string Cull = "back"; // mesh mode: none | back | front (faces not drawn); absent = back
        public int Order;      // layer draw order -10..10, absent = 0: higher on top (LayerOrder)
    }

    /// <summary>Procedural texture name (soft_circle | ring | spark | noise | disc | ring_hard | star | puff | streak | crescent | flash) or a repo-relative file.</summary>
    public sealed class FxTextureRef
    {
        public string Name; // null for a file
        public string File; // null for a procedural texture
        public bool IsFile => File != null;
        public static implicit operator string(FxTextureRef t) => t == null ? null : (t.Name ?? t.File);
        public override string ToString() => Name ?? File;
    }

    /// <summary>Either a procedural mesh (<see cref="Procedural"/> set) or a ".mesh.json" file (<see cref="File"/> set).</summary>
    public sealed class FxMeshRef
    {
        public string Procedural; // quad | ring | cone | crescent | dome
        public string File;
        public double Inner, Outer, RadiusBottom, RadiusTop, Height, Radius, Width, Arc;
        public int Segments;
    }

    public sealed class FxTextureSheet
    {
        public int Cols, Rows;
        public int? Frames;
        public string Mode; // lifetime | fps
        public double? Fps, Cycles;
        public FxRange StartFrame;
    }

    public sealed class FxNoise
    {
        public double Strength, Frequency, ScrollSpeed;
        public int Octaves;
    }

    public sealed class FxCollision
    {
        public string Plane; // ground
        public double Bounce, Dampen, LifetimeLoss;
    }

    public sealed class FxTrail
    {
        public double Lifetime, MinVertexDistance;
        public List<FxCurveKey> Width;
        public FxGradient ColorOverTrail;
    }

    public struct FxSubEmitter
    {
        public string Trigger; // birth | death
        public string Emitter;
    }

    /// <summary>One material node; only the fields of its <see cref="Node"/> kind are set.</summary>
    public sealed class FxMaterialNode
    {
        public string Node; // flipbook | distortion | noise | ramp | dissolve | fresnel | soft | emissive | refraction
        public bool Blend;                                   // flipbook
        public bool Recolor;                                 // flipbook (optional): brightness → element ramp in the tint fallback
        public double Strength, Scale;                       // distortion, refraction; noise (Scale)
        public double ScrollX, ScrollY;                      // distortion, noise, refraction
        public string Source;                                // refraction: noise | radial | normal
        public int Octaves, Seed;                            // noise
        public string Input;                                 // ramp: mask | alpha | luma
        public FxGradient Gradient;                          // ramp; null when ElementGradient
        public bool ElementGradient;                         // ramp "element"
        public double From, To, Edge;                        // dissolve
        public string EdgeColor;                             // dissolve "#rrggbb"
        public double Power, Bias;                           // fresnel
        public double Distance;                              // soft
        public double Intensity;                             // emissive

        /// <summary>Shallow copy (gradients are shared until replaced).</summary>
        public FxMaterialNode MemberwiseCloneNode() => (FxMaterialNode)MemberwiseClone();
    }

    public sealed class FxMaterialStack
    {
        public List<FxMaterialNode> Nodes = new List<FxMaterialNode>();
    }

    public sealed class FxLight
    {
        public string Id, Anchor, Phase;
        public string Color; // "#rrggbb" or "element"
        public List<FxCurveKey> Intensity;
        public double Range;
    }

    public sealed class FxShake
    {
        public string Phase;
        public double Amplitude, Frequency, Seconds;
    }

    public sealed class FxFeel
    {
        public List<FxShake> Shakes = new List<FxShake>();
        public double? HitstopSeconds;
    }

    public sealed class FxirEmitter
    {
        public string Id;
        public string Phase;  // null for a sub emitter
        public bool Sub;
        public string Anchor; // source | projectile | target
        public bool Aim;
        public bool Loop;
        public int MaxParticles;
        public FxRange Lifetime;
        public FxRange Speed;
        public FxRange Size;
        public FxRange Rotation; // null when absent
        public FxRange[] Rotation3d; // null when absent; mesh mode only
        public List<FxCurveKey>[] Rotation3dOverPhase; // optional local mesh emitter angles, XYZ degrees
        public List<FxCurveKey>[] OffsetOverPhase; // optional emitter origin in FXIR units relative to its anchor
        public double Rate;
        public List<FxirBurst> Bursts = new List<FxirBurst>();
        public FxirShape Shape;
        public string Space; // local | world
        public FxGradient ColorOverLifetime;
        public List<FxCurveKey> SizeOverLifetime; // null when absent
        public double[] Velocity;                 // null when absent
        public double? Gravity;
        public FxTextureSheet TextureSheet; // null when absent
        public FxNoise Noise;
        public FxCollision Collision;
        public FxTrail Trail;
        public List<FxSubEmitter> SubEmitters = new List<FxSubEmitter>();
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

    /// <summary>Mirrors spec/src/fxir.ts (FXIR 1.0).</summary>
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
        public Dictionary<string, FxMaterialStack> Materials = new Dictionary<string, FxMaterialStack>();
        public List<FxLight> Lights = new List<FxLight>();
        /// <summary>Render-rig hint (side | elevated) for previews and reference frames; the runtime ignores it.</summary>
        public string RigView = "side";
        public FxFeel Feel; // null when absent
        public string Lifecycle => Taxonomy.Lifecycle; // one_shot | loop | compound
    }
}
