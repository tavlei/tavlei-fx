// distortion
#if defined(_TFX_DISTORTION)
{
    float2 t0 = ((uv * _TfxDistortionScale) + (i_time * _TfxDistortionScroll.xy));
    float t1 = tfxValueNoise(t0, 1.0, 0.0);
    float t2 = tfxValueNoise(t0, 1.0, 1.0);
    float2 t3 = ((float2(t1, t2) - 0.5) * _TfxDistortionStrength);
    float2 n_uv = (uv + t3);
    float2 n_uv2 = (uv2 + t3);
    uv = n_uv;
    uv2 = n_uv2;
}
#endif
