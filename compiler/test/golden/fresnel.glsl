#ifdef _TFX_FRESNEL
  {
    float alpha_ = (alpha * (_TfxFresnelBias + ((1.0 - _TfxFresnelBias) * pow(clamp((1.0 - inp.ndotv), 0.0, 1.0), _TfxFresnelPower))));
    alpha = alpha_;
  }
#endif
