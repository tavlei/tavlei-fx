// dissolve
#if defined(_TFX_DISSOLVE)
{
    float t0 = lerp(_TfxDissolveFrom, _TfxDissolveTo, i_age);
    float3 n_rgb = lerp(rgb, _TfxDissolveEdgeColor.rgb, (1.0 - smoothstep(t0, (t0 + max(_TfxDissolveEdge, 0.00001)), mask)));
    float n_alpha = (alpha * step(t0, mask));
    rgb = n_rgb;
    alpha = n_alpha;
}
#endif
