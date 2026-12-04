// soft
#if defined(_TFX_SOFT)
{
    float n_alpha = (alpha * saturate((i_depthFade / _TfxSoftDistance)));
    alpha = n_alpha;
}
#endif
