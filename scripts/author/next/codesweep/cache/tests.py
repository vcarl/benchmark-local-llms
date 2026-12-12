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
