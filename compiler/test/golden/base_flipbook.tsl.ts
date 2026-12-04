// base_flipbook
if (kw.has('_TFX_FLIPBOOK')) {
  const t0 = params._BaseMap.sample(s.uv);
  const t1 = params._BaseMap.sample(s.uv2);
  const t2 = mix(t0, t1, mul(inp.frameBlend, params._TfxFlipbookBlend));
  s = { ...s, rgb: mul(s.rgb, t2.rgb), alpha: mul(s.alpha, t2.a) };
}
