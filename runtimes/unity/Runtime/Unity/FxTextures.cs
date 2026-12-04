using System.Collections.Generic;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx
{
    /// <summary>Procedural particle textures (white RGB, alpha from <see cref="ProceduralTextures"/>), built once per name.
    /// Same size and filtering as the web runtime (64 px, bilinear, no mipmaps).</summary>
    public static class FxTextures
    {
        public const int Size = 64;
        static readonly Dictionary<string, Texture2D> Cache = new Dictionary<string, Texture2D>();

        public static Texture2D Get(string name)
        {
            if (Cache.TryGetValue(name, out var tex) && tex != null) return tex;
            var alpha = ProceduralTextures.Alpha(name, Size);
            tex = new Texture2D(Size, Size, TextureFormat.RGBA32, false, true)
            {
                name = "tavlei_fx_" + name,
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp,
                hideFlags = HideFlags.DontSave,
            };
            var px = new Color32[Size * Size];
            for (var y = 0; y < Size; y++)
                for (var x = 0; x < Size; x++)
                    px[(Size - 1 - y) * Size + x] = new Color32(255, 255, 255, alpha[y * Size + x]); // Core rows are y down
            tex.SetPixels32(px);
            tex.Apply(false, false);
            Cache[name] = tex;
            return tex;
        }
    }
}
