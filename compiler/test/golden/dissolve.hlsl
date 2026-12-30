// dissolve
#if defined(_TFX_DISSOLVE)
{
    float t0 = lerp(_TfxDissolveFrom, _TfxDissolveTo, i_age);
    float t1 = (mask * saturate((alpha / max(i_color.a, 0.0001))));
    float3 n_rgb = lerp(rgb, _TfxDissolveEdgeColor.rgb, (1.0 - smoothstep(t0, (t0 + max(_TfxDissolveEdge, 0.00001)), t1)));
    float n_alpha = (alpha * step(t0, t1));
    rgb = n_rgb;
    alpha = n_alpha;
}
#endif
