def test_delivery_order():
    q = jobq.Queue()
    q.send("late", 0, delay=10)
    q.send("early", 1)
    q.send("low", 1)
    q.send("hi", 2, priority=5)
    assert q.peek(20).body == "hi"
    assert [m.body for m in q.receive(20, 10)] == ["hi", "early", "low", "late"]
    assert q.peek(20) is None


def test_delay_and_visibility_timeout():
    q = jobq.Queue(visibility_timeout=10)
    q.send("a", 0, delay=5)
    assert q.receive(4.9) == []
    m = q.receive(5)[0]
    assert m.attempts == 1 and m.receipt == "m1#1"
    assert q.receive(14.9) == []
    again = q.receive(15)[0]
    assert again.attempts == 2 and again.receipt == "m1#2"


def test_ack_deletes_and_is_final():
    q = jobq.Queue()
    q.send("a", 0)
    m = q.receive(0)[0]
    assert q.ack(m.receipt, 1) is True
    assert q.ack(m.receipt, 1) is False
    assert q.receive(1000) == [] and len(q) == 0


def test_stale_and_expired_receipts_are_refused():
    q = jobq.Queue(visibility_timeout=10)
    q.send("x", 0)
    a = q.receive(0)[0]
    assert q.ack(a.receipt, 10) is False
    b = q.receive(11)[0]
    assert q.ack(a.receipt, 12) is False and q.nack(a.receipt, 12) is False and q.extend(a.receipt, 12, 99) is False
    assert q.stats(12)["in_flight"] == 1
    assert q.ack(b.receipt, 13) is True
    assert q.ack("nope", 13) is False and q.ack("m9#1", 13) is False


def test_extend_pushes_the_timeout():
    q = jobq.Queue(visibility_timeout=10)
    q.send("x", 0)
    m = q.receive(0)[0]
    assert q.extend(m.receipt, 8, 10) is True
    assert q.receive(17) == []
    assert q.receive(18)[0].attempts == 2


def test_nack_uses_delay_or_backoff():
    q = jobq.Queue(backoff=backoff.Backoff(2, 3, 100), max_attempts=5)
    q.send("x", 0)
    m = q.receive(0)[0]
    assert q.nack(m.receipt, 0)
    assert q.receive(1.9) == [] and q.receive(2)[0].attempts == 2
    q2 = jobq.Queue(backoff=backoff.Backoff(2, 3, 100))
    q2.send("y", 0)
    m = q2.receive(0)[0]
    assert q2.nack(m.receipt, 0, delay=0.5)
    m = q2.receive(0.5)[0]
    assert q2.nack(m.receipt, 1.0)
    assert q2.receive(6.9) == [] and len(q2.receive(7.0)) == 1


def test_backoff_schedule_and_cap():
    b = backoff.Backoff(1, 2, 10)
    assert b.schedule(6) == [1, 2, 4, 8, 10, 10]
    assert b.delay(30) == 10 and b.total(4) == 15
    assert backoff.Backoff(5, 1, 5).delay(9) == 5 and backoff.constant(3).schedule(3) == [3, 3, 3]
    for bad in (lambda: b.delay(0), lambda: backoff.Backoff(2, 2, 1)):
        try:
            bad()
        except ValueError:
            pass
        else:
            raise AssertionError("expected ValueError")


def test_dead_letter_after_max_attempts():
    q = jobq.Queue(visibility_timeout=5, max_attempts=2, backoff=backoff.constant(0))
    q.send("rej", 0)
    q.send("exp", 0)
    first = q.receive(0, 2)
    assert [m.attempts for m in first] == [1, 1]
    for m in first:
        assert q.nack(m.receipt, 1)
    second = q.receive(1, 2)
    assert [m.attempts for m in second] == [2, 2]
    assert q.nack(second[0].receipt, 2) is True
    assert q.stats(3) == {"ready": 0, "delayed": 0, "in_flight": 1, "dead": 1}
    assert q.stats(6) == {"ready": 0, "delayed": 0, "in_flight": 0, "dead": 2}
    assert [(m.body, r) for m, r in q.dead_letters()] == [("rej", "rejected"), ("exp", "expired")]
    assert q.receive(100) == []


def test_requeue_dead_resets_attempts():
    q = jobq.Queue(visibility_timeout=5, max_attempts=1)
    q.send("x", 0)
    m = q.receive(0)[0]
    assert q.nack(m.receipt, 1)
    assert q.requeue_dead(2) == 1 and q.dead_letters() == []
    m = q.receive(2)[0]
    assert m.attempts == 1 and m.receipt == "m1#1"


def test_bodies_are_detached_both_ways():
    q = jobq.Queue()
    body = {"steps": ["a", "b"]}
    q.send(body, 0)
    body["steps"].append("producer")
    m = q.receive(0)[0]
    m.body["steps"].append("consumer")
    m.body["extra"] = 1
    assert q.nack(m.receipt, 0, delay=0)
    assert q.receive(0)[0].body == {"steps": ["a", "b"]}


def test_stats_and_purge():
    q = jobq.Queue(visibility_timeout=5)
    q.send("a", 0)
    q.send("b", 0, delay=10)
    q.send("c", 0)
    q.receive(1)
    assert q.stats(1) == {"ready": 1, "delayed": 1, "in_flight": 1, "dead": 0}
    assert q.stats(10) == {"ready": 3, "delayed": 0, "in_flight": 0, "dead": 0}
    assert q.purge() == 3 and len(q) == 0


def test_set_priority_oldest_age_and_ids():
    q = jobq.Queue()
    q.send("a", 0)
    q.send("b", 3)
    assert q.set_priority("m2", 9) and not q.set_priority("m7", 1)
    assert q.peek(5).body == "b" and q.ids() == ["m1", "m2"] and q.oldest_age(5) == 5
    m = q.receive(5)[0]
    assert not q.set_priority(m.id, 0)


def test_linear_and_from_name():
    assert backoff.Linear(2, 7).schedule(4) == [2, 4, 6, 7]
    assert backoff.from_name("constant", 4).delay(5) == 4
    assert backoff.from_name("exponential", 1, 2, 10).schedule(5) == [1, 2, 4, 8, 10]
