# Tavlei FX in Unity

Use a Unity 6 project with an active Universal Render Pipeline. Verify both the installed URP package and the pipeline assigned in Graphics or Quality settings.

## Install the public preview

[Download the Unity preview tarball](https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.7/com.tavlei.fx-0.1.0-preview.7.tgz). Open Package Manager, use **Install package from tarball** and select the `.tgz` file. Keep it available to the project and confirm `com.tavlei.fx` resolves. Use a checkout instead if the project already references a local copy. Unity 6 URP visual parity is under review.

## Install from a checkout

1. Open Package Manager in the game and use **Install package from disk**. Select the checkout's `runtimes/unity/package.json`. Keep that folder available to Unity.
2. Alternatively, add `"com.tavlei.fx": "file:/absolute/path/to/tavlei-fx/runtimes/unity"` inside the game's `Packages/manifest.json` dependencies. On Windows use a path such as `file:C:/src/tavlei-fx/runtimes/unity`.
3. Wait for package resolution and compilation. Verify that Package Manager lists Tavlei FX. Check the Console before testing.

## First play

Save as `FrostNova.cs`, attach to a GameObject in camera view just above the ground and enter Play mode. The first call creates the driver that steps effects.

```csharp
using Tavlei.Fx;
using UnityEngine;

public class FrostNova : MonoBehaviour
{
    void Start() => Fx.Play("nova/ring", transform.position, element: "ice");
}
```

## Calls

Every call returns at once; the driver steps the effect in `Update` and reuses finished effects from a pool. Callbacks
run inside that step, so register them right after the call. `FxIds` constants work in every overload:
`Fx.Play(FxIds.Projectile.Orb, element: "fire", from: transform, to: enemy)`.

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
        // A → B; OnHit fires once on arrival (by timing, no physics), also if the target died mid-flight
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

Overloads:
- `Fx.Play(string id, string element = null, Transform from = null, Transform to = null, string style = null)`
- `Fx.Play(string id, Vector3 from, Vector3 to, string element = null, string style = null)`
- `Fx.Play(string id, Vector3 at, string element = null, string style = null)`
- `Fx.Status(Component target, string id, float seconds, string element = null, string style = null)`
- `Fx.Loop(string id, Vector3 position, string element = null, string style = null)`
- `Fx.Loop(string id, Transform parent, string element = null, string style = null)`
- `FxPlay.OnHit(Action<FxHitEvent>)` (`e.Position`, `e.Id`, `e.Element`), `.On("impact", Action)` (a phase name of the
  effect, else an error that lists them), `.OnDone(Action)`, `.Stop()`, `.Done`; `FxLoop.Stop()`, `.Done`;
  `FxStatus.Remove()`, `.Remaining` (seconds left).
- `Fx.DefaultStyle = "realistic";` once at startup sets the style for every call. Without it an effect plays its default style: `toon`, else `realistic`, else the alphabetically first. An unknown style throws `FxNotFoundException` naming the available styles.
- Opt-in feel: `Fx.ShakeCamera = Camera.main;` and `Fx.Hitstop += seconds => ...;`.

The short id form works too: `Fx.Play("nova/ring:ice", transform.position)`.

## Cleanup

Use `FxLoop.Stop()` for loops and `FxStatus.Remove()` for a status. Both allow the outro to play. For a projectile, a destroyed target can still produce an impact at its last position. Check that the target still exists before applying a status in the callback. Keep gameplay collision checks separate.

## Replay a shield hit

Use a source build with `FxLoop.Proc()`. The preview.7 release predates this method.

```csharp
var shield = Fx.Loop("shield/dome", shieldCenter, element: "arcane");
// In the game's confirmed block event
shield.Proc();
// When the shield expires
shield.Stop();
```

Keep the handle on the actor. The opening burst plays when the loop starts. Use `Proc()` for subsequent hits. A compound pickup can use the same method on collection. Let the burst finish before stopping the pickup effect. Calling `Proc()` on a plain loop or after `Stop()` has no effect.

## Verify the package

From a source checkout after `npm ci`, run `npm run unity:archive -- 0.1.0-preview.7`. The packer validates asset GUIDs, checks every referenced file and its provenance, then extracts and compares the archive before returning. To regenerate missing metadata for new Resources files, run `npm run unity:meta`. Existing GUIDs are preserved.

To compile the sample calls with .NET 10 and local Unity 6 assemblies, run `node --import tsx scripts/check-unity-calls.mjs /path/to/Managed/UnityEngine`. Use the directory containing `UnityEngine.CoreModule.dll`. This verifies signatures. Run Unity's EditMode tests and check the images separately in a licensed Editor.
