// noise
#if defined(_TFX_NOISE)
{
    float t0 = tfxValueNoise(((uv * _TfxNoiseScale) + (i_time * _TfxNoiseScroll.xy)), _TfxNoiseOctaves, _TfxNoiseSeed);
    float n_mask = t0;
    mask = n_mask;
}
#endif
