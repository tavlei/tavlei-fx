using NUnit.Framework;
using Tavlei.Fx;
using UnityEngine;

// Runs in a brand-new project that only has com.tavlei.fx and URP (scripts/fresh-unity-project).
public class FreshProjectTest
{
    [Test]
    public void Orb_plays_in_a_fresh_project_and_hits_once()
    {
        FxDriver.Shutdown();
        var hits = 0;
        Fx.Play(FxIds.Projectile.Orb, element: "fire", from: new Vector3(-2, 1, 0), to: new Vector3(2, 1, 0)).OnHit(e => hits++);
        for (var i = 0; i < 150; i++) FxDriver.Step(1f / 60f);
        Assert.AreEqual(1, hits);
        FxDriver.Shutdown();
    }
}
