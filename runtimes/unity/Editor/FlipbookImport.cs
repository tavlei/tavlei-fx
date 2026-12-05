using UnityEditor;
using UnityEngine;

namespace Tavlei.Fx.Editor
{
    /// <summary>Import settings for the library's flipbook atlases (Resources/TavleiFx/Textures/flipbooks/): no mipmaps
    /// (a mip of an atlas blends neighbouring cells, and the cells' soft alpha bleeds at distance), Clamp wrap, bilinear,
    /// uncompressed RGBA32 (block compression bands the soft alpha ramps), straight alpha marked as transparency.</summary>
    public class FlipbookImport : AssetPostprocessor
    {
        public const string Folder = "/TavleiFx/Textures/flipbooks/";

        public static bool IsFlipbook(string assetPath) =>
            assetPath.Replace('\', '/').Contains(Folder) && assetPath.EndsWith(".png", System.StringComparison.OrdinalIgnoreCase);

        public override uint GetVersion() => 1; // bump to reimport every atlas when the settings change

        void OnPreprocessTexture()
        {
            if (!IsFlipbook(assetPath)) return;
            var ti = (TextureImporter)assetImporter;
            Apply(ti);
        }

        public static void Apply(TextureImporter ti)
        {
            ti.textureType = TextureImporterType.Default;
            ti.mipmapEnabled = false;
            ti.wrapMode = TextureWrapMode.Clamp;
            ti.filterMode = FilterMode.Bilinear;
            ti.anisoLevel = 1;
            ti.sRGBTexture = true;
            ti.alphaSource = TextureImporterAlphaSource.FromInput;
            ti.alphaIsTransparency = true;
            ti.npotScale = TextureImporterNPOTScale.None;
            ti.maxTextureSize = 2048;
            ti.textureCompression = TextureImporterCompression.Uncompressed;
        }
    }
}
