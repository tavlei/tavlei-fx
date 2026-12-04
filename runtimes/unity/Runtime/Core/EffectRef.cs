namespace Tavlei.Fx.Core
{
    /// <summary>"role/variant" or the short form "role/variant:element".</summary>
    public readonly struct EffectRef
    {
        public readonly string Id, Element;

        public EffectRef(string id, string element)
        {
            Id = id;
            Element = element;
        }

        public static EffectRef Parse(string idOrShort)
        {
            var i = idOrShort.IndexOf(':');
            return i < 0 ? new EffectRef(idOrShort, null) : new EffectRef(idOrShort.Substring(0, i), idOrShort.Substring(i + 1));
        }
    }
}
