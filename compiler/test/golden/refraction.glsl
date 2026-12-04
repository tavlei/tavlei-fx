#ifdef _TFX_REFRACTION
  {
    vec2 t0 = ((uv * _TfxRefractionScale) + (_TfxTime * _TfxRefractionScroll.xy));
    float t1 = tfxFbm(t0, 1.0, 2.0);
    float t2 = tfxFbm(t0, 1.0, 3.0);
    vec4 t3 = texture(_BaseMap, uv);
    vec4 t4 = tfxSampleScene((inp.screenUv + ((((((vec2(t1, t2) - 0.5) * 2.0) * _TfxRefractionSource.x) + (((uv - 0.5) * 2.0) * _TfxRefractionSource.y)) + (((t3.xy * 2.0) - 1.0) * _TfxRefractionSource.z)) * (_TfxRefractionStrength * alpha))));
    vec3 rgb_ = (t4.rgb * rgb);
    rgb = rgb_;
  }
#endif
