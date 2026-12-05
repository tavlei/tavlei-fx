using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.RenderGraphModule.Util;
using UnityEngine.Rendering.Universal;

namespace Tavlei.Fx.Urp
{
    /// <summary>Refraction after transparents (see <see cref="FxRefraction"/>): after URP's transparent pass, copies the camera
    /// colour into the global <c>_TfxSceneColor</c>, then draws the shader pass <see cref="FxRefraction.PassTag"/> of the
    /// transparent queue (refraction materials only). Injected into every game and scene camera from
    /// <c>RenderPipelineManager.beginCameraRendering</c>, so no URP renderer asset needs a feature. Installed on load.</summary>
    public sealed class FxRefractionPass : ScriptableRenderPass
    {
        static readonly int SceneColorId = Shader.PropertyToID("_TfxSceneColor");
        static readonly ShaderTagId Tag = new ShaderTagId(FxRefraction.PassTag);
        static FxRefractionPass instance;

        class PassData
        {
            public RendererListHandle List;
        }

        FxRefractionPass()
        {
            renderPassEvent = RenderPassEvent.AfterRenderingTransparents;
            requiresIntermediateTexture = true; // the colour copy reads the camera target
        }

        /// <summary>Installs the pass (idempotent) and switches refraction materials to it.</summary>
        public static bool Install()
        {
            if (instance == null)
            {
                instance = new FxRefractionPass();
                RenderPipelineManager.beginCameraRendering += Enqueue;
            }
            FxRefraction.Set(true);
            return true;
        }

        /// <summary>Removes the pass; refraction materials fall back to URP's transparent pass and opaque texture.</summary>
        public static void Uninstall()
        {
            if (instance != null) RenderPipelineManager.beginCameraRendering -= Enqueue;
            instance = null;
            FxRefraction.Set(false);
        }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void InstallOnLoad()
        {
            FxRefraction.Register(Install, Uninstall);
            Install();
        }

#if UNITY_EDITOR
        [UnityEditor.InitializeOnLoadMethod]
        static void InstallInEditor() => InstallOnLoad();
#endif

        static void Enqueue(ScriptableRenderContext context, Camera camera)
        {
            if (instance == null || !FxRefraction.Needed) return;
            if (camera.cameraType != CameraType.Game && camera.cameraType != CameraType.SceneView) return;
            var data = camera.GetUniversalAdditionalCameraData();
            if (data == null || data.scriptableRenderer == null) return;
            data.scriptableRenderer.EnqueuePass(instance);
        }

        public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
        {
            var resources = frameData.Get<UniversalResourceData>();
            // the back buffer cannot be read; URP renders to an intermediate texture whenever a pass like this one is queued
            if (resources.isActiveTargetBackBuffer) return;
            var rendering = frameData.Get<UniversalRenderingData>();
            var camera = frameData.Get<UniversalCameraData>();
            var lights = frameData.Get<UniversalLightData>();

            var desc = renderGraph.GetTextureDesc(resources.activeColorTexture);
            desc.name = "_TfxSceneColor";
            desc.clearBuffer = false;
            desc.msaaSamples = MSAASamples.None;
            desc.depthBufferBits = DepthBits.None;
            var copy = renderGraph.CreateTexture(desc);
            using (var blit = renderGraph.AddBlitPass(resources.activeColorTexture, copy, Vector2.one, Vector2.zero,
                       passName: "Tavlei FX copy colour after transparents", returnBuilder: true))
                blit.SetGlobalTextureAfterPass(copy, SceneColorId);

            using (var builder = renderGraph.AddRasterRenderPass<PassData>("Tavlei FX refraction", out var passData))
            {
                var drawing = RenderingUtils.CreateDrawingSettings(Tag, rendering, camera, lights, SortingCriteria.CommonTransparent);
                var filtering = new FilteringSettings(RenderQueueRange.transparent);
                passData.List = renderGraph.CreateRendererList(new RendererListParams(rendering.cullResults, drawing, filtering));
                builder.UseRendererList(passData.List);
                builder.UseGlobalTexture(SceneColorId);
                builder.SetRenderAttachment(resources.activeColorTexture, 0, AccessFlags.Write);
                builder.SetRenderAttachmentDepth(resources.activeDepthTexture, AccessFlags.Read);
                builder.SetRenderFunc(static (PassData data, RasterGraphContext ctx) => ctx.cmd.DrawRendererList(data.List));
            }
        }
    }
}
