using System.IO;
using System.Linq;
using Newtonsoft.Json.Linq;
using NUnit.Framework;
using Tavlei.Fx.Core;
using UnityEngine;

namespace Tavlei.Fx.Testbed.Tests
{
    /// <summary>FXIR render.order on the built renderers: spec/test-vectors/layer-order.json, case by case.</summary>
    public class LayerOrderTests
    {
        static string Read(params string[] p) => File.ReadAllText(Path.Combine(new[] { OrbFixture.RepoRoot }.Concat(p).ToArray()));

        /// <summary>The vector case as an effect: the semantics effect's emitter once per layer, with its texture, blend, mode and order.</summary>
        static FxirEffect EffectOf(JToken c)
        {
            var fx = JObject.Parse(Read("spec", "test-vectors", "semantics-effect.json"));
            var baseEm = (JObject)fx["emitters"][0];
            var ems = new JArray();
            foreach (var l in c["emitters"])
            {
                var em = (JObject)baseEm.DeepClone();
                em["id"] = l["id"];
                em["render"]["texture"] = l["texture"];
                em["render"]["blend"] = l["blend"];
                if (l["mode"] != null) em["render"]["mode"] = l["mode"];
                if (l["order"] != null) em["render"]["order"] = l["order"];
                ems.Add(em);
            }
            fx["emitters"] = ems;
            fx["elements"] = JObject.Parse("{\"fire\":{\"gradients\":{}}}");
            return FxirParser.Parse(fx.ToString());
        }

        [Test]
        public void Renderers_sort_as_the_vector()
        {
            var v = JObject.Parse(Read("spec", "test-vectors", "layer-order.json"));
            foreach (var c in v["cases"])
            {
                var fx = EffectOf(c);
                var h = FxPlayer.Play(fx, Vector3.up, Vector3.up, "fire");
                try
                {
                    // Transparent renderers in one sorting layer draw by sortingOrder before camera distance.
                    var got = fx.Emitters
                        .Select(e => (e.Id, order: h.GameObject.transform.Find(e.Id).GetComponent<ParticleSystemRenderer>().sortingOrder))
                        .OrderBy(x => x.order).Select(x => x.Id).ToArray();
                    Assert.AreEqual(c["sequence"].Values<string>().ToArray(), got, c["name"].Value<string>());
                }
                finally { Object.DestroyImmediate(h.GameObject); }
            }
        }
    }
}
