// ramp
if (kw.has('_TFX_RAMP')) {
  const t0 = params._TfxRampTex.sample(vec2(dot(vec3(s.mask, s.alpha, dot(s.rgb, vec3(0.2126, 0.7152, 0.0722))), params._TfxRampInput.xyz), float(0.5)));
  s = { ...s, rgb: t0.rgb };
}
