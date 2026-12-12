import importlib, os, re, sys, tempfile
files = {"backoff.py":"\"\"\"Retry delays.\"\"\"\n\n\nclass Backoff:\n    def __init__(self, base=1.0, factor=2.0, cap=60.0):\n        if base < 0 or factor < 1 or cap < base:\n            raise ValueError(\"need base >= 0, factor >= 1, cap >= base\")\n        self.base = base\n        self.factor = factor\n        self.cap = cap\n\n    def delay(self, attempts):\n        \"\"\"Seconds to wait after `attempts` failed attempts (attempts >= 1).\"\"\"\n        if attempts < 1:\n            raise ValueError(\"attempts must be at least 1\")\n        return min(self.cap, self.base) * self.factor ** (attempts - 1)\n\n    def schedule(self, n):\n        \"\"\"The first `n` delays, for display.\"\"\"\n        return [self.delay(i) for i in range(1, n + 1)]\n\n    def total(self, n):\n        \"\"\"Total wait over `n` failures.\"\"\"\n        return sum(self.schedule(n))\n\n    def __call__(self, attempts):\n        return self.delay(attempts)\n\n\ndef constant(seconds):\n    \"\"\"A backoff that always waits the same time.\"\"\"\n    return Backoff(seconds, 1.0, seconds)\n\n\nclass Linear:\n    \"\"\"Delay grows by `step` per attempt: step * attempts, capped.\"\"\"\n\n    def __init__(self, step=1.0, cap=60.0):\n        if step < 0 or cap < step:\n            raise ValueError(\"need step >= 0, cap >= step\")\n        self.step = step\n        self.cap = cap\n\n    def delay(self, attempts):\n        if attempts < 1:\n            raise ValueError(\"attempts must be at least 1\")\n        return min(self.cap, self.step * attempts)\n\n    def schedule(self, n):\n        return [self.delay(i) for i in range(1, n + 1)]\n\n    def __call__(self, attempts):\n        return self.delay(attempts)\n\n\ndef from_name(name, *args):\n    \"\"\"Build a policy from a short name: 'exponential', 'linear' or 'constant'.\"\"\"\n    makers = {\"exponential\": Backoff, \"linear\": Linear, \"constant\": constant}\n    if name not in makers:\n        raise ValueError(\"unknown backoff %r\" % name)\n    return makers[name](*args)","jobq.py":"\"\"\"In-memory job queue with visibility timeouts, retries and a dead-letter list.\"\"\"\n\nfrom backoff import Backoff\nfrom message import Message\n\n\nclass Queue:\n    def __init__(self, visibility_timeout=30.0, max_attempts=3, backoff=None):\n        if visibility_timeout <= 0:\n            raise ValueError(\"visibility_timeout must be positive\")\n        if max_attempts < 1:\n            raise ValueError(\"max_attempts must be at least 1\")\n        self.visibility_timeout = visibility_timeout\n        self.max_attempts = max_attempts\n        self.backoff = backoff or Backoff()\n        self._msgs = {}\n        self._dead = []\n        self._seq = 0\n\n    # ---- producing -----------------------------------------------------\n    def send(self, body, now, delay=0.0, priority=0):\n        if delay < 0:\n            raise ValueError(\"delay must not be negative\")\n        self._seq += 1\n        mid = \"m%d\" % self._seq\n        self._msgs[mid] = Message(mid, self._seq, body, priority, now, now + delay)\n        return mid\n\n    # ---- consuming -----------------------------------------------------\n    def _reap(self, now):\n        \"\"\"Handle deliveries whose visibility timeout has run out.\"\"\"\n        for msg in sorted(self._msgs.values(), key=lambda m: m.seq):\n            if msg.in_flight and msg.visible_at <= now:\n                if msg.attempts >= self.max_attempts:\n                    self._bury(msg, \"expired\")\n                else:\n                    msg.release(msg.visible_at)\n\n    def _bury(self, msg, reason):\n        del self._msgs[msg.id]\n        msg.in_flight = False\n        self._dead.append((msg, reason))\n\n    def receive(self, now, max_messages=1):\n        self._reap(now)\n        ready = [m for m in self._msgs.values() if not m.in_flight and m.visible_at <= now]\n        ready.sort(key=lambda m: m.order_key())\n        out = []\n        for msg in ready[:max_messages]:\n            msg.lease(now, self.visibility_timeout)\n            out.append(msg.snapshot())\n        return out\n\n    def _held(self, receipt, now):\n        \"\"\"The message currently leased under `receipt`, or None.\"\"\"\n        self._reap(now)\n        mid = receipt.partition(\"#\")[0]\n        msg = self._msgs.get(mid)\n        if msg is None or not msg.in_flight:\n            return None\n        return msg\n\n    def ack(self, receipt, now):\n        msg = self._held(receipt, now)\n        if msg is None:\n            return False\n        del self._msgs[msg.id]\n        return True\n\n    def nack(self, receipt, now, delay=None):\n        msg = self._held(receipt, now)\n        if msg is None:\n            return False\n        if msg.attempts >= self.max_attempts:\n            self._bury(msg, \"rejected\")\n            return True\n        wait = self.backoff(msg.attempts) if delay is None else delay\n        msg.release(now + wait)\n        return True\n\n    def extend(self, receipt, now, seconds):\n        msg = self._held(receipt, now)\n        if msg is None:\n            return False\n        msg.visible_at = now + seconds\n        return True\n\n    # ---- inspection ----------------------------------------------------\n    def stats(self, now):\n        self._reap(now)\n        counts = {\"ready\": 0, \"delayed\": 0, \"in_flight\": 0, \"dead\": len(self._dead)}\n        for msg in self._msgs.values():\n            if msg.in_flight:\n                counts[\"in_flight\"] += 1\n            elif msg.visible_at <= now:\n                counts[\"ready\"] += 1\n            else:\n                counts[\"delayed\"] += 1\n        return counts\n\n    def peek(self, now):\n        \"\"\"The message `receive(now)` would hand out next, without leasing it.\"\"\"\n        self._reap(now)\n        ready = [m for m in self._msgs.values() if m.is_ready(now)]\n        if not ready:\n            return None\n        return min(ready, key=lambda m: m.order_key()).snapshot()\n\n    def set_priority(self, mid, priority):\n        \"\"\"Change the priority of a message that is not currently leased.\"\"\"\n        msg = self._msgs.get(mid)\n        if msg is None or msg.in_flight:\n            return False\n        msg.priority = priority\n        return True\n\n    def oldest_age(self, now):\n        \"\"\"Age in seconds of the oldest message still in the queue (0.0 when empty).\"\"\"\n        ages = [m.age(now) for m in self._msgs.values()]\n        return max(ages) if ages else 0.0\n\n    def ids(self):\n        return sorted(self._msgs, key=lambda i: self._msgs[i].seq)\n\n    def dead_letters(self):\n        return [(m.snapshot(), reason) for m, reason in self._dead]\n\n    def requeue_dead(self, now):\n        \"\"\"Give every dead letter a fresh start; return how many moved.\"\"\"\n        moved = len(self._dead)\n        for msg, _ in self._dead:\n            msg.attempts = 0\n            msg.receipt = None\n            msg.release(now)\n            self._msgs[msg.id] = msg\n        self._dead = []\n        return moved\n\n    def purge(self):\n        n = len(self._msgs)\n        self._msgs.clear()\n        return n\n\n    def __len__(self):\n        return len(self._msgs)","message.py":"\"\"\"Message record stored by the queue.\"\"\"\n\nimport copy\n\n\nclass Message:\n    def __init__(self, id, seq, body, priority, sent_at, visible_at):\n        self.id = id\n        self.seq = seq\n        self.body = copy.deepcopy(body)\n        self.priority = priority\n        self.sent_at = sent_at\n        self.visible_at = visible_at\n        self.attempts = 0\n        self.receipt = None\n        self.in_flight = False\n\n    def snapshot(self):\n        \"\"\"A detached copy that is safe to hand to callers.\"\"\"\n        clone = Message(self.id, self.seq, None, self.priority, self.sent_at, self.visible_at)\n        clone.body = self.body\n        clone.attempts = self.attempts\n        clone.receipt = self.receipt\n        clone.in_flight = self.in_flight\n        return clone\n\n    def order_key(self):\n        \"\"\"Delivery order: priority first, then readiness time, then send order.\"\"\"\n        return (-self.priority, self.visible_at, self.seq)\n\n    def lease(self, now, timeout):\n        \"\"\"Start a new delivery and return its receipt.\"\"\"\n        self.attempts += 1\n        self.in_flight = True\n        self.visible_at = now + timeout\n        self.receipt = \"%s#%d\" % (self.id, self.attempts)\n        return self.receipt\n\n    def release(self, visible_at):\n        \"\"\"End the current delivery; the message is ready again from `visible_at`.\"\"\"\n        self.in_flight = False\n        self.visible_at = visible_at\n\n    def age(self, now):\n        \"\"\"Seconds since the message was sent.\"\"\"\n        return max(0.0, now - self.sent_at)\n\n    def is_ready(self, now):\n        return not self.in_flight and self.visible_at <= now\n\n    def to_dict(self):\n        return {\n            \"id\": self.id,\n            \"body\": copy.deepcopy(self.body),\n            \"priority\": self.priority,\n            \"attempts\": self.attempts,\n            \"visible_at\": self.visible_at,\n        }\n\n    def __repr__(self):\n        return \"Message(%s, attempts=%d, in_flight=%s)\" % (self.id, self.attempts, self.in_flight)"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
backoff = importlib.import_module("backoff")
jobq = importlib.import_module("jobq")
message = importlib.import_module("message")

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

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
