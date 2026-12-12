"""Retry delays."""


class Backoff:
    def __init__(self, base=1.0, factor=2.0, cap=60.0):
        if base < 0 or factor < 1 or cap < base:
            raise ValueError("need base >= 0, factor >= 1, cap >= base")
        self.base = base
        self.factor = factor
        self.cap = cap

    def delay(self, attempts):
        """Seconds to wait after `attempts` failed attempts (attempts >= 1)."""
        if attempts < 1:
            raise ValueError("attempts must be at least 1")
        return min(self.cap, self.base * self.factor ** (attempts - 1))

    def schedule(self, n):
        """The first `n` delays, for display."""
        return [self.delay(i) for i in range(1, n + 1)]

    def total(self, n):
        """Total wait over `n` failures."""
        return sum(self.schedule(n))

    def __call__(self, attempts):
        return self.delay(attempts)


def constant(seconds):
    """A backoff that always waits the same time."""
    return Backoff(seconds, 1.0, seconds)


class Linear:
    """Delay grows by `step` per attempt: step * attempts, capped."""

    def __init__(self, step=1.0, cap=60.0):
        if step < 0 or cap < step:
            raise ValueError("need step >= 0, cap >= step")
        self.step = step
        self.cap = cap

    def delay(self, attempts):
        if attempts < 1:
            raise ValueError("attempts must be at least 1")
        return min(self.cap, self.step * attempts)

    def schedule(self, n):
        return [self.delay(i) for i in range(1, n + 1)]

    def __call__(self, attempts):
        return self.delay(attempts)


def from_name(name, *args):
    """Build a policy from a short name: 'exponential', 'linear' or 'constant'."""
    makers = {"exponential": Backoff, "linear": Linear, "constant": constant}
    if name not in makers:
        raise ValueError("unknown backoff %r" % name)
    return makers[name](*args)
