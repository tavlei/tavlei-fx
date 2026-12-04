// refraction
if (kw.has('_TFX_REFRACTION')) {
  const t0 = add(mul(s.uv, params._TfxRefractionScale), mul(inp.time, params._TfxRefractionScroll.xy));
  const t1 = tfxValueNoise(t0, float(1.0), float(2.0));
  const t2 = tfxValueNoise(t0, float(1.0), float(3.0));
  const t3 = params._BaseMap.sample(s.uv);
  const t4 = params.tfxScene(add(inp.screenUv, mul(add(add(mul(mul(sub(vec2(t1, t2), float(0.5)), float(2.0)), params._TfxRefractionSource.x), mul(mul(sub(s.uv, float(0.5)), float(2.0)), params._TfxRefractionSource.y)), mul(sub(mul(t3.xy, float(2.0)), float(1.0)), params._TfxRefractionSource.z)), mul(params._TfxRefractionStrength, s.alpha))));
  s = { ...s, rgb: mul(t4.rgb, s.rgb) };
}
