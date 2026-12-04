namespace Tavlei.Fx.Core
{
    /// <summary>The line "Copy code" puts on the clipboard: the right <c>Fx</c> call for the effect's lifecycle.</summary>
    public static class CopyCode
    {
        /// <summary>one_shot → <c>Fx.Play</c>, loop → <c>Fx.Loop</c>, compound → <c>Fx.Status</c> (3 s is a guess placeholder).
        /// Element and style are written only when they differ from the defaults (the effect's own element, <paramref name="defaultStyle"/> = the registry default for the id).</summary>
        public static string For(string id, string lifecycle, string element, string style, string defaultElement, string defaultStyle = "toon")
        {
            var extra = "";
            if (element != null && element != defaultElement) extra += ", element: \"" + element + "\"";
            if (style != null && style != defaultStyle) extra += ", style: \"" + style + "\"";
            switch (lifecycle)
            {
                case "one_shot": return "Fx.Play(\"" + id + "\", from: from, to: to" + extra + ");";
                case "loop": return "var loop = Fx.Loop(\"" + id + "\", transform" + extra + "); // loop.Stop() ends it";
                case "compound": return "Fx.Status(target, \"" + id + "\", seconds: 3f" + extra + ");";
                default:
                    throw new FxirException("lifecycle", "unknown lifecycle \"" + lifecycle + "\", expected one_shot | loop | compound");
            }
        }

        public static string For(FxirEffect fx, string element, string style, string defaultStyle = "toon") =>
            For(fx.Id, fx.Lifecycle, element, style, fx.DefaultElement, defaultStyle);
    }
}
