"""Tag index: which keys carry which tags."""


class TagIndex:
    def __init__(self):
        self._keys = {}  # tag -> set of keys
        self._tags = {}  # key -> frozenset of tags

    def set_tags(self, key, tags):
        """Make `tags` the complete tag set of `key` (a copy is kept)."""
        self.discard(key)
        tags = frozenset(tags)
        self._tags[key] = tags
        for tag in tags:
            self._keys.setdefault(tag, set()).add(key)

    def discard(self, key):
        """Forget `key` and every tag membership it has."""
        for tag in self._tags.pop(key, ()):
            members = self._keys.get(tag)
            if members is None:
                continue
            members.discard(key)
            if not members:
                del self._keys[tag]

    def keys_for(self, tag):
        """Keys carrying `tag`, sorted (a fresh list)."""
        return sorted(self._keys.get(tag, ()))

    def tags_for(self, key):
        return self._tags.get(key, frozenset())

    def tag_names(self):
        return sorted(self._keys)

    def count(self, tag):
        return len(self._keys.get(tag, ()))

    def clear(self):
        self._keys.clear()
        self._tags.clear()

    def __len__(self):
        return len(self._tags)

    def __contains__(self, key):
        return key in self._tags
