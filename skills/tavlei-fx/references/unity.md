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

Good to know:
- Colour: any element works on any effect; one the effect has no look for is tinted onto the element's palette. A typo
  (`"fyre"`) throws `unknown element "fyre". Did you mean "fire"?`; a wrong id throws the same kind of line plus
  a `Search:` line.
- `Stop()` on a loop or status plays the outro; calling it twice, or on a one-shot, does nothing.
- A destroyed target mid-flight: the effect flies on to its last position and `OnHit` still fires once. A destroyed
  status unit or loop parent ends the effect silently.
- Hitstop and shake are opt-in; the library never touches `Time.timeScale`.
