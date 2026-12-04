// emissive
if (kw.has('_TFX_EMISSIVE')) {
  s = { ...s, rgb: mul(s.rgb, params._TfxEmissiveIntensity) };
}
