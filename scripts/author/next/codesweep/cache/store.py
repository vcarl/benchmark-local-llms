"""Bounded LRU store with per-entry expiry."""

from collections import OrderedDict

MISSING = object()


class Entry:
    __slots__ = ("value", "expires_at")

    def __init__(self, value, expires_at):
        self.value = value
        self.expires_at = expires_at

    def alive(self, now):
        return self.expires_at is None or now < self.expires_at


class LRUStore:
    def __init__(self, capacity, default_ttl=None):
        if capacity < 1:
            raise ValueError("capacity must be at least 1")
        self.capacity = capacity
        self.default_ttl = default_ttl
        self._data = OrderedDict()  # least recently used first

    def __len__(self):
        return len(self._data)

    def __contains__(self, key):
        return key in self._data

    def get(self, key, now):
        """The live value for `key`, or MISSING. A hit makes the key most recent."""
        entry = self._data.get(key)
        if entry is None:
            return MISSING
        if not entry.alive(now):
            del self._data[key]
            return MISSING
        self._data.move_to_end(key)
        return entry.value

    def peek(self, key, now):
        """Like `get` but leaves recency (and expired entries) alone."""
        entry = self._data.get(key)
        if entry is None or not entry.alive(now):
            return MISSING
        return entry.value

    def put(self, key, value, now, ttl=None):
        """Store `value`; return the keys dropped to make room, oldest first."""
        if ttl is None:
            ttl = self.default_ttl
        expires_at = None if ttl is None else now + ttl
        dropped = []
        if key in self._data:
            del self._data[key]
        elif len(self._data) >= self.capacity:
            dropped.extend(self.purge(now))
            while len(self._data) >= self.capacity:
                oldest, _ = self._data.popitem(last=False)
                dropped.append(oldest)
        self._data[key] = Entry(value, expires_at)
        return dropped

    def delete(self, key, now):
        """Remove `key`; True only if a live entry was removed."""
        entry = self._data.pop(key, None)
        return entry is not None and entry.alive(now)

    def purge(self, now):
        """Drop every expired entry; return their keys."""
        gone = [k for k, e in self._data.items() if not e.alive(now)]
        for k in gone:
            del self._data[k]
        return gone

    def keys(self):
        """Keys from least to most recently used."""
        return list(self._data)

    def clear(self):
        keys = list(self._data)
        self._data.clear()
        return keys

    def expires_at(self, key):
        entry = self._data.get(key)
        return None if entry is None else entry.expires_at

    def oldest(self):
        """The least recently used key, or None."""
        for key in self._data:
            return key
        return None

    def items(self, now):
        """Live (key, value) pairs from least to most recently used."""
        return [(k, e.value) for k, e in self._data.items() if e.alive(now)]

    def ttl_left(self, key, now):
        """Seconds until `key` expires: None if it never does or is absent or expired."""
        entry = self._data.get(key)
        if entry is None or entry.expires_at is None or not entry.alive(now):
            return None
        return entry.expires_at - now

    def resize(self, capacity, now):
        """Change the capacity, dropping expired then least recent entries; return dropped keys."""
        if capacity < 1:
            raise ValueError("capacity must be at least 1")
        self.capacity = capacity
        dropped = []
        if len(self._data) > capacity:
            dropped.extend(self.purge(now))
        while len(self._data) > capacity:
            oldest, _ = self._data.popitem(last=False)
            dropped.append(oldest)
        return dropped
