#ifdef _TFX_NOISE
  {
    float t0 = tfxFbm(((uv * _TfxNoiseScale) + (_TfxTime * _TfxNoiseScroll.xy)), _TfxNoiseOctaves, _TfxNoiseSeed);
    float mask_ = t0;
    mask = mask_;
  }
#endif
