"""Retry policy: how many attempts and how long to wait between them."""


class RetryPolicy:
    def __init__(self, max_attempts=3, base=1.0, factor=2.0, cap=60.0):
        if max_attempts < 1:
            raise ValueError("max_attempts must be at least 1")
        if base < 0 or cap < 0:
            raise ValueError("base and cap must not be negative")
        if factor < 1:
            raise ValueError("factor must be at least 1")
        self.max_attempts = max_attempts
        self.base = base
        self.factor = factor
        self.cap = cap

    def next_delay(self, failures):
        """Delay before the next attempt after `failures` failures so far.

        None means the attempts are used up.
        """
        if failures < 1:
            raise ValueError("failures must be at least 1")
        if failures >= self.max_attempts:
            return None
        return min(self.cap, self.base * self.factor ** (failures - 1))

    def schedule(self):
        """Every delay this policy can produce, in order."""
        out = []
        for failures in range(1, self.max_attempts):
            out.append(self.next_delay(failures))
        return out

    def worst_case_wait(self):
        """Total time spent waiting if every attempt fails."""
        return sum(self.schedule())

    def __repr__(self):
        return "RetryPolicy(max_attempts=%d, base=%s, factor=%s, cap=%s)" % (
            self.max_attempts,
            self.base,
            self.factor,
            self.cap,
        )


NO_RETRY = RetryPolicy(max_attempts=1)
