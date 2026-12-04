// distortion
if (kw.has('_TFX_DISTORTION')) {
  const t0 = add(mul(s.uv, params._TfxDistortionScale), mul(inp.time, params._TfxDistortionScroll.xy));
  const t1 = tfxValueNoise(t0, float(1.0), float(0.0));
  const t2 = tfxValueNoise(t0, float(1.0), float(1.0));
  const t3 = mul(sub(vec2(t1, t2), float(0.5)), params._TfxDistortionStrength);
  s = { ...s, uv: add(s.uv, t3), uv2: add(s.uv2, t3) };
}
