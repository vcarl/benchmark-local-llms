"""Per-key rate limiter built from a token bucket and a sliding window."""

from bucket import TokenBucket
from window import SlidingWindow


class Policy:
    """Limits applied to every key that uses the policy."""

    def __init__(self, capacity, rate, limit, window, ban_after=0, ban_seconds=0.0):
        self.capacity = capacity
        self.rate = rate
        self.limit = limit
        self.window = window
        self.ban_after = ban_after  # 0 disables bans
        self.ban_seconds = ban_seconds


class Decision:
    def __init__(self, allowed, retry_after=0.0, reason="ok", remaining=0.0):
        self.allowed = allowed
        self.retry_after = retry_after
        self.reason = reason
        self.remaining = remaining

    def __bool__(self):
        return self.allowed

    def __repr__(self):
        return "Decision(%s, retry_after=%.3f, reason=%r)" % (self.allowed, self.retry_after, self.reason)


class _Entry:
    def __init__(self, policy, now):
        self.bucket = TokenBucket(policy.capacity, policy.rate, now=now)
        self.window = SlidingWindow(policy.limit, policy.window)
        self.streak = 0
        self.banned_until = None


class RateLimiter:
    def __init__(self, default, overrides=None):
        self.default = default
        self.overrides = dict(overrides or {})
        self._entries = {}
        self.denied_total = 0
        self.allowed_total = 0

    def policy_for(self, key):
        return self.overrides.get(key, self.default)

    def _entry(self, key, now):
        entry = self._entries.get(key)
        if entry is None:
            entry = _Entry(self.policy_for(key), now)
            self._entries[key] = entry
        return entry

    def check(self, key, now, cost=1):
        """Try to admit one request of `cost` for `key` at `now`."""
        policy = self.policy_for(key)
        entry = self._entry(key, now)
        if entry.banned_until is not None:
            if now < entry.banned_until:
                self.denied_total += 1
                return Decision(False, entry.banned_until - now, "banned")
            entry.banned_until = None
            entry.streak = 0
        wait_bucket = entry.bucket.wait_time(now, cost)
        wait_window = entry.window.retry_after(now, cost)
        if wait_bucket > 0 or wait_window > 0:
            return self._refuse(entry, policy, now, wait_bucket, wait_window)
        entry.bucket.take(now, cost)
        entry.window.allow(now, cost)
        entry.streak = 0
        self.allowed_total += 1
        remaining = min(entry.bucket.available(now), entry.window.remaining(now))
        return Decision(True, 0.0, "ok", remaining)

    def _refuse(self, entry, policy, now, wait_bucket, wait_window):
        self.denied_total += 1
        entry.streak += 1
        if policy.ban_after and entry.streak >= policy.ban_after:
            entry.banned_until = now + policy.ban_seconds
            return Decision(False, policy.ban_seconds, "banned")
        if wait_bucket >= wait_window:
            return Decision(False, wait_bucket, "burst")
        return Decision(False, wait_window, "window")

    def remaining(self, key, now):
        """Cost `key` could still spend right now, without spending it."""
        entry = self._entries.get(key)
        if entry is None:
            policy = self.policy_for(key)
            return min(policy.capacity, policy.limit)
        return min(entry.bucket.available(now), entry.window.remaining(now))

    def reset(self, key):
        self._entries.pop(key, None)

    def sweep(self, now):
        """Drop entries that carry no state; return how many were dropped."""
        dropped = 0
        for key in list(self._entries):
            entry = self._entries[key]
            if entry.banned_until is not None and now < entry.banned_until:
                continue
            if entry.streak:
                continue
            if entry.bucket.idle_since(now) and entry.window.used(now) == 0:
                del self._entries[key]
                dropped += 1
        return dropped

    def keys(self):
        return sorted(self._entries)

    def stats(self):
        return {
            "keys": len(self._entries),
            "allowed": self.allowed_total,
            "denied": self.denied_total,
        }
