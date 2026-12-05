using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>Every flipbook atlas in the package imports without mipmaps, with Clamp wrap and uncompressed alpha
    /// (Tavlei.Fx.Editor.FlipbookImport).</summary>
    public class FlipbookImportTests
    {
        const string Root = "Packages/com.tavlei.fx/Runtime/Resources/TavleiFx/Textures/flipbooks";

        [Test]
        public void Flipbook_atlases_import_without_mips_clamped_and_uncompressed()
        {
            var guids = AssetDatabase.FindAssets("t:Texture2D", new[] { Root });
            Assert.GreaterOrEqual(guids.Length, 8, "flipbook atlases under " + Root);
            foreach (var g in guids)
            {
                var path = AssetDatabase.GUIDToAssetPath(g);
                var ti = (TextureImporter)AssetImporter.GetAtPath(path);
                Assert.IsFalse(ti.mipmapEnabled, path + " mipmaps");
                Assert.AreEqual(TextureWrapMode.Clamp, ti.wrapMode, path + " wrap");
                Assert.AreEqual(TextureImporterCompression.Uncompressed, ti.textureCompression, path + " compression");
                Assert.IsTrue(ti.alphaIsTransparency, path + " alpha is transparency");
                var tex = AssetDatabase.LoadAssetAtPath<Texture2D>(path);
                Assert.AreEqual(1, tex.mipmapCount, path + " mip count");
                Assert.AreEqual(TextureWrapMode.Clamp, tex.wrapModeU, path + " wrap U");
                Assert.AreEqual(TextureFormat.RGBA32, tex.format, path + " format");
            }
        }

        [Test]
        public void Only_flipbook_folder_is_matched()
        {
            Assert.IsTrue(Tavlei.Fx.Editor.FlipbookImport.IsFlipbook("Packages/com.tavlei.fx/Runtime/Resources/TavleiFx/Textures/flipbooks/k6lite/a.png"));
            Assert.IsFalse(Tavlei.Fx.Editor.FlipbookImport.IsFlipbook("Packages/com.tavlei.fx/Runtime/Resources/TavleiFx/Textures/smoke/a.png"));
            Assert.IsFalse(Tavlei.Fx.Editor.FlipbookImport.IsFlipbook("Packages/com.tavlei.fx/Runtime/Resources/TavleiFx/Textures/flipbooks/k6lite/a.png.provenance.json"));
        }
    }
}
