// ramp
#if defined(_TFX_RAMP)
{
    float4 t0 = SAMPLE_TEXTURE2D(_TfxRampTex, sampler_TfxRampTex, float2(dot(float3(mask, alpha, dot(rgb, float3(0.2126, 0.7152, 0.0722))), _TfxRampInput.xyz), 0.5));
    float3 n_rgb = t0.rgb;
    rgb = n_rgb;
}
#endif
