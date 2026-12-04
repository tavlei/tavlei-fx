// base
if (!kw.has('_TFX_FLIPBOOK')) {
  const t0 = params._BaseMap.sample(s.uv);
  s = { ...s, rgb: mul(s.rgb, t0.rgb), alpha: mul(s.alpha, t0.a) };
}
