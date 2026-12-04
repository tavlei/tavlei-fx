#ifdef _TFX_RAMP
  {
    vec4 t0 = texture(_TfxRampTex, vec2(dot(vec3(mask, alpha, dot(rgb, vec3(0.2126, 0.7152, 0.0722))), _TfxRampInput.xyz), 0.5));
    vec3 rgb_ = t0.rgb;
    rgb = rgb_;
  }
#endif
