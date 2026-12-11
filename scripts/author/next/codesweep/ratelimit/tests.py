def mk(capacity=5, rate=1.0, limit=5, win=10.0, **kw):
    return limiter.RateLimiter(limiter.Policy(capacity, rate, limit, win, **kw))


def test_bucket_refills_continuously():
    b = bucket.TokenBucket(10, 2, now=0, tokens=0)
    assert b.available(1.5) == 3.0
    assert b.available(100) == 10.0


def test_bucket_drains_after_long_idle():
    b = bucket.TokenBucket(5, 1, now=0)
    assert [b.take(100) for _ in range(6)] == [True] * 5 + [False]
    assert not b.take(100.5)
    assert b.take(101.0)


def test_bucket_partial_refill_survives_denied_take():
    b = bucket.TokenBucket(4, 1, now=0, tokens=0)
    assert not b.take(0.5, cost=2)
    assert not b.take(1.0, cost=2)
    assert b.take(2.0, cost=2)


def test_bucket_wait_time_and_clock_going_back():
    b = bucket.TokenBucket(4, 2, now=10, tokens=0)
    assert abs(b.wait_time(10, cost=3) - 1.5) < 1e-9
    assert b.available(5) == 0.0
    assert abs(b.available(11) - 2.0) < 1e-9


def test_window_expires_at_exact_age():
    w = window.SlidingWindow(2, 10)
    assert w.allow(0) and w.allow(5)
    assert not w.allow(9.99)
    assert w.allow(10)
    assert w.used(10) == 2


def test_window_refusals_leave_no_trace():
    w = window.SlidingWindow(3, 10)
    for t in (0, 1, 2):
        assert w.allow(t)
    for t in range(3, 10):
        assert not w.allow(t)
    assert len(w) == 3
    assert w.allow(10.5)
    assert w.used(10.5) == 3


def test_window_retry_after_is_earliest_fit():
    w = window.SlidingWindow(4, 10)
    w.allow(0, 1)
    w.allow(2, 2)
    w.allow(3, 1)
    assert w.retry_after(4, 1) == 6
    assert w.retry_after(4, 3) == 8
    assert w.retry_after(4, 4) == 9
    assert w.retry_after(100, 4) == 0.0


def test_limiter_refusal_charges_neither_tier():
    rl = mk(capacity=4, rate=0.01, limit=2, win=100)
    assert rl.check("k", 0) and rl.check("k", 0)
    for t in (1, 2, 3):
        d = rl.check("k", t)
        assert not d and d.reason == "window"
    d = rl.check("k", 101, cost=2)
    assert d.allowed and d.reason == "ok"


def test_limiter_retry_after_names_the_binding_tier():
    rl = mk(capacity=3, rate=0.5, limit=10, win=100)
    for _ in range(3):
        assert rl.check("k", 0)
    d = rl.check("k", 0)
    assert (d.allowed, d.reason) == (False, "burst")
    assert abs(d.retry_after - 2.0) < 1e-9
    assert rl.check("k", 2.0)


def test_limiter_keys_are_independent_and_overrides_apply():
    rl = limiter.RateLimiter(limiter.Policy(1, 0.1, 5, 10), {"vip": limiter.Policy(3, 0.1, 5, 10)})
    assert rl.check("a", 0) and not rl.check("a", 0)
    assert rl.check("b", 0)
    assert [bool(rl.check("vip", 0)) for _ in range(4)] == [True, True, True, False]


def test_ban_after_streak_and_reset_on_success():
    rl = mk(capacity=1, rate=1.0, limit=100, ban_after=3, ban_seconds=30)
    assert rl.check("k", 0)
    assert not rl.check("k", 0.1) and not rl.check("k", 0.2)
    assert rl.check("k", 1.5)
    assert not rl.check("k", 1.6) and not rl.check("k", 1.7)
    d = rl.check("k", 1.8)
    assert (d.reason, d.retry_after) == ("banned", 30)
    d = rl.check("k", 10)
    assert d.reason == "banned" and abs(d.retry_after - 21.8) < 1e-9
    assert rl.check("k", 40)


def test_sweep_keeps_active_and_banned_entries():
    rl = mk(capacity=2, rate=1.0, limit=2, win=5, ban_after=2, ban_seconds=50)
    rl.check("idle", 0)
    rl.check("busy", 0)
    rl.check("busy", 0)
    rl.check("busy", 0)
    rl.check("busy", 0)
    assert rl.sweep(10) == 1
    assert rl.keys() == ["busy"]
