import importlib, os, re, sys, tempfile
files = {"cache.py":"\"\"\"Tagged read-through cache: an LRU store plus a tag index kept in step.\"\"\"\n\nfrom store import MISSING, LRUStore\nfrom tags import TagIndex\n\n\nclass TagCache:\n    def __init__(self, capacity, default_ttl=None):\n        self.store = LRUStore(capacity, default_ttl)\n        self.index = TagIndex()\n        self.hits = 0\n        self.misses = 0\n        self.loads = 0\n\n    def put(self, key, value, now, ttl=None, tags=()):\n        dropped = self.store.put(key, value, now, ttl)\n        self.index.set_tags(key, tags)\n\n    def get(self, key, now, default=None):\n        value = self.store.get(key, now)\n        if value is MISSING:\n            self.misses += 1\n            if key not in self.store:\n                self.index.discard(key)\n            return default\n        self.hits += 1\n        return value\n\n    def peek(self, key, now, default=None):\n        value = self.store.peek(key, now)\n        return default if value is MISSING else value\n\n    def get_or_load(self, key, loader, now, ttl=None, tags=()):\n        \"\"\"Return the cached value, or call `loader(key)` and cache what it returns.\n\n        If the loader raises, nothing is cached and the exception propagates.\n        \"\"\"\n        value = self.store.get(key, now)\n        if value is not MISSING:\n            self.hits += 1\n            return value\n        self.misses += 1\n        self.loads += 1\n        value = loader(key)\n        self.put(key, value, now, ttl, tags)\n        return value\n\n    def delete(self, key, now):\n        removed = self.store.delete(key, now)\n        self.index.discard(key)\n        return removed\n\n    def purge(self, now):\n        \"\"\"Drop expired entries from the store and the tag index.\"\"\"\n        gone = self.store.purge(now)\n        for key in gone:\n            self.index.discard(key)\n        return len(gone)\n\n    def invalidate_tag(self, tag, now):\n        \"\"\"Remove every live entry carrying `tag`; return how many were removed.\"\"\"\n        removed = 0\n        for key in self.index.keys_for(tag):\n            if self.delete(key, now):\n                removed += 1\n        return removed\n\n    def invalidate_tags(self, tags, now):\n        \"\"\"Remove every live entry carrying any of `tags`; each entry counts once.\"\"\"\n        removed = 0\n        for tag in tags:\n            removed += self.invalidate_tag(tag, now)\n        return removed\n\n    def tag_size(self, tag, now):\n        \"\"\"Number of live entries carrying `tag`.\"\"\"\n        self.purge(now)\n        return self.index.count(tag)\n\n    def hit_ratio(self):\n        total = self.hits + self.misses\n        return self.hits / total if total else 0.0\n\n    def stats(self):\n        return {\n            \"size\": len(self.store),\n            \"hits\": self.hits,\n            \"misses\": self.misses,\n            \"loads\": self.loads,\n            \"tags\": len(self.index.tag_names()),\n        }\n\n    def clear(self):\n        self.store.clear()\n        self.index.clear()\n\n    def ttl_left(self, key, now):\n        return self.store.ttl_left(key, now)\n\n    def resize(self, capacity, now):\n        \"\"\"Change the capacity; return how many entries were dropped.\"\"\"\n        dropped = self.store.resize(capacity, now)\n        for gone in dropped:\n            self.index.discard(gone)\n        return len(dropped)\n\n    def snapshot(self, now):\n        \"\"\"Live entries as {key: (value, sorted tags)}, least recently used first.\"\"\"\n        return {k: (v, sorted(self.index.tags_for(k))) for k, v in self.store.items(now)}","store.py":"\"\"\"Bounded LRU store with per-entry expiry.\"\"\"\n\nfrom collections import OrderedDict\n\nMISSING = object()\n\n\nclass Entry:\n    __slots__ = (\"value\", \"expires_at\")\n\n    def __init__(self, value, expires_at):\n        self.value = value\n        self.expires_at = expires_at\n\n    def alive(self, now):\n        return self.expires_at is None or now < self.expires_at\n\n\nclass LRUStore:\n    def __init__(self, capacity, default_ttl=None):\n        if capacity < 1:\n            raise ValueError(\"capacity must be at least 1\")\n        self.capacity = capacity\n        self.default_ttl = default_ttl\n        self._data = OrderedDict()  # least recently used first\n\n    def __len__(self):\n        return len(self._data)\n\n    def __contains__(self, key):\n        return key in self._data\n\n    def get(self, key, now):\n        \"\"\"The live value for `key`, or MISSING. A hit makes the key most recent.\"\"\"\n        entry = self._data.get(key)\n        if entry is None:\n            return MISSING\n        if not entry.alive(now):\n            del self._data[key]\n            return MISSING\n        self._data.move_to_end(key)\n        return entry.value\n\n    def peek(self, key, now):\n        \"\"\"Like `get` but leaves recency (and expired entries) alone.\"\"\"\n        entry = self._data.get(key)\n        if entry is None or not entry.alive(now):\n            return MISSING\n        return entry.value\n\n    def put(self, key, value, now, ttl=None):\n        \"\"\"Store `value`; return the keys dropped to make room, oldest first.\"\"\"\n        if ttl is None:\n            ttl = self.default_ttl\n        expires_at = None if ttl is None else now + ttl\n        dropped = []\n        if len(self._data) >= self.capacity:\n            dropped.extend(self.purge(now))\n            while len(self._data) >= self.capacity:\n                oldest, _ = self._data.popitem(last=False)\n                dropped.append(oldest)\n        self._data.pop(key, None)\n        self._data[key] = Entry(value, expires_at)\n        return dropped\n\n    def delete(self, key, now):\n        \"\"\"Remove `key`; True only if a live entry was removed.\"\"\"\n        entry = self._data.pop(key, None)\n        return entry is not None and entry.alive(now)\n\n    def purge(self, now):\n        \"\"\"Drop every expired entry; return their keys.\"\"\"\n        gone = [k for k, e in self._data.items() if not e.alive(now)]\n        for k in gone:\n            del self._data[k]\n        return gone\n\n    def keys(self):\n        \"\"\"Keys from least to most recently used.\"\"\"\n        return list(self._data)\n\n    def clear(self):\n        keys = list(self._data)\n        self._data.clear()\n        return keys\n\n    def expires_at(self, key):\n        entry = self._data.get(key)\n        return None if entry is None else entry.expires_at\n\n    def oldest(self):\n        \"\"\"The least recently used key, or None.\"\"\"\n        for key in self._data:\n            return key\n        return None\n\n    def items(self, now):\n        \"\"\"Live (key, value) pairs from least to most recently used.\"\"\"\n        return [(k, e.value) for k, e in self._data.items() if e.alive(now)]\n\n    def ttl_left(self, key, now):\n        \"\"\"Seconds until `key` expires: None if it never does or is absent or expired.\"\"\"\n        entry = self._data.get(key)\n        if entry is None or entry.expires_at is None or not entry.alive(now):\n            return None\n        return entry.expires_at - now\n\n    def resize(self, capacity, now):\n        \"\"\"Change the capacity, dropping expired then least recent entries; return dropped keys.\"\"\"\n        if capacity < 1:\n            raise ValueError(\"capacity must be at least 1\")\n        self.capacity = capacity\n        dropped = []\n        if len(self._data) > capacity:\n            dropped.extend(self.purge(now))\n        while len(self._data) > capacity:\n            oldest, _ = self._data.popitem(last=False)\n            dropped.append(oldest)\n        return dropped","tags.py":"\"\"\"Tag index: which keys carry which tags.\"\"\"\n\n\nclass TagIndex:\n    def __init__(self):\n        self._keys = {}  # tag -> set of keys\n        self._tags = {}  # key -> frozenset of tags\n\n    def set_tags(self, key, tags):\n        \"\"\"Make `tags` the complete tag set of `key` (a copy is kept).\"\"\"\n        self.discard(key)\n        self._tags[key] = tags\n        for tag in tags:\n            self._keys.setdefault(tag, set()).add(key)\n\n    def discard(self, key):\n        \"\"\"Forget `key` and every tag membership it has.\"\"\"\n        for tag in self._tags.pop(key, ()):\n            members = self._keys.get(tag)\n            if members is None:\n                continue\n            members.discard(key)\n            if not members:\n                del self._keys[tag]\n\n    def keys_for(self, tag):\n        \"\"\"Keys carrying `tag`, sorted (a fresh list).\"\"\"\n        return sorted(self._keys.get(tag, ()))\n\n    def tags_for(self, key):\n        return self._tags.get(key, frozenset())\n\n    def tag_names(self):\n        return sorted(self._keys)\n\n    def count(self, tag):\n        return len(self._keys.get(tag, ()))\n\n    def clear(self):\n        self._keys.clear()\n        self._tags.clear()\n\n    def __len__(self):\n        return len(self._tags)\n\n    def __contains__(self, key):\n        return key in self._tags"}
parts = re.split(r"(?m)^# file: (\S+\.py)[ \t]*$", SUBMISSION)
reply = dict(zip(parts[1::2], parts[2::2]))
assert set(reply) <= set(files), sorted(set(reply) - set(files))
files.update(reply)
tmp = tempfile.mkdtemp()
for name, body in files.items():
    with open(os.path.join(tmp, name), "w") as fh:
        fh.write(body)
