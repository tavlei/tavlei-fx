// soft
if (kw.has('_TFX_SOFT')) {
  s = { ...s, alpha: mul(s.alpha, saturate(div(inp.depthFade, params._TfxSoftDistance))) };
}
