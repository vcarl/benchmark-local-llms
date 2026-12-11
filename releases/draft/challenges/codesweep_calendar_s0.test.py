import importlib, os, re, sys, tempfile
files = {"intervals.py":"\"\"\"Interval algebra on half-open (start, end) pairs of integer minutes.\"\"\"\n\n\ndef normalize(intervals):\n    \"\"\"Sorted, non-empty, non-overlapping intervals; touching intervals are joined.\"\"\"\n    ordered = sorted((s, e) for s, e in intervals if e > s)\n    merged = []\n    for start, end in ordered:\n        if merged and start <= merged[-1][1]:\n            merged[-1] = (merged[-1][0], end)\n        else:\n            merged.append((start, end))\n    return merged\n\n\ndef subtract(base, cuts):\n    \"\"\"The parts of `base` not covered by any of `cuts`.\"\"\"\n    result = []\n    cuts = normalize(cuts)\n    for start, end in normalize(base):\n        cursor = start\n        for c_start, c_end in cuts:\n            if c_end <= cursor:\n                continue\n            if c_start >= end:\n                break\n            if c_start > cursor:\n                result.append((cursor, c_start))\n            cursor = max(cursor, c_end)\n            if cursor >= end:\n                break\n        if cursor < end:\n            result.append((cursor, end))\n    return result\n\n\ndef intersect(a, b):\n    \"\"\"Time covered by both `a` and `b`.\"\"\"\n    a, b = normalize(a), normalize(b)\n    out = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        lo = max(a[i][0], b[j][0])\n        hi = min(a[i][1], b[j][1])\n        if lo < hi:\n            out.append((lo, hi))\n        if a[i][1] < b[j][1]:\n            i += 1\n        else:\n            j += 1\n    return out\n\n\ndef clip(intervals, lo, hi):\n    \"\"\"Restrict intervals to the window [lo, hi).\"\"\"\n    return intersect(intervals, [(lo, hi)])\n\n\ndef total(intervals):\n    \"\"\"Minutes covered, counting overlaps once.\"\"\"\n    return sum(e - s for s, e in normalize(intervals))\n\n\ndef contains(intervals, point):\n    \"\"\"True if `point` falls inside one of the intervals (end excluded).\"\"\"\n    return any(s <= point < e for s, e in intervals)\n\n\ndef overlaps(a, b):\n    \"\"\"True if two single intervals share at least one minute.\"\"\"\n    return a[0] < b[1] and b[0] < a[1]\n\n\ndef gaps(intervals, lo, hi, min_len=1):\n    \"\"\"Free stretches of [lo, hi) between the given intervals, at least `min_len` long.\"\"\"\n    return [g for g in subtract([(lo, hi)], intervals) if g[1] - g[0] >= min_len]\n\n\ndef shift(intervals, delta):\n    \"\"\"Every interval moved by `delta` minutes.\"\"\"\n    return [(s + delta, e + delta) for s, e in intervals]","planner.py":"\"\"\"One person's calendar: busy time, recurring events, free slots.\"\"\"\n\nimport intervals\n\nDAY = 1440\n\n\nclass Planner:\n    def __init__(self, day_start, day_end, busy=None):\n        if not 0 <= day_start < day_end <= DAY:\n            raise ValueError(\"working hours must fit inside a day\")\n        self.day_start = day_start\n        self.day_end = day_end\n        self._busy = busy if busy is not None else []\n        self._recurring = []\n\n    def add(self, start, end):\n        \"\"\"Block out [start, end).\"\"\"\n        if end <= start:\n            raise ValueError(\"empty meeting\")\n        self._busy.append((start, end))\n\n    def add_recurring(self, event):\n        self._recurring.append(event)\n\n    def busy_in(self, lo, hi):\n        \"\"\"Merged busy blocks (one-off and recurring) restricted to [lo, hi).\"\"\"\n        parts = list(self._busy)\n        for event in self._recurring:\n            parts.extend(event.occurrences(lo, hi))\n        return intervals.clip(parts, lo, hi)\n\n    def working_hours(self, lo, hi):\n        \"\"\"The working stretches of every day touching [lo, hi), restricted to the window.\"\"\"\n        out = []\n        for day in range(lo // DAY, (hi - 1) // DAY + 1):\n            out.append((day * DAY + self.day_start, day * DAY + self.day_end))\n        return intervals.clip(out, lo, hi)\n\n    def free_slots(self, lo, hi, min_len=1):\n        \"\"\"Free working time in [lo, hi), in stretches of at least `min_len` minutes.\"\"\"\n        busy = self.busy_in(lo, hi)\n        free = intervals.subtract(self.working_hours(lo, hi), busy)\n        return [s for s in free if s[1] - s[0] >= min_len]\n\n    def first_fit(self, after, length, horizon_days=366):\n        \"\"\"Earliest start >= `after` of a free working stretch of `length` minutes, or None.\"\"\"\n        hi = after + horizon_days * DAY\n        for s, e in self.free_slots(after, hi, length):\n            return s\n        return None\n\n    def conflicts(self, start, end):\n        \"\"\"Busy blocks that overlap [start, end).\"\"\"\n        return [b for b in self.busy_in(start, end) if intervals.overlaps(b, (start, end))]\n\n    def is_free(self, start, end):\n        return not self.conflicts(start, end)\n\n    def booked_minutes(self, lo, hi):\n        \"\"\"Busy minutes inside working hours of [lo, hi).\"\"\"\n        return intervals.total(intervals.intersect(self.busy_in(lo, hi), self.working_hours(lo, hi)))\n\n    def utilization(self, lo, hi):\n        \"\"\"Share of working time in [lo, hi) that is booked (0.0 when there is no working time).\"\"\"\n        capacity = intervals.total(self.working_hours(lo, hi))\n        if capacity == 0:\n            return 0.0\n        return self.booked_minutes(lo, hi) / capacity\n\n    def busiest_day(self, first_day, last_day):\n        \"\"\"Day number with the most booked minutes (earliest wins ties).\"\"\"\n        best, best_minutes = first_day, -1\n        for day in range(first_day, last_day + 1):\n            minutes = self.booked_minutes(day * DAY, (day + 1) * DAY)\n            if minutes > best_minutes:\n                best, best_minutes = day, minutes\n        return best\n\n    def copy(self):\n        clone = Planner(self.day_start, self.day_end, list(self._busy))\n        clone._recurring = list(self._recurring)\n        return clone","recurrence.py":"\"\"\"Repeating events and their expansion into concrete occurrences.\"\"\"\n\n\nclass Recurring:\n    \"\"\"An event that repeats every `every` minutes.\n\n    `skip` holds original start times that are cancelled; `moved` maps an original\n    start time to the start time the occurrence actually takes place at.\n    \"\"\"\n\n    def __init__(self, name, start, duration, every, count=None, until=None, skip=(), moved=None):\n        if duration <= 0 or every <= 0:\n            raise ValueError(\"duration and every must be positive\")\n        if every < duration:\n            raise ValueError(\"occurrences may not overlap each other\")\n        self.name = name\n        self.start = start\n        self.duration = duration\n        self.every = every\n        self.count = count\n        self.until = until\n        self.skip = set(skip)\n        self.moved = dict(moved or {})\n\n    def original_starts(self, limit=1000):\n        \"\"\"Original start times in order, up to `limit` of them (skipped ones included).\"\"\"\n        out = []\n        k = 0\n        while len(out) < limit:\n            if self.count is not None and k >= self.count:\n                break\n            s = self.start + k * self.every\n            if self.until is not None and s >= self.until:\n                break\n            out.append(s)\n            k += 1\n        return out\n\n    def _slack(self):\n        \"\"\"Furthest any occurrence is moved from its original time.\"\"\"\n        return max((abs(new - old) for old, new in self.moved.items()), default=0)\n\n    def occurrences(self, lo, hi):\n        \"\"\"Occurrences touching the window [lo, hi), as sorted (start, end) pairs.\"\"\"\n        slack = self._slack()\n        first = max(0, (lo - slack - self.duration - self.start) // self.every)\n        out = []\n        k = first\n        while True:\n            if self.count is not None and k >= self.count:\n                break\n            s = self.start + k * self.every\n            if self.until is not None and s >= self.until:\n                break\n            if s - slack >= hi:\n                break\n            k += 1\n            if s in self.skip:\n                continue\n            s2 = self.moved.get(s, s)\n            if s + self.duration > lo and s < hi:\n                out.append((s2, s2 + self.duration))\n        return sorted(out)\n\n    def cancel(self, original_start):\n        \"\"\"Cancel the occurrence that originally started at `original_start`.\"\"\"\n        self.skip.add(original_start)\n        self.moved.pop(original_start, None)\n\n    def move(self, original_start, new_start):\n        \"\"\"Hold an occurrence at `new_start` instead.\"\"\"\n        if original_start in self.skip:\n            raise KeyError(\"occurrence is cancelled\")\n        self.moved[original_start] = new_start\n\n    def next_after(self, t):\n        \"\"\"First occurrence starting at or after `t`, or None.\"\"\"\n        horizon = t + self.every * 2 + self._slack() + self.duration\n        found = [o for o in self.occurrences(t, horizon) if o[0] >= t]\n        if found:\n            return found[0]\n        if self.until is None and self.count is None:\n            return self.next_after(horizon)\n        return None\n\n    def describe(self):\n        parts = [\"%s every %d min from %d\" % (self.name, self.every, self.start)]\n        if self.count is not None:\n            parts.append(\"x%d\" % self.count)\n        if self.until is not None:\n            parts.append(\"until %d\" % self.until)\n        if self.skip:\n            parts.append(\"skip %d\" % len(self.skip))\n        return \", \".join(parts)"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
intervals = importlib.import_module("intervals")
planner = importlib.import_module("planner")
recurrence = importlib.import_module("recurrence")

def make(*meetings):
    p = planner.Planner(540, 1020)
    for s, e in meetings:
        p.add(s, e)
    return p


def test_normalize_joins_touching_and_keeps_containing_end():
    assert intervals.normalize([(5, 9), (1, 3), (3, 5)]) == [(1, 9)]
    assert intervals.normalize([(1, 10), (2, 5), (4, 6)]) == [(1, 10)]
    assert intervals.normalize([(7, 7), (2, 3)]) == [(2, 3)]


def test_subtract_with_overlapping_cuts():
    assert intervals.subtract([(0, 100)], [(10, 20), (15, 30), (90, 120)]) == [(0, 10), (30, 90)]
    assert intervals.subtract([(0, 10), (20, 30)], [(5, 25)]) == [(0, 5), (25, 30)]
    assert intervals.subtract([(0, 10)], [(0, 10)]) == []


def test_intersect_and_clip():
    assert intervals.intersect([(0, 10), (20, 30)], [(5, 25)]) == [(5, 10), (20, 25)]
    assert intervals.clip([(0, 100)], 40, 60) == [(40, 60)]
    assert intervals.intersect([(0, 5)], [(5, 9)]) == []


def test_total_counts_overlap_once():
    assert intervals.total([(0, 10), (5, 15), (20, 25)]) == 20


def test_count_includes_skipped_occurrences():
    r = recurrence.Recurring("s", 600, 60, 1440, count=4, skip={2040})
    assert r.occurrences(0, 10000) == [(600, 660), (3480, 3540), (4920, 4980)]
    assert r.original_starts() == [600, 2040, 3480, 4920]


def test_until_is_exclusive():
    r = recurrence.Recurring("u", 0, 30, 100, until=300)
    assert r.occurrences(0, 1000) == [(0, 30), (100, 130), (200, 230)]
    r2 = recurrence.Recurring("u", 0, 30, 100, until=301)
    assert len(r2.occurrences(0, 1000)) == 4


def test_moved_occurrence_belongs_to_its_new_time():
    r = recurrence.Recurring("m", 600, 60, 1440, count=3, moved={600: 2100})
    assert r.occurrences(0, 1440) == []
    assert r.occurrences(1440, 2880) == [(2040, 2100), (2100, 2160)]
    r = recurrence.Recurring("m", 600, 60, 1440, count=3, moved={2040: 700})
    assert r.occurrences(0, 1440) == [(600, 660), (700, 760)]
    assert r.occurrences(1440, 2880) == []


def test_far_window_on_open_ended_event():
    r = recurrence.Recurring("r", 0, 60, 100)
    assert r.occurrences(10000, 10300) == [(10000, 10060), (10100, 10160), (10200, 10260)]
    assert r.occurrences(9950, 10001) == [(9900, 9960), (10000, 10060)]
    assert r.occurrences(9960, 10000) == []
    assert r.next_after(10001) == (10100, 10160)


def test_cancel_and_move_update_occurrences():
    r = recurrence.Recurring("r", 0, 10, 100, count=3)
    r.move(100, 150)
    assert r.occurrences(0, 1000) == [(0, 10), (150, 160), (200, 210)]
    r.cancel(100)
    assert r.occurrences(0, 1000) == [(0, 10), (200, 210)]


def test_free_slots_across_days_and_min_len():
    p = make((600, 660), (2000, 2100))
    assert p.free_slots(0, 2880) == [(540, 600), (660, 1020), (1980, 2000), (2100, 2460)]
    assert p.free_slots(0, 2880, min_len=30) == [(540, 600), (660, 1020), (2100, 2460)]
    assert p.free_slots(700, 800) == [(700, 800)]


def test_busy_meeting_blocks_even_when_contained_in_another():
    p = make((540, 660), (560, 600))
    assert p.free_slots(0, 1440) == [(660, 1020)]
    assert not p.is_free(630, 640)
    assert p.is_free(660, 700)


def test_first_fit():
    p = make((600, 660), (2000, 2100))
    assert p.first_fit(0, 300) == 660
    assert p.first_fit(0, 400) == 3420
    assert p.first_fit(700, 60) == 700


def test_planners_do_not_share_state():
    shared = [(0, 10)]
    a = planner.Planner(540, 1020, shared)
    b = planner.Planner(540, 1020, shared)
    a.add(600, 660)
    assert b.is_free(600, 660)
    assert shared == [(0, 10)]
    c = a.copy()
    c.add(700, 760)
    assert a.is_free(700, 760)


def test_recurring_events_block_every_occurrence():
    p = planner.Planner(540, 1020)
    p.add_recurring(recurrence.Recurring("standup", 570, 15, 1440))
    assert not p.is_free(2010, 2025)
    assert p.free_slots(0, 2880, min_len=500) == []
    assert p.free_slots(540, 1020) == [(540, 570), (585, 1020)]


def test_utilization_and_busiest_day_tie():
    p = make((600, 660), (1000, 1100))
    assert abs(p.utilization(0, 1440) - 80 / 480) < 1e-9
    assert p.utilization(1440 * 5, 1440 * 5 + 300) == 0.0
    p.add(2000, 2080)
    assert p.busiest_day(0, 1) == 0
    p.add(2100, 2110)
    assert p.busiest_day(0, 1) == 1


def test_free_plus_booked_equals_capacity():
    p = make((500, 700), (650, 900), (1000, 1100), (1500, 1700))
    lo, hi = 300, 2000
    cap = intervals.total(p.working_hours(lo, hi))
    free = sum(e - s for s, e in p.free_slots(lo, hi))
    assert free + p.booked_minutes(lo, hi) == cap

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
