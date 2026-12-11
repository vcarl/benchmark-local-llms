def mk(**kw):
    return scheduler.Scheduler(**kw)


def pol(attempts=3, base=1.0, factor=2.0, cap=60.0):
    return retry.RetryPolicy(attempts, base, factor, cap)


def test_priority_then_submission_order():
    s = mk()
    s.submit("low", 0, priority=1)
    s.submit("hi1", 0, priority=5)
    s.submit("hi2", 0, priority=5)
    assert [s.pop(0) for _ in range(4)] == ["hi1", "hi2", "low", None]


def test_dependencies_gate_runnability():
    s = mk()
    s.submit("a", 0)
    s.submit("b", 0, priority=9, deps=["a"])
    assert s.pop(0) == "a"
    assert s.pop(0) is None
    s.finish("a", True, 1)
    assert s.pop(1) == "b"


def test_not_before_and_ready_at():
    s = mk()
    s.submit("a", 2, not_before=10)
    assert s.ready_at("a") == 10
    assert s.pop(9.9) is None
    assert s.next_event(3) == 10
    assert s.pop(10) == "a"


def test_backoff_delays_grow_and_cap():
    p = pol(attempts=6, base=2.0, factor=2.0, cap=10.0)
    assert p.schedule() == [2.0, 4.0, 8.0, 10.0, 10.0]
    assert p.next_delay(6) is None
    assert p.worst_case_wait() == 34.0
    q = pol(attempts=4, base=1.0, factor=3.0, cap=100.0)
    assert q.schedule() == [1.0, 3.0, 9.0]


def test_retry_then_permanent_failure():
    s = mk()
    s.submit("a", 0, policy=pol(3, base=1.0, factor=2.0))
    t = 0
    seen = []
    while True:
        t = s.next_event(t)
        assert s.pop(t) == "a"
        s.finish("a", False, t)
        seen.append((t, s.status("a")))
        if s.status("a") == "failed":
            break
    assert seen == [(0, "pending"), (1, "pending"), (3, "failed")]
    assert s.failures("a") == 3
    assert s.finished()


def test_failure_blocks_whole_chain_and_siblings_survive():
    s = mk()
    s.submit("fetch", 0)
    s.submit("parse", 0, deps=["fetch"])
    s.submit("report", 0, deps=["parse"])
    s.submit("audit", 0, deps=["report"])
    s.submit("other", 0)
    assert s.pop(0) == "fetch"
    s.finish("fetch", False, 1)
    assert [s.status(t) for t in ("parse", "report", "audit", "other")] == ["blocked", "blocked", "blocked", "pending"]
    assert not s.finished()
    assert s.pop(1) == "other"
    s.finish("other", True, 2)
    assert s.finished()
    assert s.counts() == {"failed": 1, "blocked": 3, "done": 1}


def test_diamond_blocks_once_and_cancel_propagates():
    s = mk()
    s.submit("a", 0)
    s.submit("b", 0, deps=["a"])
    s.submit("c", 0, deps=["a"])
    s.submit("d", 0, deps=["b", "c"])
    s.cancel("b", 0)
    assert [s.status(t) for t in "abcd"] == ["pending", "cancelled", "pending", "blocked"]
    assert s.pop(0) == "a"
    s.finish("a", True, 1)
    assert s.pop(1) == "c"
    s.finish("c", True, 2)
    assert s.finished()


def test_submit_under_a_dead_dependency_is_blocked():
    s = mk()
    s.submit("a", 0)
    s.pop(0)
    s.finish("a", False, 1)
    s.submit("late", 2, deps=["a"])
    assert s.status("late") == "blocked"


def test_equal_priority_prefers_longest_eligible():
    s = mk()
    s.submit("a", 0, policy=pol(2, base=5.0))
    s.pop(0)
    s.finish("a", False, 1)
    s.submit("b", 2)
    s.submit("c", 3)
    assert [s.pop(6), s.pop(6), s.pop(6)] == ["b", "c", "a"]


def test_priority_still_beats_waiting_time():
    s = mk()
    s.submit("old", 0, priority=0)
    s.submit("new", 100, priority=1)
    assert s.pop(100) == "new"


def test_concurrency_limit_and_slot_release_on_retry():
    s = mk(max_running=1)
    s.submit("a", 0, policy=pol(2, base=1.0))
    s.submit("b", 0)
    assert s.pop(0) == "a"
    assert s.pop(0) is None
    s.finish("a", False, 1)
    assert s.running() == []
    assert s.pop(1) == "b"
    s.finish("b", True, 2)
    assert s.pop(2) == "a"
    s.finish("a", True, 3)
    assert s.finished()


def test_finish_requires_running_and_cancel_rejects_running():
    s = mk()
    s.submit("a", 0)
    try:
        s.finish("a", True, 0)
        raise AssertionError("finish of a pending task accepted")
    except ValueError:
        pass
    s.pop(0)
    try:
        s.cancel("a", 1)
        raise AssertionError("cancel of a running task accepted")
    except ValueError:
        pass
