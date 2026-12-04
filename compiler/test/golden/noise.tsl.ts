// noise
if (kw.has('_TFX_NOISE')) {
  const t0 = tfxValueNoise(add(mul(s.uv, params._TfxNoiseScale), mul(inp.time, params._TfxNoiseScroll.xy)), params._TfxNoiseOctaves, params._TfxNoiseSeed);
  s = { ...s, mask: t0 };
}
