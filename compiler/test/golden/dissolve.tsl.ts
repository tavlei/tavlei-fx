// dissolve
if (kw.has('_TFX_DISSOLVE')) {
  const t0 = mix(params._TfxDissolveFrom, params._TfxDissolveTo, inp.age);
  const t1 = mul(s.mask, saturate(div(s.alpha, max(inp.color.a, float(0.0001)))));
  s = { ...s, rgb: mix(s.rgb, params._TfxDissolveEdgeColor.rgb, sub(float(1.0), smoothstep(t0, add(t0, max(params._TfxDissolveEdge, float(0.00001))), t1))), alpha: mul(s.alpha, step(t0, t1)) };
}
