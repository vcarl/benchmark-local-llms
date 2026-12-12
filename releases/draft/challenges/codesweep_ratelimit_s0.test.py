import importlib, os, re, sys, tempfile
files = {"bucket.py":"\"\"\"Token bucket with continuous (fractional) refill.\"\"\"\n\nimport math\n\n\nclass TokenBucket:\n    \"\"\"Holds up to `capacity` tokens and gains `rate` tokens per second.\"\"\"\n\n    def __init__(self, capacity, rate, now=0.0, tokens=None):\n        if capacity <= 0:\n            raise ValueError(\"capacity must be positive\")\n        if rate <= 0:\n            raise ValueError(\"rate must be positive\")\n        self.capacity = float(capacity)\n        self.rate = float(rate)\n        self.tokens = self.capacity if tokens is None else min(float(tokens), self.capacity)\n        self.updated = float(now)\n\n    def _refill(self, now):\n        \"\"\"Bring the balance up to `now`. Calls with an older `now` change nothing.\"\"\"\n        if now < self.updated:\n            return\n        elapsed = now - self.updated\n        self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)\n        if self.tokens < self.capacity:\n            self.updated = now\n\n    def available(self, now):\n        \"\"\"Tokens on hand at `now`.\"\"\"\n        self._refill(now)\n        return self.tokens\n\n    def can_take(self, now, cost=1):\n        \"\"\"True if `take(now, cost)` would succeed. Does not spend anything.\"\"\"\n        self._check_cost(cost)\n        return self.available(now) + 1e-9 >= cost\n\n    def take(self, now, cost=1):\n        \"\"\"Spend `cost` tokens if they are there; return whether it was spent.\"\"\"\n        self._check_cost(cost)\n        self._refill(now)\n        if self.tokens + 1e-9 < cost:\n            return False\n        self.tokens = max(0.0, self.tokens - cost)\n        return True\n\n    def wait_time(self, now, cost=1):\n        \"\"\"Seconds from `now` until `cost` tokens are on hand (0.0 if they already are).\"\"\"\n        self._check_cost(cost)\n        self._refill(now)\n        missing = cost - self.tokens\n        if missing <= 1e-9:\n            return 0.0\n        return missing / self.rate\n\n    def full_at(self, now):\n        \"\"\"Seconds from `now` until the bucket is back at capacity.\"\"\"\n        self._refill(now)\n        return (self.capacity - self.tokens) / self.rate\n\n    def _check_cost(self, cost):\n        if cost <= 0:\n            raise ValueError(\"cost must be positive\")\n        if cost > self.capacity:\n            raise ValueError(\"cost exceeds capacity\")\n\n    def snapshot(self):\n        \"\"\"Plain-dict copy of the state, for logging.\"\"\"\n        return {\n            \"capacity\": self.capacity,\n            \"rate\": self.rate,\n            \"tokens\": round(self.tokens, 6),\n            \"updated\": self.updated,\n        }\n\n    @classmethod\n    def from_snapshot(cls, snap):\n        return cls(snap[\"capacity\"], snap[\"rate\"], now=snap[\"updated\"], tokens=snap[\"tokens\"])\n\n    def idle_since(self, now):\n        \"\"\"True when the bucket is full, so forgetting it would lose nothing.\"\"\"\n        return math.isclose(self.available(now), self.capacity) or self.available(now) >= self.capacity","limiter.py":"\"\"\"Per-key rate limiter built from a token bucket and a sliding window.\"\"\"\n\nfrom bucket import TokenBucket\nfrom window import SlidingWindow\n\n\nclass Policy:\n    \"\"\"Limits applied to every key that uses the policy.\"\"\"\n\n    def __init__(self, capacity, rate, limit, window, ban_after=0, ban_seconds=0.0):\n        self.capacity = capacity\n        self.rate = rate\n        self.limit = limit\n        self.window = window\n        self.ban_after = ban_after  # 0 disables bans\n        self.ban_seconds = ban_seconds\n\n\nclass Decision:\n    def __init__(self, allowed, retry_after=0.0, reason=\"ok\", remaining=0.0):\n        self.allowed = allowed\n        self.retry_after = retry_after\n        self.reason = reason\n        self.remaining = remaining\n\n    def __bool__(self):\n        return self.allowed\n\n    def __repr__(self):\n        return \"Decision(%s, retry_after=%.3f, reason=%r)\" % (self.allowed, self.retry_after, self.reason)\n\n\nclass _Entry:\n    def __init__(self, policy, now):\n        self.bucket = TokenBucket(policy.capacity, policy.rate, now=now)\n        self.window = SlidingWindow(policy.limit, policy.window)\n        self.streak = 0\n        self.banned_until = None\n\n\nclass RateLimiter:\n    def __init__(self, default, overrides=None):\n        self.default = default\n        self.overrides = dict(overrides or {})\n        self._entries = {}\n        self.denied_total = 0\n        self.allowed_total = 0\n\n    def policy_for(self, key):\n        return self.overrides.get(key, self.default)\n\n    def _entry(self, key, now):\n        entry = self._entries.get(key)\n        if entry is None:\n            entry = _Entry(self.policy_for(key), now)\n            self._entries[key] = entry\n        return entry\n\n    def check(self, key, now, cost=1):\n        \"\"\"Try to admit one request of `cost` for `key` at `now`.\"\"\"\n        policy = self.policy_for(key)\n        entry = self._entry(key, now)\n        if entry.banned_until is not None:\n            if now < entry.banned_until:\n                self.denied_total += 1\n                return Decision(False, entry.banned_until - now, \"banned\")\n            entry.banned_until = None\n            entry.streak = 0\n        wait_bucket = entry.bucket.wait_time(now, cost)\n        if wait_bucket > 0:\n            return self._refuse(entry, policy, now, wait_bucket, 0.0)\n        entry.bucket.take(now, cost)\n        wait_window = entry.window.retry_after(now, cost)\n        if wait_window > 0:\n            return self._refuse(entry, policy, now, 0.0, wait_window)\n        entry.window.allow(now, cost)\n        entry.streak = 0\n        self.allowed_total += 1\n        remaining = min(entry.bucket.available(now), entry.window.remaining(now))\n        return Decision(True, 0.0, \"ok\", remaining)\n\n    def _refuse(self, entry, policy, now, wait_bucket, wait_window):\n        self.denied_total += 1\n        entry.streak += 1\n        if policy.ban_after and entry.streak >= policy.ban_after:\n            entry.banned_until = now + policy.ban_seconds\n            return Decision(False, policy.ban_seconds, \"banned\")\n        if wait_bucket >= wait_window:\n            return Decision(False, wait_bucket, \"burst\")\n        return Decision(False, wait_window, \"window\")\n\n    def remaining(self, key, now):\n        \"\"\"Cost `key` could still spend right now, without spending it.\"\"\"\n        entry = self._entries.get(key)\n        if entry is None:\n            policy = self.policy_for(key)\n            return min(policy.capacity, policy.limit)\n        return min(entry.bucket.available(now), entry.window.remaining(now))\n\n    def reset(self, key):\n        self._entries.pop(key, None)\n\n    def sweep(self, now):\n        \"\"\"Drop entries that carry no state; return how many were dropped.\"\"\"\n        dropped = 0\n        for key in list(self._entries):\n            entry = self._entries[key]\n            if entry.banned_until is not None and now < entry.banned_until:\n                continue\n            if entry.streak:\n                continue\n            if entry.bucket.idle_since(now) and entry.window.used(now) == 0:\n                del self._entries[key]\n                dropped += 1\n        return dropped\n\n    def keys(self):\n        return sorted(self._entries)\n\n    def stats(self):\n        return {\n            \"keys\": len(self._entries),\n            \"allowed\": self.allowed_total,\n            \"denied\": self.denied_total,\n        }","window.py":"\"\"\"Sliding-window log: at most `limit` units of cost in any `window` seconds.\"\"\"\n\nfrom collections import deque\n\n\nclass SlidingWindow:\n    def __init__(self, limit, window):\n        if limit <= 0:\n            raise ValueError(\"limit must be positive\")\n        if window <= 0:\n            raise ValueError(\"window must be positive\")\n        self.limit = limit\n        self.window = float(window)\n        self._events = deque()  # (timestamp, cost), oldest first\n\n    def _expire(self, now):\n        \"\"\"Forget events that are `window` seconds old or older.\"\"\"\n        horizon = now - self.window\n        while self._events and self._events[0][0] <= horizon:\n            self._events.popleft()\n\n    def used(self, now):\n        \"\"\"Total cost still counting at `now`.\"\"\"\n        self._expire(now)\n        return sum(cost for _, cost in self._events)\n\n    def remaining(self, now):\n        return self.limit - self.used(now)\n\n    def would_allow(self, now, cost=1):\n        \"\"\"True if `allow(now, cost)` would succeed. Records nothing.\"\"\"\n        self._check_cost(cost)\n        return self.used(now) + cost <= self.limit\n\n    def allow(self, now, cost=1):\n        \"\"\"Record `cost` at `now` if it fits; return whether it was recorded.\"\"\"\n        self._check_cost(cost)\n        self._expire(now)\n        total = sum(c for _, c in self._events)\n        self._events.append((now, cost))\n        total += cost\n        if total > self.limit:\n            return False\n        return True\n\n    def retry_after(self, now, cost=1):\n        \"\"\"Seconds from `now` until `cost` would fit, assuming no other events (0.0 if it fits).\"\"\"\n        self._check_cost(cost)\n        self._expire(now)\n        total = sum(c for _, c in self._events)\n        if total + cost <= self.limit:\n            return 0.0\n        for ts, c in self._events:\n            total -= c\n            if total + cost <= self.limit:\n                return ts + self.window - now\n        return self.window\n\n    def oldest(self, now):\n        \"\"\"Timestamp of the oldest event still counting, or None.\"\"\"\n        self._expire(now)\n        return self._events[0][0] if self._events else None\n\n    def clear(self):\n        self._events.clear()\n\n    def _check_cost(self, cost):\n        if cost <= 0:\n            raise ValueError(\"cost must be positive\")\n        if cost > self.limit:\n            raise ValueError(\"cost exceeds limit\")\n\n    def __len__(self):\n        return len(self._events)"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
bucket = importlib.import_module("bucket")
limiter = importlib.import_module("limiter")
window = importlib.import_module("window")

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

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
