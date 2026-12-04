// fresnel
#if defined(_TFX_FRESNEL)
{
    float n_alpha = (alpha * (_TfxFresnelBias + ((1.0 - _TfxFresnelBias) * pow(saturate((1.0 - i_ndotv)), _TfxFresnelPower))));
    alpha = n_alpha;
}
#endif
