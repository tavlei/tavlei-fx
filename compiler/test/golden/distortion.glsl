#ifdef _TFX_DISTORTION
  {
    vec2 t0 = ((uv * _TfxDistortionScale) + (_TfxTime * _TfxDistortionScroll.xy));
    float t1 = tfxFbm(t0, 1.0, 0.0);
    float t2 = tfxFbm(t0, 1.0, 1.0);
    vec2 t3 = ((vec2(t1, t2) - 0.5) * _TfxDistortionStrength);
    vec2 uv_ = (uv + t3);
    vec2 uv2_ = (uv2 + t3);
    uv = uv_; uv2 = uv2_;
  }
#endif
