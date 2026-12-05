import ram_guard


def test_fires_below_threshold():
    assert ram_guard.should_fire(10.0, 15.0)


def test_quiet_above_threshold():
    assert not ram_guard.should_fire(20.0, 15.0)


def test_free_ram_is_plausible():
    assert 0.5 < ram_guard.free_ram_gb() < 4096
