"""Tagged read-through cache: an LRU store plus a tag index kept in step."""

from store import MISSING, LRUStore
from tags import TagIndex


class TagCache:
    def __init__(self, capacity, default_ttl=None):
        self.store = LRUStore(capacity, default_ttl)
        self.index = TagIndex()
        self.hits = 0
        self.misses = 0
        self.loads = 0

    def put(self, key, value, now, ttl=None, tags=()):
        dropped = self.store.put(key, value, now, ttl)
        for gone in dropped:
            self.index.discard(gone)
        self.index.set_tags(key, tags)

    def get(self, key, now, default=None):
        value = self.store.get(key, now)
        if value is MISSING:
            self.misses += 1
            if key not in self.store:
                self.index.discard(key)
            return default
        self.hits += 1
        return value

    def peek(self, key, now, default=None):
        value = self.store.peek(key, now)
        return default if value is MISSING else value

    def get_or_load(self, key, loader, now, ttl=None, tags=()):
        """Return the cached value, or call `loader(key)` and cache what it returns.

        If the loader raises, nothing is cached and the exception propagates.
        """
        value = self.store.get(key, now)
        if value is not MISSING:
            self.hits += 1
            return value
        self.misses += 1
        self.loads += 1
        value = loader(key)
        self.put(key, value, now, ttl, tags)
        return value

    def delete(self, key, now):
        removed = self.store.delete(key, now)
        self.index.discard(key)
        return removed

    def purge(self, now):
        """Drop expired entries from the store and the tag index."""
        gone = self.store.purge(now)
        for key in gone:
            self.index.discard(key)
        return len(gone)

    def invalidate_tag(self, tag, now):
        """Remove every live entry carrying `tag`; return how many were removed."""
        removed = 0
        for key in self.index.keys_for(tag):
            if self.delete(key, now):
                removed += 1
        return removed

    def invalidate_tags(self, tags, now):
        """Remove every live entry carrying any of `tags`; each entry counts once."""
        removed = 0
        for tag in tags:
            removed += self.invalidate_tag(tag, now)
        return removed

    def tag_size(self, tag, now):
        """Number of live entries carrying `tag`."""
        self.purge(now)
        return self.index.count(tag)

    def hit_ratio(self):
        total = self.hits + self.misses
        return self.hits / total if total else 0.0

    def stats(self):
        return {
            "size": len(self.store),
            "hits": self.hits,
            "misses": self.misses,
            "loads": self.loads,
            "tags": len(self.index.tag_names()),
        }

    def clear(self):
        self.store.clear()
        self.index.clear()

    def ttl_left(self, key, now):
        return self.store.ttl_left(key, now)

    def resize(self, capacity, now):
        """Change the capacity; return how many entries were dropped."""
        dropped = self.store.resize(capacity, now)
        for gone in dropped:
            self.index.discard(gone)
        return len(dropped)

    def snapshot(self, now):
        """Live entries as {key: (value, sorted tags)}, least recently used first."""
        return {k: (v, sorted(self.index.tags_for(k))) for k, v in self.store.items(now)}
