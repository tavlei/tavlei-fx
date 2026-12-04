// base_flipbook
#if defined(_TFX_FLIPBOOK)
{
    float4 t0 = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv);
    float4 t1 = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv2);
    float4 t2 = lerp(t0, t1, (i_frameBlend * _TfxFlipbookBlend));
    float3 n_rgb = (rgb * t2.rgb);
    float n_alpha = (alpha * t2.a);
    rgb = n_rgb;
    alpha = n_alpha;
}
#endif
