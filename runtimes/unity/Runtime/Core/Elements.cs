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

        private static string Quote(List<string> names) =>
            names.Count == 0 ? "(none defined)" : string.Join(", ", names);
    }
}