sys.path.insert(0, tmp)
cache = importlib.import_module("cache")
store = importlib.import_module("store")
tags = importlib.import_module("tags")

def test_ttl_boundary_and_never_expires():
    c = cache.TagCache(4)
    c.put("a", 1, 10, ttl=5)
    c.put("b", 2, 10)
    assert c.get("a", 14.99) == 1
    assert c.get("a", 15) is None
    assert c.get("b", 1e9) == 2


def test_default_ttl_and_explicit_override():
    c = cache.TagCache(4, default_ttl=10)
    c.put("a", 1, 0)
    c.put("b", 2, 0, ttl=50)
    assert c.get("a", 10) is None
    assert c.get("b", 49) == 2
    assert c.ttl_left("b", 40) == 10


def test_lru_eviction_order_follows_reads():
    c = cache.TagCache(3)
    for k in "abc":
        c.put(k, k, 0)
    c.get("a", 1)
    c.put("d", "d", 2)
    assert c.get("b", 3) is None
    assert [c.get(k, 3) for k in "acd"] == ["a", "c", "d"]


def test_peek_does_not_refresh_recency():
    c = cache.TagCache(2)
    c.put("a", 1, 0)
    c.put("b", 2, 0)
    assert c.peek("a", 1) == 1
    c.put("c", 3, 2)
    assert c.peek("a", 3) is None and c.peek("b", 3) == 2


