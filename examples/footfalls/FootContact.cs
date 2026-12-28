using Tavlei.Fx;
using UnityEngine;

public sealed class FootContact : MonoBehaviour
{
    public Transform leftSole = null;
    public Transform rightSole = null;
    public LayerMask ground = 0;

    // Add one Animation Event at each plant, with 0 for left or 1 for right.
    public void Step(int side)
    {
        var sole = side == 0 ? leftSole : rightSole;
        if (sole == null) return;

        var start = sole.position + Vector3.up * 0.12f;
        if (Physics.Raycast(start, Vector3.down, out var hit, 0.2f,
                            ground, QueryTriggerInteraction.Ignore))
        {
            Fx.Play(FxIds.Movement.Footstep, hit.point, element: "earth");
        }
    }
}
