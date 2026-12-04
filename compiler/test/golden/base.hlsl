// base
#if !defined(_TFX_FLIPBOOK)
{
    float4 t0 = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv);
    float3 n_rgb = (rgb * t0.rgb);
    float n_alpha = (alpha * t0.a);
    rgb = n_rgb;
    alpha = n_alpha;
}
#endif
