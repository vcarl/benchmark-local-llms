"""One person's calendar: busy time, recurring events, free slots."""

import intervals

DAY = 1440


class Planner:
    def __init__(self, day_start, day_end, busy=None):
        if not 0 <= day_start < day_end <= DAY:
            raise ValueError("working hours must fit inside a day")
        self.day_start = day_start
        self.day_end = day_end
        self._busy = list(busy) if busy is not None else []
        self._recurring = []

    def add(self, start, end):
        """Block out [start, end)."""
        if end <= start:
            raise ValueError("empty meeting")
        self._busy.append((start, end))

    def add_recurring(self, event):
        self._recurring.append(event)

    def busy_in(self, lo, hi):
        """Merged busy blocks (one-off and recurring) restricted to [lo, hi)."""
        parts = list(self._busy)
        for event in self._recurring:
            parts.extend(event.occurrences(lo, hi))
        return intervals.clip(parts, lo, hi)

    def working_hours(self, lo, hi):
        """The working stretches of every day touching [lo, hi), restricted to the window."""
        out = []
        for day in range(lo // DAY, (hi - 1) // DAY + 1):
            out.append((day * DAY + self.day_start, day * DAY + self.day_end))
        return intervals.clip(out, lo, hi)

    def free_slots(self, lo, hi, min_len=1):
        """Free working time in [lo, hi), in stretches of at least `min_len` minutes."""
        busy = self.busy_in(lo, hi)
        free = intervals.subtract(self.working_hours(lo, hi), busy)
        return [s for s in free if s[1] - s[0] >= min_len]

    def first_fit(self, after, length, horizon_days=366):
        """Earliest start >= `after` of a free working stretch of `length` minutes, or None."""
        hi = after + horizon_days * DAY
        for s, e in self.free_slots(after, hi, length):
            return s
        return None

    def conflicts(self, start, end):
        """Busy blocks that overlap [start, end)."""
        return [b for b in self.busy_in(start, end) if intervals.overlaps(b, (start, end))]

    def is_free(self, start, end):
        return not self.conflicts(start, end)

    def booked_minutes(self, lo, hi):
        """Busy minutes inside working hours of [lo, hi)."""
        return intervals.total(intervals.intersect(self.busy_in(lo, hi), self.working_hours(lo, hi)))

    def utilization(self, lo, hi):
        """Share of working time in [lo, hi) that is booked (0.0 when there is no working time)."""
        capacity = intervals.total(self.working_hours(lo, hi))
        if capacity == 0:
            return 0.0
        return self.booked_minutes(lo, hi) / capacity

    def busiest_day(self, first_day, last_day):
        """Day number with the most booked minutes (earliest wins ties)."""
        best, best_minutes = first_day, -1
        for day in range(first_day, last_day + 1):
            minutes = self.booked_minutes(day * DAY, (day + 1) * DAY)
            if minutes > best_minutes:
                best, best_minutes = day, minutes
        return best

    def copy(self):
        clone = Planner(self.day_start, self.day_end, list(self._busy))
        clone._recurring = list(self._recurring)
        return clone
