// refraction
#if defined(_TFX_REFRACTION)
{
    float2 t0 = ((uv * _TfxRefractionScale) + (i_time * _TfxRefractionScroll.xy));
    float t1 = tfxValueNoise(t0, 1.0, 2.0);
    float t2 = tfxValueNoise(t0, 1.0, 3.0);
    float4 t3 = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv);
    float4 t4 = float4(tfxSceneColor((i_screenUv + ((((((float2(t1, t2) - 0.5) * 2.0) * _TfxRefractionSource.x) + (((uv - 0.5) * 2.0) * _TfxRefractionSource.y)) + (((t3.xy * 2.0) - 1.0) * _TfxRefractionSource.z)) * (_TfxRefractionStrength * alpha))), afterTransparents), 1.0);
    float3 n_rgb = (t4.rgb * rgb);
    rgb = n_rgb;
}
#endif
