#ifdef _TFX_FLIPBOOK
  {
    vec4 t0 = texture(_BaseMap, uv);
    vec4 t1 = texture(_BaseMap, uv2);
    vec4 t2 = mix(t0, t1, (inp.frameBlend * _TfxFlipbookBlend));
    vec3 rgb_ = (rgb * t2.rgb);
    float alpha_ = (alpha * t2.a);
    rgb = rgb_; alpha = alpha_;
  }
#endif
