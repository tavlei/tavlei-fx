using System.Collections.Generic;

namespace Tavlei.Fx.Core
{
    public static class Elements
    {
        /// <summary>The element's gradient for the emitter, else the emitter's own colorOverLifetime.</summary>
        public static FxGradient GradientFor(FxirEffect fx, string emitterId, string element)
        {
            if (element == null) element = fx.DefaultElement;
            if (!fx.Elements.TryGetValue(element, out var def))
                throw new FxirException("element", "unknown element \"" + element + "\", expected " + Quote(fx.ElementNames));
            var ids = new List<string>();
            foreach (var e in fx.Emitters)
            {
                ids.Add(e.Id);
                if (e.Id == emitterId)
                    return def.Gradients.TryGetValue(emitterId, out var g) ? g : e.ColorOverLifetime;
            }
            throw new FxirException("emitter", "unknown emitter id \"" + emitterId + "\", expected " + Quote(ids));
        }

        /// <summary>Element names an error may suggest: the taxonomy elements plus the effect's own, sorted.</summary>
        public static IReadOnlyList<string> Known(FxirEffect fx)
        {
            var set = new SortedSet<string>(System.StringComparer.Ordinal);
            foreach (var k in Palettes.Ramps.Keys) set.Add(k);
            foreach (var k in fx.Elements.Keys) set.Add(k);
            return new List<string>(set);
        }

        /// <summary>The element's 5-stop sRGB ramp (the realistic one for style realistic when it has one), or null for a
        /// name that is not a taxonomy element.</summary>
        public static string[] Ramp(string element, string style)
        {
            if (element == null || !Palettes.Ramps.TryGetValue(element, out var set)) return null;
            return style == "realistic" && set.RampRealistic != null ? set.RampRealistic : set.Ramp;
        }

        /// <summary>The element's gradient for the emitter. An element the effect defines uses its overrides; any other
        /// taxonomy element recolours the emitter's own gradient onto its ramp (tint fallback, Decision 4); anything else
        /// throws <see cref="FxNotFoundException"/> with suggestions. Null element: the effect's default.</summary>
        public static FxGradient GradientOrTint(FxirEffect fx, string emitterId, string element)
        {
            if (element == null) element = fx.DefaultElement;
            if (fx.Elements.ContainsKey(element)) return GradientFor(fx, emitterId, element);
            var ramp = Ramp(element, fx.Style);
            if (ramp == null)
            {
                var known = Known(fx);
                throw new FxNotFoundException(Suggest.NotFound("element", element, known), Suggest.Ids(element, known));
            }
            foreach (var e in fx.Emitters)
                if (e.Id == emitterId)
                    return Tint.TintsEmitter(fx.Materials, e.Render.Material) ? Tint.Apply(e.ColorOverLifetime, ramp) : e.ColorOverLifetime;
            return GradientFor(fx, emitterId, fx.DefaultElement); // unknown emitter: the usual error
        }

        private static string Quote(List<string> names) =>
            names.Count == 0 ? "(none defined)" : string.Join(", ", names);
    }
}
