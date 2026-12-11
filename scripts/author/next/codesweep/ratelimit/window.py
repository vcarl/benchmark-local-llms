"""Sliding-window log: at most `limit` units of cost in any `window` seconds."""

from collections import deque


class SlidingWindow:
    def __init__(self, limit, window):
        if limit <= 0:
            raise ValueError("limit must be positive")
        if window <= 0:
            raise ValueError("window must be positive")
        self.limit = limit
        self.window = float(window)
        self._events = deque()  # (timestamp, cost), oldest first

    def _expire(self, now):
        """Forget events that are `window` seconds old or older."""
        horizon = now - self.window
        while self._events and self._events[0][0] <= horizon:
            self._events.popleft()

    def used(self, now):
        """Total cost still counting at `now`."""
        self._expire(now)
        return sum(cost for _, cost in self._events)

    def remaining(self, now):
        return self.limit - self.used(now)

    def would_allow(self, now, cost=1):
        """True if `allow(now, cost)` would succeed. Records nothing."""
        self._check_cost(cost)
        return self.used(now) + cost <= self.limit

    def allow(self, now, cost=1):
        """Record `cost` at `now` if it fits; return whether it was recorded."""
        self._check_cost(cost)
        self._expire(now)
        total = sum(c for _, c in self._events)
        if total + cost > self.limit:
            return False
        self._events.append((now, cost))
        return True

    def retry_after(self, now, cost=1):
        """Seconds from `now` until `cost` would fit, assuming no other events (0.0 if it fits)."""
        self._check_cost(cost)
        self._expire(now)
        total = sum(c for _, c in self._events)
        if total + cost <= self.limit:
            return 0.0
        for ts, c in self._events:
            total -= c
            if total + cost <= self.limit:
                return ts + self.window - now
        return self.window

    def oldest(self, now):
        """Timestamp of the oldest event still counting, or None."""
        self._expire(now)
        return self._events[0][0] if self._events else None

    def clear(self):
        self._events.clear()

    def _check_cost(self, cost):
        if cost <= 0:
            raise ValueError("cost must be positive")
        if cost > self.limit:
            raise ValueError("cost exceeds limit")

    def __len__(self):
        return len(self._events)
