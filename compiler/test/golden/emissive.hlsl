// emissive
#if defined(_TFX_EMISSIVE)
{
    float3 n_rgb = (rgb * _TfxEmissiveIntensity);
    rgb = n_rgb;
}
#endif
