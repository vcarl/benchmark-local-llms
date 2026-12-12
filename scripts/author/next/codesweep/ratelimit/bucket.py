"""Token bucket with continuous (fractional) refill."""

import math


class TokenBucket:
    """Holds up to `capacity` tokens and gains `rate` tokens per second."""

    def __init__(self, capacity, rate, now=0.0, tokens=None):
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        if rate <= 0:
            raise ValueError("rate must be positive")
        self.capacity = float(capacity)
        self.rate = float(rate)
        self.tokens = self.capacity if tokens is None else min(float(tokens), self.capacity)
        self.updated = float(now)

    def _refill(self, now):
        """Bring the balance up to `now`. Calls with an older `now` change nothing."""
        if now < self.updated:
            return
        elapsed = now - self.updated
        self.tokens = min(self.capacity, self.tokens + elapsed * self.rate)
        self.updated = now

    def available(self, now):
        """Tokens on hand at `now`."""
        self._refill(now)
        return self.tokens

    def can_take(self, now, cost=1):
        """True if `take(now, cost)` would succeed. Does not spend anything."""
        self._check_cost(cost)
        return self.available(now) + 1e-9 >= cost

    def take(self, now, cost=1):
        """Spend `cost` tokens if they are there; return whether it was spent."""
        self._check_cost(cost)
        self._refill(now)
        if self.tokens + 1e-9 < cost:
            return False
        self.tokens = max(0.0, self.tokens - cost)
        return True

    def wait_time(self, now, cost=1):
        """Seconds from `now` until `cost` tokens are on hand (0.0 if they already are)."""
        self._check_cost(cost)
        self._refill(now)
        missing = cost - self.tokens
        if missing <= 1e-9:
            return 0.0
        return missing / self.rate

    def full_at(self, now):
        """Seconds from `now` until the bucket is back at capacity."""
        self._refill(now)
        return (self.capacity - self.tokens) / self.rate

    def _check_cost(self, cost):
        if cost <= 0:
            raise ValueError("cost must be positive")
        if cost > self.capacity:
            raise ValueError("cost exceeds capacity")

    def snapshot(self):
        """Plain-dict copy of the state, for logging."""
        return {
            "capacity": self.capacity,
            "rate": self.rate,
            "tokens": round(self.tokens, 6),
            "updated": self.updated,
        }

    @classmethod
    def from_snapshot(cls, snap):
        return cls(snap["capacity"], snap["rate"], now=snap["updated"], tokens=snap["tokens"])

    def idle_since(self, now):
        """True when the bucket is full, so forgetting it would lose nothing."""
        return math.isclose(self.available(now), self.capacity) or self.available(now) >= self.capacity
