# tavlei-fx in Unity

Unity 6, URP. Package `com.tavlei.fx`, namespace `Tavlei.Fx`. No scene setup: the first call creates a hidden driver
that steps every effect in `Update`.

## Install

Available at launch, one of:
- `openupm add com.tavlei.fx`
- `Packages/manifest.json` → `"dependencies"`:
  `"com.tavlei.fx": "https://github.com/tavlei/tavlei-fx.git?path=runtimes/unity"`

Before launch (private repo, a local checkout): `"com.tavlei.fx": "file:<absolute path to the checkout>/runtimes/unity"`.

Unity resolves packages on its next focus or import. Without URP the API throws an error that names the package to add.

## Calls

All of this is the planned API. TODO(stage 1 Task 15): `Fx`, `FxPlay`, `FxLoop`, `FxStatus` are not built yet.
TODO(stage 1 Task 2): `FxIds` constants.

```csharp
using Tavlei.Fx;
using UnityEngine;

public class PlayerCaster : MonoBehaviour
{
    public Transform enemy;
    FxLoop torch;

    public void CastFrostNova()
    {
        // one-shot at a point
        Fx.Play("nova/ring", transform.position, element: "ice");
    }

    public void CastFireball()
    {
        // A → B; OnHit fires once on arrival (by distance, no physics), also if the target died mid-flight
        Fx.Play("projectile/orb", element: "fire", from: transform, to: enemy)
          .OnHit(e => Debug.Log($"hit at {e.Position}"));
    }

    public void Burn(Component target)
    {
        // status overlay; calling again extends the time, no second overlay
        Fx.Status(target, "status/burn", seconds: 3f);
    }

    void Start()
    {
        // lasts until Stop(); a Transform parent makes it follow (and scale with) the parent
        torch = Fx.Loop("environment_loop/torch", transform);
    }

    void OnDestroy() => torch?.Stop();
}
```

Overloads (planned, stage 1 Task 15):
- `Fx.Play(string id, string element = null, Transform from = null, Transform to = null, string style = null)`
- `Fx.Play(string id, Vector3 from, Vector3 to, string element = null, string style = null)`
- `Fx.Play(string id, Vector3 at, string element = null, string style = null)`
- `Fx.Status(Component target, string id, float seconds, string element = null, string style = null)`
- `Fx.Loop(string id, Vector3 position, string element = null, string style = null)`
- `Fx.Loop(string id, Transform parent, string element = null, string style = null)`
- `FxPlay.OnHit(...)`, `.On("impact", ...)`, `.OnDone(...)`, `.Stop()`; `FxLoop.Stop()`; `FxStatus.Remove()`.
- `Fx.DefaultStyle = "realistic";` once at startup sets the style for every call (default `"toon"`).
- Opt-in feel: `Fx.ShakeCamera = Camera.main;` and `Fx.Hitstop += seconds => ...;`.

The short id form works too: `Fx.Play("nova/ring:ice", transform.position)`.
