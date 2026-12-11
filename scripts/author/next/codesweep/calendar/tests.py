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
