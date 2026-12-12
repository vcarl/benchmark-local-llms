"""Interval algebra on half-open (start, end) pairs of integer minutes."""


def normalize(intervals):
    """Sorted, non-empty, non-overlapping intervals; touching intervals are joined."""
    ordered = sorted((s, e) for s, e in intervals if e > s)
    merged = []
    for start, end in ordered:
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


def subtract(base, cuts):
    """The parts of `base` not covered by any of `cuts`."""
    result = []
    cuts = normalize(cuts)
    for start, end in normalize(base):
        cursor = start
        for c_start, c_end in cuts:
            if c_end <= cursor:
                continue
            if c_start >= end:
                break
            if c_start > cursor:
                result.append((cursor, c_start))
            cursor = max(cursor, c_end)
            if cursor >= end:
                break
        if cursor < end:
            result.append((cursor, end))
    return result


def intersect(a, b):
    """Time covered by both `a` and `b`."""
    a, b = normalize(a), normalize(b)
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        lo = max(a[i][0], b[j][0])
        hi = min(a[i][1], b[j][1])
        if lo < hi:
            out.append((lo, hi))
        if a[i][1] < b[j][1]:
            i += 1
        else:
            j += 1
    return out


def clip(intervals, lo, hi):
    """Restrict intervals to the window [lo, hi)."""
    return intersect(intervals, [(lo, hi)])


def total(intervals):
    """Minutes covered, counting overlaps once."""
    return sum(e - s for s, e in normalize(intervals))


def contains(intervals, point):
    """True if `point` falls inside one of the intervals (end excluded)."""
    return any(s <= point < e for s, e in intervals)


def overlaps(a, b):
    """True if two single intervals share at least one minute."""
    return a[0] < b[1] and b[0] < a[1]


def gaps(intervals, lo, hi, min_len=1):
    """Free stretches of [lo, hi) between the given intervals, at least `min_len` long."""
    return [g for g in subtract([(lo, hi)], intervals) if g[1] - g[0] >= min_len]


def shift(intervals, delta):
    """Every interval moved by `delta` minutes."""
    return [(s + delta, e + delta) for s, e in intervals]
