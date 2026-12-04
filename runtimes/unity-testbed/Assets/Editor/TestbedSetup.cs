using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Tavlei.Fx.Testbed
{
    /// <summary>One-time project setup: URP pipeline asset (HDR colour buffer, 64-bit, no MSAA), Linear colour space. Idempotent.
    /// Run: Unity -batchmode -projectPath runtimes/unity-testbed -executeMethod Tavlei.Fx.Testbed.TestbedSetup.Run -quit</summary>
    public static class TestbedSetup
    {
        const string Dir = "Assets/Settings";
        const string AssetPath = Dir + "/URP.asset";
        const string RendererPath = Dir + "/URP_Renderer.asset";

        public static void Run()
        {
            PlayerSettings.colorSpace = ColorSpace.Linear;
            var asset = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(AssetPath);
            if (asset == null)
            {
                Directory.CreateDirectory(Dir);
                var data = ScriptableObject.CreateInstance<UniversalRendererData>();
                AssetDatabase.CreateAsset(data, RendererPath);
                asset = UniversalRenderPipelineAsset.Create(data);
                AssetDatabase.CreateAsset(asset, AssetPath);
            }
            // HDR: particles blend in a float buffer, as the web rig (half-float target) and spec/src/semantics/render.ts:
            // a colour above 1 (render.intensity) adds unclamped; only the final output clamps.
            asset.supportsHDR = true;
            asset.hdrColorBufferPrecision = HDRColorBufferPrecision._64Bits;
            asset.msaaSampleCount = 1;
            asset.renderScale = 1f;
            asset.supportsCameraDepthTexture = true;
            asset.supportsCameraOpaqueTexture = true;
            EditorUtility.SetDirty(asset);
            GraphicsSettings.defaultRenderPipeline = asset;
            var current = QualitySettings.GetQualityLevel();
            for (var i = 0; i < QualitySettings.names.Length; i++)
            {
                QualitySettings.SetQualityLevel(i, false);
                QualitySettings.renderPipeline = asset;
            }
            QualitySettings.SetQualityLevel(current, false);
            AssetDatabase.SaveAssets();
            Debug.Log("TestbedSetup: URP asset " + AssetPath + " active, colour space " + PlayerSettings.colorSpace);
        }
    }
}
