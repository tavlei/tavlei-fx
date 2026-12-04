using System;
using System.Collections.Generic;
using System.Linq;

namespace Tavlei.Fx.Core
{
    public sealed class FxNotFoundException : Exception
    {
        public IReadOnlyList<string> Suggestions { get; }

        public FxNotFoundException(string message, IReadOnlyList<string> suggestions) : base(message)
        {
            Suggestions = suggestions;
        }
    }

    /// <summary>Effects by id and style. Keys are "role/variant/style"; JSON is loaded and parsed on first use.</summary>
    public sealed class FxRegistry
    {
        private readonly Func<string, string> loadJson;
        private readonly List<string> ids = new List<string>();
        private readonly Dictionary<string, List<string>> styles = new Dictionary<string, List<string>>();
        private readonly Dictionary<string, FxirEffect> cache = new Dictionary<string, FxirEffect>();

        public FxRegistry(IReadOnlyList<string> keys, Func<string, string> loadJson)
        {
            this.loadJson = loadJson;
            foreach (var key in keys)
            {
                var cut = key.LastIndexOf('/');
                var id = key.Substring(0, cut);
                if (!styles.TryGetValue(id, out var list))
                {
                    styles[id] = list = new List<string>();
                    ids.Add(id);
                }
                list.Add(key.Substring(cut + 1));
            }
        }

        /// <summary>Effect ids in key order.</summary>
        public IReadOnlyList<string> Ids => ids;

        private List<string> StylesOf(string id)
        {
            if (styles.TryGetValue(id, out var list)) return list;
            var s = Suggest.Ids(id, ids);
            throw new FxNotFoundException(Suggest.NotFound("effect", id, ids), s);
        }

        public IReadOnlyList<string> Styles(string id) => StylesOf(id);

        /// <summary>The FXIR text of an effect (style null: as <see cref="Get"/> picks it); what a baked prefab keeps to replay.</summary>
        public string Json(string id, string style = null)
        {
            var list = StylesOf(id);
            if (style == null) style = list.Contains("toon") ? "toon" : list[0];
            else if (!list.Contains(style))
                throw new FxNotFoundException(Suggest.NotFound("style", style, list), Suggest.Ids(style, list));
            return loadJson(id + "/" + style);
        }

        /// <summary>style null: "toon" when the effect has it, else its first style.</summary>
        public FxirEffect Get(string id, string style = null)
        {
            var list = StylesOf(id);
            if (style == null) style = list.Contains("toon") ? "toon" : list[0];
            else if (!list.Contains(style))
                throw new FxNotFoundException(Suggest.NotFound("style", style, list), Suggest.Ids(style, list));
            var key = id + "/" + style;
            if (!cache.TryGetValue(key, out var fx)) cache[key] = fx = FxirParser.Parse(loadJson(key));
            return fx;
        }
    }
}
