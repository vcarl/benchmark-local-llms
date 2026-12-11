"""Whole-day periods and proration, in integer cents."""


def div_round(numerator, denominator):
    """numerator / denominator rounded half up (away from zero for negatives)."""
    if denominator <= 0:
        raise ValueError("denominator must be positive")
    if numerator < 0:
        return -div_round(-numerator, denominator)
    return (numerator * 2 + denominator) // (denominator * 2)


class Period:
    """Days `start` up to but not including `end`."""

    def __init__(self, start, end):
        if end <= start:
            raise ValueError("period must contain at least one day")
        self.start = start
        self.end = end

    @property
    def days(self):
        return self.end - self.start

    def contains(self, day):
        return self.start <= day < self.end

    def remaining(self, day):
        """Days from `day` to the end of the period, clamped to the period."""
        if day <= self.start:
            return self.days
        if day >= self.end:
            return 0
        return self.end - day

    def next(self):
        return Period(self.end, self.end + self.days)

    def __repr__(self):
        return "Period(%d, %d)" % (self.start, self.end)


def prorate(cents, used, total):
    """`cents` for `used` days out of `total`, rounded half up."""
    if total <= 0:
        raise ValueError("total days must be positive")
    if used < 0 or used > total:
        raise ValueError("used days out of range")
    return div_round(cents * used, total)


def change_adjustment(old_cents, new_cents, period, change_day):
    """(credit, charge) for switching plans on `change_day`.

    The credit is for the unused remainder of the old plan, the charge is the
    new plan for the same remainder. Both are non-negative cents.
    """
    left = period.remaining(change_day)
    credit = prorate(old_cents, left, period.days)
    charge = prorate(new_cents, left, period.days)
    return credit, charge


def cancel_refund(cents, period, cancel_day):
    """Cents refunded for cancelling on `cancel_day` (that day is not used)."""
    return prorate(cents, period.remaining(cancel_day), period.days)


def daily_rate(cents, period):
    """Cents per day, as a float, for display only."""
    return cents / period.days


def split(period, day):
    """Split a period at `day` into (before, after); a day outside the period raises."""
    if not (period.start < day < period.end):
        raise ValueError("split day must be strictly inside the period")
    return Period(period.start, day), Period(day, period.end)
