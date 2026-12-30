#ifdef _TFX_DISSOLVE
  {
    float t0 = mix(_TfxDissolveFrom, _TfxDissolveTo, inp.age);
    float t1 = (mask * clamp((alpha / max(inp.color.a, 0.0001)), 0.0, 1.0));
    vec3 rgb_ = mix(rgb, _TfxDissolveEdgeColor.rgb, (1.0 - smoothstep(t0, (t0 + max(_TfxDissolveEdge, 0.00001)), t1)));
    float alpha_ = (alpha * step(t0, t1));
    rgb = rgb_; alpha = alpha_;
  }
#endif
