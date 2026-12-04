#ifdef _TFX_SOFT
  {
    float alpha_ = (alpha * clamp((inp.depthFade / _TfxSoftDistance), 0.0, 1.0));
    alpha = alpha_;
  }
#endif
