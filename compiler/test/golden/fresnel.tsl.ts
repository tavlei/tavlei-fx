// fresnel
if (kw.has('_TFX_FRESNEL')) {
  s = { ...s, alpha: mul(s.alpha, add(params._TfxFresnelBias, mul(sub(float(1.0), params._TfxFresnelBias), pow(saturate(sub(float(1.0), inp.ndotv)), params._TfxFresnelPower)))) };
}
