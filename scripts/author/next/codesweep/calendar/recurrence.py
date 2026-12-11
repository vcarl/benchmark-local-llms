"""Repeating events and their expansion into concrete occurrences."""


class Recurring:
    """An event that repeats every `every` minutes.

    `skip` holds original start times that are cancelled; `moved` maps an original
    start time to the start time the occurrence actually takes place at.
    """

    def __init__(self, name, start, duration, every, count=None, until=None, skip=(), moved=None):
        if duration <= 0 or every <= 0:
            raise ValueError("duration and every must be positive")
        if every < duration:
            raise ValueError("occurrences may not overlap each other")
        self.name = name
        self.start = start
        self.duration = duration
        self.every = every
        self.count = count
        self.until = until
        self.skip = set(skip)
        self.moved = dict(moved or {})

    def original_starts(self, limit=1000):
        """Original start times in order, up to `limit` of them (skipped ones included)."""
        out = []
        k = 0
        while len(out) < limit:
            if self.count is not None and k >= self.count:
                break
            s = self.start + k * self.every
            if self.until is not None and s >= self.until:
                break
            out.append(s)
            k += 1
        return out

    def _slack(self):
        """Furthest any occurrence is moved from its original time."""
        return max((abs(new - old) for old, new in self.moved.items()), default=0)

    def occurrences(self, lo, hi):
        """Occurrences touching the window [lo, hi), as sorted (start, end) pairs."""
        slack = self._slack()
        first = max(0, (lo - slack - self.duration - self.start) // self.every)
        out = []
        k = first
        while True:
            if self.count is not None and k >= self.count:
                break
            s = self.start + k * self.every
            if self.until is not None and s >= self.until:
                break
            if s - slack >= hi:
                break
            k += 1
            if s in self.skip:
                continue
            s2 = self.moved.get(s, s)
            if s2 + self.duration > lo and s2 < hi:
                out.append((s2, s2 + self.duration))
        return sorted(out)

    def cancel(self, original_start):
        """Cancel the occurrence that originally started at `original_start`."""
        self.skip.add(original_start)
        self.moved.pop(original_start, None)

    def move(self, original_start, new_start):
        """Hold an occurrence at `new_start` instead."""
        if original_start in self.skip:
            raise KeyError("occurrence is cancelled")
        self.moved[original_start] = new_start

    def next_after(self, t):
        """First occurrence starting at or after `t`, or None."""
        horizon = t + self.every * 2 + self._slack() + self.duration
        found = [o for o in self.occurrences(t, horizon) if o[0] >= t]
        if found:
            return found[0]
        if self.until is None and self.count is None:
            return self.next_after(horizon)
        return None

    def describe(self):
        parts = ["%s every %d min from %d" % (self.name, self.every, self.start)]
        if self.count is not None:
            parts.append("x%d" % self.count)
        if self.until is not None:
            parts.append("until %d" % self.until)
        if self.skip:
            parts.append("skip %d" % len(self.skip))
        return ", ".join(parts)