def test_rewrite_in_place_evicts_nothing():
    c = cache.TagCache(2)
    c.put("a", 1, 0)
    c.put("b", 2, 0)
    c.get("a", 1)
    c.put("a", 3, 2)
    assert (c.get("b", 3), c.get("a", 3)) == (2, 3)
    assert c.store.keys() == ["b", "a"]
    assert c.store.put("a", 4, 4) == []


def test_full_store_drops_expired_before_live():
    c = cache.TagCache(3)
    c.put("a", 1, 0)
    c.put("b", 2, 0, ttl=1)
    c.put("c", 3, 0)
    c.put("d", 4, 5)
    assert [c.get(k, 5) for k in "acd"] == [1, 3, 4]
    assert c.get("b", 5) is None


def test_tags_copied_and_replaced_on_rewrite():
    c = cache.TagCache(5)
    s = {"red"}
    c.put("k1", 1, 0, tags=s)
    s.clear()
    s.add("blue")
    c.put("k2", 2, 0, tags=s)
    c.put("k1", 3, 0, tags={"green"})
    assert c.invalidate_tag("red", 0) == 0
    assert c.get("k1", 0) == 3
    assert c.invalidate_tag("blue", 0) == 1 and c.get("k2", 0) is None
    assert sorted(c.index.tags_for("k1")) == ["green"]


def test_tag_index_follows_evictions_and_expiry():
    c = cache.TagCache(2)
    for k in "abc":
        c.put(k, 1, 0, ttl=10 if k == "c" else None, tags={"hot"})
    assert c.tag_size("hot", 0) == 2
    assert c.tag_size("hot", 10) == 1
    assert c.index.keys_for("hot") == ["b"]
    assert c.invalidate_tag("hot", 10) == 1
    assert c.stats()["tags"] == 0


def test_invalidate_counts_only_live_entries():
    c = cache.TagCache(5)
    c.put("a", 1, 0, ttl=3, tags={"t"})
    c.put("b", 2, 0, tags={"t"})
    assert c.invalidate_tag("t", 5) == 1
    assert c.invalidate_tags(["t", "u"], 5) == 0


def test_invalidate_tags_counts_entry_once():
    c = cache.TagCache(5)
    c.put("a", 1, 0, tags={"x", "y"})
    c.put("b", 2, 0, tags={"y"})
    assert c.invalidate_tags(["x", "y"], 0) == 2
    assert len(c.store) == 0


def test_get_or_load_hits_misses_and_errors():
    c = cache.TagCache(3)
    calls = []

    def load(k):
        calls.append(k)
        if k == "bad":
            raise RuntimeError("boom")
        return k.upper()

    assert c.get_or_load("x", load, 0) == "X"
    assert c.get_or_load("x", load, 1) == "X"
    try:
        c.get_or_load("bad", load, 1)
    except RuntimeError:
        pass
    assert "bad" not in c.store
    assert calls == ["x", "bad"]
    assert (c.hits, c.misses, c.loads) == (1, 2, 2)
    assert abs(c.hit_ratio() - 1 / 3) < 1e-9


def test_resize_drops_least_recent_and_cleans_tags():
    c = cache.TagCache(4)
    for k in "abcd":
        c.put(k, 1, 0, tags={"t", k})
    c.get("a", 1)
    assert c.resize(2, 2) == 2
    assert c.store.keys() == ["d", "a"]
    assert c.tag_size("t", 2) == 2 and c.index.tag_names() == ["a", "d", "t"]

_failed = []
for _name, _fn in list(globals().items()):
    if _name.startswith("test_") and callable(_fn):
        try:
            _fn()
        except BaseException as _e:
            _failed.append("%s: %r" % (_name, _e))
assert not _failed, _failed
