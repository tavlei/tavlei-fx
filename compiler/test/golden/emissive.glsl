#ifdef _TFX_EMISSIVE
  {
    vec3 rgb_ = (rgb * _TfxEmissiveIntensity);
    rgb = rgb_;
  }
#endif
