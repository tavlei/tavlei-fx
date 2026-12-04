#ifdef _TFX_DISSOLVE
  {
    float t0 = mix(_TfxDissolveFrom, _TfxDissolveTo, inp.age);
    vec3 rgb_ = mix(rgb, _TfxDissolveEdgeColor.rgb, (1.0 - smoothstep(t0, (t0 + max(_TfxDissolveEdge, 0.00001)), mask)));
    float alpha_ = (alpha * step(t0, mask));
    rgb = rgb_; alpha = alpha_;
  }
#endif
