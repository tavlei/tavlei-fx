using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Modules
{
    /// <summary>FXIR <c>render.mode</c> → renderer mode: billboard, stretched (length = size + speed * stretch),
    /// horizontal (HorizontalBillboard) and mesh (procedural or <c>.mesh.json</c> through <see cref="FxMeshes"/>).
    /// Mesh particles align to the emitter (local space), so <c>aim</c> and <c>rotation3d</c> turn them.</summary>
    internal static class MeshRender
    {
        public static void Apply(ParticleSystem ps, ParticleSystemRenderer r, FxirEmitter em, string path)
        {
            switch (em.Render.Mode)
            {
                case "stretched":
                    var (lengthScale, velocityScale) = RenderSemantics.UnityStretchScales(em.Render.Stretch);
                    r.renderMode = ParticleSystemRenderMode.Stretch;
                    r.velocityScale = (float)velocityScale;
                    r.lengthScale = (float)lengthScale;
                    break;
                case "horizontal":
                    r.renderMode = ParticleSystemRenderMode.HorizontalBillboard;
                    break;
                case "mesh":
                    if (em.Render.Mesh == null) throw new FxirException(path + ".render.mesh", "render.mode \"mesh\" needs mesh");
                    r.renderMode = ParticleSystemRenderMode.Mesh;
                    r.mesh = FxMeshes.Get(em.Render.Mesh);
                    r.alignment = ParticleSystemRenderSpace.Local;
                    break;
                default:
                    r.renderMode = ParticleSystemRenderMode.Billboard;
                    break;
            }
            if (em.Rotation3d != null)
            {
                // FXIR degrees, three.js axes. Mirroring z (Unity) negates rotations about x and y; z keeps its sign.
                var main = ps.main;
                main.startRotation3D = true;
                main.startRotationX = FxConvert.Radians(em.Rotation3d[0], -1);
                main.startRotationY = FxConvert.Radians(em.Rotation3d[1], -1);
                main.startRotationZ = FxConvert.Radians(em.Rotation3d[2], 1);
            }
        }
    }
}
