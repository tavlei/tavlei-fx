#ifndef _TFX_FLIPBOOK
  {
    vec4 t0 = texture(_BaseMap, uv);
    vec3 rgb_ = (rgb * t0.rgb);
    float alpha_ = (alpha * t0.a);
    rgb = rgb_; alpha = alpha_;
  }
#endif
