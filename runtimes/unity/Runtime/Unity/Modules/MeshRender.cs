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
                // FXIR degrees, three.js axes and Euler order XYZ; Unity applies Z, X, Y. A fixed rotation is converted
                // exactly (Coords.EulerToUnity). Random ranges are drawn per axis, so they keep the per-axis mapping:
                // mirroring z (Unity) negates rotations about x and y; z keeps its sign.
                var main = ps.main;
                main.startRotation3D = true;
                var r3 = em.Rotation3d;
                if (r3[0].Min == r3[0].Max && r3[1].Min == r3[1].Max && r3[2].Min == r3[2].Max)
                {
                    var u = Coords.EulerToUnity(r3[0].Min, r3[1].Min, r3[2].Min);
                    main.startRotationX = (float)(u.x * Mathf.Deg2Rad);
                    main.startRotationY = (float)(u.y * Mathf.Deg2Rad);
                    main.startRotationZ = (float)(u.z * Mathf.Deg2Rad);
                }
                else
                {
                    main.startRotationX = FxConvert.Radians(r3[0], -1);
                    main.startRotationY = FxConvert.Radians(r3[1], -1);
                    main.startRotationZ = FxConvert.Radians(r3[2], 1);
                }
            }
        }
    }
}
